import pickle,re,sys,json,numpy as np,parselmouth
from align import load,feat,HOP,SR as FSR
DB=pickle.load(open('db.pkl','rb')); SR=48000
AU={};FE={};F0={}
def au(i):
    if i not in AU:
        AU[i]=load(DB[i]['path'],SR); FE[i]=feat(load(DB[i]['path']))
        p=parselmouth.Sound(AU[i].astype(float),SR).to_pitch_ac(0.01,65,pitch_ceiling=260); F0[i]=(p.xs(),p.selected_array['frequency'])
    return AU[i]
def f0at(i,a,b):
    au(i); x,f=F0[i]; v=f[(x>=a)&(x<=b)&(f>0)]; return np.median(v) if len(v) else 0
PH=[ "La Biblia dice que en la tierra de Goliat vivía un pueblo de gigantes.",
 "Un manuscrito más antiguo que David, habla de hombres de cuatro o cinco codos: más de dos metros.",
 "Y no es imposible: el hombre más alto de todo el mundo llegó a dos metros setenta y dos."]
V='aeiouáéíóú'
def cls(c): return c if c else '#'
def toks(t):
    o=[];
    for m in re.finditer(r"(\w+)([^\w\s]*)",t): o.append((m[1].lower(),m[2][:1]))
    return o
def cand(w):
    r=[]
    for i,d in enumerate(DB):
        for j,x in enumerate(d['words']):
            if x[0]==w: r.append((i,j))
    return r
def punct(i,j):
    s=DB[i]['words'][j][1]; m=re.search(r'[.,:;?!…]',s); return m[0] if m else ''
def wd(i,j): return DB[i]['words'][j][0] if 0<=j<len(DB[i]['words']) else ''
def select(t):
    T=toks(t); C=[cand(w) for w,_ in T]
    for (w,_),c in zip(T,C): assert c,w
    def tc(k,c):
        i,j=c; w,p=T[k]; s=0; q=punct(*c)
        s+= 3.0*((p in '.' and p!='')!=(q in '.…' and q!='')) if (p=='.' or q in ('.','…') and q) else 0
        s+= 4.0*(q!='' and p=='') + 1.0*(p in(',',':') and p!='' and q=='') + 3*(q in '?!' and q!='')
        dur=DB[i]['words'][j][3]-DB[i]['words'][j][2]; s+= 2.0*(dur<0.04*len(w))
        return s
    def jc(k,a,b):
        if a[0]==b[0] and b[1]==a[1]+1: return 0
        s=2.5
        if T[k][1]: return 0.8                      # hay pausa entre las dos
        pw,nw=T[k][0],T[k+1][0]
        n2=wd(a[0],a[1]+1); p2=wd(b[0],b[1]-1)
        s+=0 if n2[:1]==nw[:1] else (0.8 if n2 and (n2[0] in V)==(nw[0] in V) else 1.6)
        s+=0 if p2[-1:]==pw[-1:] else (0.8 if p2 and (p2[-1] in V)==(pw[-1] in V) else 1.6)
        au(a[0]);au(b[0]); ea=DB[a[0]]['words'][a[1]][3]; sb=DB[b[0]]['words'][b[1]][2]
        fa=f0at(a[0],ea-.15,ea);fb=f0at(b[0],sb,sb+.15)
        if fa and fb: s+=abs(12*np.log2(fa/fb))*0.35
        A=FE[a[0]][min(len(FE[a[0]])-1,int(ea*FSR/HOP))];B=FE[b[0]][min(len(FE[b[0]])-1,int(sb*FSR/HOP))]
        s+=np.linalg.norm(A[:14]-B[:14])*0.25
        return s
    best=[{c:(tc(0,c),None) for c in C[0]}]
    for k in range(1,len(T)):
        cur={}
        for b in C[k]:
            m=min(((best[-1][a][0]+jc(k-1,a,b),a) for a in C[k-1]),key=lambda z:z[0]); cur[b]=(m[0]+tc(k,b),m[1])
        best.append(cur)
    c=min(best[-1],key=lambda c:best[-1][c][0]); tot=best[-1][c][0]; path=[c]
    for k in range(len(T)-1,0,-1): c=best[k][c][1]; path.append(c)
    path=path[::-1]; ch=[]
    for k,c in enumerate(path):
        if ch and ch[-1]['i']==c[0] and ch[-1]['j1']+1==c[1]: ch[-1]['j1']=c[1]; ch[-1]['k1']=k
        else: ch.append(dict(i=c[0],j0=c[1],j1=c[1],k0=k,k1=k))
    return T,ch,tot
if __name__=='__main__':
    for t in PH:
        T,ch,tot=select(t); print(t,'costo',round(tot,1))
        for c in ch:
            W=DB[c['i']]['words']; a,b=W[c['j0']][2],W[c['j1']][3]
            print('  ',DB[c['i']]['name'],' '.join(x[1].strip() for x in W[max(0,c['j0']-2):c['j0']]),'['+' '.join(x[1].strip() for x in W[c['j0']:c['j1']+1])+']',' '.join(x[1].strip() for x in W[c['j1']+1:c['j1']+3]),'%.2f-%.2f'%(a,b),'f0 %.0f→%.0f'%(f0at(c['i'],a,a+.15),f0at(c['i'],b-.15,b)))
