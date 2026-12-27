import pickle,numpy as np; from align import load
def f0(x,sr=16000,h=160):
    n=(len(x)-1024)//h;o=[]
    for i in range(n):
        s=x[i*h:i*h+1024]; e=np.sqrt((s**2).mean())
        if e<.01:o.append(0);continue
        s=(s-s.mean())*np.hanning(1024);r=np.fft.irfft(np.abs(np.fft.rfft(s,2048))**2)[:512];w=np.fft.irfft(np.abs(np.fft.rfft(np.hanning(1024),2048))**2)[:512];r=r/r[0]/(w/w[0])
        k=np.argmax(r[45:260])+45;o.append(sr/k if r[k]>.6 else 0)
    return np.array(o)
if __name__=='__main__':
    for d in pickle.load(open('db.pkl','rb')):
        x=load(d['path'],16000);f=f0(x);v=f[f>0];fr=x[:len(x)//2048*2048].reshape(-1,2048);S=(np.abs(np.fft.rfft(fr*np.hanning(2048)))**2).mean(0)
        hz=np.arange(1025)*16000/2048;bd=[10*np.log10(S[(hz>=a)&(hz<b)].mean()) for a,b in((80,300),(300,800),(800,2000),(2000,4000),(4000,7500))]
        print(d['name'],'f0 %.0f (%.0f-%.0f)'%(np.median(v),*np.percentile(v,[10,90])),'espectro',np.round(np.array(bd)-bd[0],1))
