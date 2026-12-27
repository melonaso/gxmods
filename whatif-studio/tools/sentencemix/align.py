import ctypes, json, re, subprocess, sys, pickle, glob, os
import numpy as np, numba as nb
from scipy.fftpack import dct
import espeakng_loader as L
ROOT='/home/user/gxmods/whatif-studio/'
SR=22050; HOP=220; NF=512
# --- espeak
E=ctypes.CDLL(L.get_library_path())
class Ev(ctypes.Structure):
    _fields_=[('type',ctypes.c_int),('uid',ctypes.c_uint),('tpos',ctypes.c_int),('length',ctypes.c_int),('apos',ctypes.c_int),('sample',ctypes.c_int),('ud',ctypes.c_void_p),('id',ctypes.c_char*8)]
buf=[];words=[]
CB=ctypes.CFUNCTYPE(ctypes.c_int,ctypes.POINTER(ctypes.c_short),ctypes.c_int,ctypes.POINTER(Ev))
@CB
def cb(w,n,ev):
    if w and n>0: buf.append(np.ctypeslib.as_array(w,(n,)).copy())
    i=0
    while ev[i].type!=0:
        if ev[i].type==1: words.append((ev[i].tpos-1,ev[i].length,ev[i].apos/1000))
        i+=1
    return 0
sr=E.espeak_Initialize(2,500,L.get_data_path().encode(),0); assert sr==22050,sr
E.espeak_SetSynthCallback(cb); print('voz',E.espeak_SetVoiceByName(b'es-419'))
E.espeak_SetParameter(1,150,0)
def synth(t):
    buf.clear();words.clear(); b=t.encode()+b'\0'
    E.espeak_Synth(b,len(b),0,1,0,1,None,None); E.espeak_Synchronize()
    return np.concatenate(buf).astype(np.float32)/32768,list(words)
def load(p,sr=SR):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).copy()
mel=lambda f:2595*np.log10(1+f/700); im=lambda m:700*(10**(m/2595)-1)
fb=np.zeros((30,NF//2+1)); pts=np.floor((NF+1)*im(np.linspace(mel(80),mel(8000),32))/SR).astype(int)
for i in range(30):
    a,b,c=pts[i:i+3]
    fb[i,a:b]=(np.arange(a,b)-a)/max(1,b-a); fb[i,b:c]=(c-np.arange(b,c))/max(1,c-b)
def feat(x):
    n=(len(x)-NF)//HOP; idx=np.arange(NF)[None]+HOP*np.arange(n)[:,None]
    S=np.abs(np.fft.rfft(x[idx]*np.hanning(NF),axis=1))**2
    lm=np.log(S@fb.T+1e-7); en=lm.mean(1); m=dct(lm,axis=1,norm='ortho')[:,1:14]
    v=en>np.percentile(en,30)
    m=(m-m[v].mean(0))/m[v].std(0); en=(en-en[v].mean())/en[v].std()
    en=np.clip(en,-3,3); m[en<=-2]=0
    d=np.gradient(m,axis=0)*1.5
    return np.hstack([m,en[:,None]*2.5,d]).astype(np.float32)
@nb.njit(cache=True,fastmath=True)
def dtw(A,B):
    n,m=len(A),len(B); D=np.full((n+1,m+1),1e12,np.float32); T=np.zeros((n+1,m+1),np.uint8); D[0,0]=0
    for i in range(1,n+1):
        c0=i*m//n
        for j in range(max(1,c0-900),min(m,c0+900)+1):
            s=0.
            for k in range(A.shape[1]): q=A[i-1,k]-B[j-1,k]; s+=q*q
            s=s**.5
            a=D[i-1,j-1]+s; b=D[i-1,j]+s*1.05; c=D[i,j-1]+s*1.05
            if a<=b and a<=c: D[i,j]=a
            elif b<=c: D[i,j]=b;T[i,j]=1
            else: D[i,j]=c;T[i,j]=2
    i,j=n,m; mp=np.zeros(n,np.int64)
    while i>0 and j>0:
        mp[i-1]=j-1
        if T[i,j]==0:i-=1;j-=1
        elif T[i,j]==1:i-=1
        else:j-=1
    return mp,D[n,m]/n
def texts():
    out=[]
    for ep in ('biblia04-jonas','biblia09-navidad','biblia10-david'):
        b=re.split(r'===== PARTE[^\n]*=====',open(ROOT+f'brand/guiones/{ep}-voz-partes.txt').read())[1:]
        for i,t in enumerate(b,1): out.append((f'{ep[:8]}p{i}',ROOT+f'episodes/{ep}/voz/parte{i}.mp3',t.strip()))
    for ep in ('biblia01-goliat','biblia02-referencias','biblia03-manzana','biblia05-reyes','biblia06-arca','biblia07-animales','biblia08-matusalen'):
        d=json.load(open(ROOT+f'episodes/{ep}/script.json'))
        out.append((ep[:8],ROOT+f'episodes/{ep}/voice.mp3','\n'.join(x for s in d['scenes'] for x in s.get('say',[]))))
    return out
if __name__=='__main__':
    DB=[]
    for name,p,t in texts():
        t=re.sub(r'[«»*~]','',t); t=re.sub(r'\n+','\n',t)
        x=load(p); s,w=synth(t.replace('\n',' '))
        A,B=feat(s),feat(x); mp,c=dtw(A,B)
        toks=[]
        for tp,ln,at in w:
            f=min(len(mp)-1,max(0,int(at*SR/HOP)-1)); toks.append([re.sub(r'[^\w]','',t[tp:tp+ln].lower()),t[tp:tp+ln+1],mp[f]*HOP/SR])
        for a,b in zip(toks,toks[1:]+[[0,0,len(x)/SR]]): a.append(b[2])
        DB.append(dict(name=name,path=p,words=toks,text=t)); print(name,round(len(x)/SR,1),round(len(s)/SR,1),len(toks),'costo',round(float(c),2),toks[3:6],flush=True)
    pickle.dump(DB,open('db.pkl','wb'))
