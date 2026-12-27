import numpy as np, parselmouth, wave, json, sys
from parselmouth.praat import call
import mix; from mix import *
def edge(i,t,side):   # borde junto a una pausa: por energía
    x=au(i); h=240; seg=lambda q:20*np.log10(np.sqrt((x[int(q*SR):int(q*SR)+h]**2).mean())+1e-9)
    if side=='ini':
        q=t-.10
        W=[t-.10+.005*k for k in range(60)]
        on=[seg(max(0,z))>-42 for z in W]
        z=on.index(True) if True in on else 0
        # si ya había voz al empezar la ventana, no hay pausa: usar t
        return W[z]-.02 if z else t
    W=[t-.005*k for k in range(1,320)]
    for z in W:
        if seg(z)>-42: return min(t+.05,z+.05)
    return t
def refina(i,ea,j,sb,mp=5,mq=5):
    au(i);au(j);best=None
    for p in range(-mp,6):
        for q in range(-5,mq+1):
            a=int(ea*FSR/HOP)+p; b=int(sb*FSR/HOP)+q
            if min(a,b)<2 or a+2>=len(FE[i]) or b+2>=len(FE[j]): continue
            d=sum(np.linalg.norm(FE[i][a+z,:14]-FE[j][b+z,:14]) for z in(-1,0,1))+.12*(abs(p)+abs(q))+.25*(FE[i][a,13]+FE[j][b,13])
            if best is None or d<best[0]: best=(d,a*HOP/FSR,b*HOP/FSR)
    return best
def arma(t,verb=True):
    T,ch,_=select(t); n=len(ch); st=[0]*n; en=[0]*n; pause=[0]*n
    for k,c in enumerate(ch):
        W=DB[c['i']]['words']
        if k==0 or T[c['k0']-1][1]: st[k]=edge(c['i'],W[c['j0']][2],'ini')
        if k==n-1 or T[c['k1']][1]: en[k]=edge(c['i'],W[c['j1']][3],'fin'); pause[k]=0 if k==n-1 else .3
        else:
            d=ch[k+1]; ea=W[c['j1']][3]
            if punct(c['i'],c['j1']): ea=edge(c['i'],ea,'fin')-.05
            D=DB[d['i']]['words']; mx=lambda u:max(0,min(5,int(u*20)-1)); r=refina(c['i'],ea,d['i'],D[d['j0']][2],mx(W[c['j1']][3]-W[c['j0']][2]),mx(D[d['j1']][3]-D[d['j0']][2])); en[k],st[k+1]=r[1],r[2]
    XF=int(.012*SR); out=np.zeros(0); J=[]; sp=[]
    lev=[]
    if verb: print([(' '.join(w for w,_ in T[c['k0']:c['k1']+1]),round(en[k]-st[k],2)) for k,c in enumerate(ch)])
    for k,c in enumerate(ch):
        s=au(c['i'])[int(st[k]*SR):int(en[k]*SR)]; e=s[np.abs(s)>.02]; lev.append(np.sqrt((e**2).mean()) if len(e) else .1)
    ref=np.median(lev)
    for k,c in enumerate(ch):
        x=au(c['i']); a=int(st[k]*SR); g=np.clip(ref/lev[k],.75,1.33)
        cont=k>0 and not pause[k-1]
        if cont:
            tail=out[-XF*2:]; bo,bv=0,-9   # alinear fase
            for o in range(-380,381,4):
                y=x[a+o-XF*2:a+o]; r=(tail*y).sum()/(np.linalg.norm(tail)*np.linalg.norm(y)+1e-9)
                if r>bv: bv,bo=r,o
            a+=bo; y=x[a-XF:int(en[k]*SR)]*g; w=.5-.5*np.cos(np.linspace(0,np.pi,XF))
            out[-XF:]=out[-XF:]*(1-w)+y[:XF]*w; J.append(len(out)/SR); s0=len(out); out=np.concatenate([out,y[XF:]])
        else:
            y=x[a:int(en[k]*SR)].copy()*g; f=int(.008*SR); y[:f]*=np.linspace(0,1,f); s0=len(out); out=np.concatenate([out,y])
        sp.append((s0/SR,len(out)/SR))
        if k==n-1 or pause[k]:
            f=int(.02*SR); out[-f:]*=np.linspace(1,0,f); out=np.concatenate([out,np.zeros(int(pause[k]*SR))])
    # --- prosodia: PSOLA (tono continuo en las uniones y caída al final)
    snd=parselmouth.Sound(np.concatenate([out,np.zeros(int(.05*SR))]),SR)
    man=call(snd,'To Manipulation',.01,65,260); pt=call(man,'Extract pitch tier'); N=call(pt,'Get number of points')
    P=np.array([[call(pt,'Get time from index',i),call(pt,'Get value at index',i)] for i in range(1,N+1)]); t0,L=P[:,0],12*np.log2(P[:,1]/100)
    L0=L.copy()
    for j in J:
        a=(t0>j-.07)&(t0<=j-.0); b=(t0>j)&(t0<j+.07)
        if a.sum() and b.sum():
            d=np.median(L[b])-np.median(L[a]); d=np.clip(d,-8,8)
            for m,sg in((t0<=j)&(t0>j-.22),1),((t0>j)&(t0<j+.22),-1): L[m]+=sg*d/2*(1-np.abs(t0[m]-j)/.22)
    # palabra final: bajar hasta ~82 Hz, como en las demás frases
    lw=ch[-1]; fw=DB[lw['i']]['words'][lw['j1']]; dur=min(.5,fw[3]-fw[2]); E=sp[-1][1]; m=t0>E-dur
    if m.sum():
        fin=np.median(L[m][-6:]); drop=12*np.log2(84/100)-fin
        if drop<0: L[m]+=drop*np.clip((t0[m]-(E-dur))/(dur*.75),0,1)
    nt=call('Create PitchTier','p',0,snd.duration)
    for a,b in zip(t0,L): call(nt,'Add point',float(a),float(100*2**(b/12)))
    call([man,nt],'Replace pitch tier')
    if not punct(lw['i'],lw['j1']):   # sin pausa en la toma original: alargar la última sílaba
        dt=call('Create DurationTier','d',0,snd.duration)
        for a,b in((E-.24,1),(E-.18,1.35),(E,1.35)): call(dt,'Add point',float(a),float(b))
        call([man,dt],'Replace duration tier')
    y=call(man,'Get resynthesis (overlap-add)').values[0]
    if verb:
        print(t,'%.2f s'%(len(y)/SR)); 
        for j in J:
            a=(t0>j-.05)&(t0<=j);b=(t0>j)&(t0<j+.05); print('   unión %.2f  salto antes %+.1f  después %+.1f st'%(j,np.median(L0[b])-np.median(L0[a]) if a.any() and b.any() else 0,np.median(L[b])-np.median(L[a]) if a.any() and b.any() else 0))
    return y
def save(p,x):
    x=np.clip(x,-1,1); w=wave.open(p,'wb'); w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
if __name__=='__main__':
    Y=[arma(t) for t in PH]; gap=np.zeros(int(.95*SR))
    save('extra.wav',np.concatenate(sum([[y,gap] for y in Y],[])))
    np.save('dur.npy',[len(y)/SR for y in Y])
    # revisión: ¿la mezcla sigue diciendo el texto? costo de alineación contra el sintetizador
    from align import synth,dtw
    for t,y in zip(PH,Y):
        import scipy.signal as ss
        z=ss.resample_poly(y,147,320).astype(np.float32); s,w=synth(t); mp,c=dtw(feat(s),feat(z)); print('costo de texto %.2f (grabaciones reales 4.3–4.8)'%c)
