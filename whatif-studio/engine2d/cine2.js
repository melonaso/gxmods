// Nivel «cine» 2: varios mundos calculados píxel por píxel (WebGL) con la misma cámara en metros que cine.js.
//   mundo()  → cielo (nubes, estrellas, auroras), montañas y mar con olas de verdad (o suelo), más una columna: fuego, chorro o tromba.
//   fondo()  → bajo el agua: rayos de luz, superficie vista desde abajo, arena con luz que baila.
//   sol()    → el Sol de cerca, con su superficie hirviendo.
//   niebla() → capa transparente de gas o niebla pegada al suelo que avanza.
// ola(x, z, T, amp) repite en JS la altura del mar del shader: sirve para poner a flotar dibujos 2D.
import { proj, lit } from './cine.js';
import * as hq from './hq.js';
import * as kit from './kit.js';
import { hero as heroe } from './hero.js';
import { ATLAS } from './atlas.js';
import { TAU, INK, clamp, ease, lerp } from './props.js';

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const COM = `
precision highp float;
uniform vec2 uRes; uniform float uT,uF,uHor,uRoll; uniform vec3 uCam;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
const mat2 M=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=M*p*2.03+7.1; a*=.5; } return s; }
float fb3(vec2 p){ float a=.55,s=0.; for(int i=0;i<3;i++){ s+=a*ns(p); p=M*p*2.1+3.7; a*=.5; } return s; }
float lace(vec2 p){ float a=1.-abs(2.*fb3(p)-1.),b=1.-abs(2.*fb3(p*1.7+11.)-1.); return a*b; }
vec3 ray(){ vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes*vec2(1080.,1920.); vec2 q=px-vec2(540.,uHor); float c=cos(uRoll),s=sin(uRoll); q=mat2(c,-s,s,c)*q; return vec3(q.x/uF,-q.y/uF,1.); }
`;

const MUNDO = COM + `
uniform vec3 uS0,uS1,uS2,uSunC,uClA,uClB,uA0,uA1,uMtC,uDeep,uShal,uGA,uGB; uniform vec2 uSun; uniform vec4 uPl;
uniform float uSunR,uCl,uAur,uMt,uAmp,uFoam,uGr,uPk,uPi,uFlash,uHz,uMtS;
float ridge(float x){ return uMt*(.35+.75*fbm(vec2(x*2.3+uMtS,1.7))+.10*ns(vec2(x*23.,4.))); }
vec3 aur(vec3 rd){
  // Cortinas: tres líneas onduladas en el «techo» del cielo; cada una se levanta en rayos verticales.
  vec3 c=vec3(0.); if(rd.y<.004) return c; vec3 d=normalize(rd);
  for(int k=0;k<3;k++){ float fk=float(k),x=rd.x*(1.05+.16*fk)+uCam.x*.01; float w1=fbm(vec2(x*1.5+fk*5.3+uT*.07,fk*3.+uT*.05))-.5,w2=ns(vec2(x*5.+uT*.22+fk*9.,fk+uT*.11))-.5;
    float base=.13+.33*fk+.66*w1+.10*w2+.20*x*(mod(fk,2.)*2.-1.); float y=rd.y-base; float fold=abs(fbm(vec2(x*1.5+.06+fk*5.3+uT*.07,fk*3.+uT*.05))-.5-w1)*16.;
    float st=.40+.9*ns(vec2(x*46.+w2*20.+uT*.8,fk*7.+uT*.35))*ns(vec2(x*13.-uT*.5,fk*4.+2.)); float lon=.16+.30*ns(vec2(x*7.+uT*.6,fk*2.+uT*.2)); float up=smoothstep(-.10,.07,y+.05*(st-.8))*exp(-max(y,0.)/lon); float br=.35+1.05*smoothstep(.30,.72,fbm(vec2(x*2.2-uT*.16+fk*2.7,uT*.13+fk)));
    c+=(.85-.12*fk)*up*st*br*(1.+.6*fold)*mix(uA0,uA1,smoothstep(0.,lon*1.7,y)); c+=mix(uA0,vec3(1.),.35)*exp(-abs(y-.05)*17.)*st*br*.22; }
  float hz=fbm(vec2(rd.x*1.2+uT*.05,rd.y*1.5)); c+=mix(uA0,uA1,smoothstep(.1,1.1,rd.y))*.20*hz;
  return c*smoothstep(.0,.10,rd.y);
}
vec3 sky(vec3 rd,float q){
  float e=max(rd.y,0.); vec3 c=mix(uS0,uS1,smoothstep(0.,.32,e)); c=mix(c,uS2,smoothstep(.25,1.15,e));
  vec2 sp=vec2(rd.x-uSun.x,rd.y-uSun.y); float sd=length(sp); c+=uSunC*(.55*exp(-sd*5.5)+.22*exp(-sd*1.8));
  if(uAur>0.) c+=aur(rd)*uAur;
  if(uCl>0.){ vec2 k=vec2(rd.x*2.2+uT*.02,e*4.2-.2); k.x+=uCam.x*.004; float cov=.72-.42*uCl,n=fbm(k*1.4+2.),dn=smoothstep(cov,cov+.16,n);
    vec2 l=normalize(vec2(uSun.x-rd.x,uSun.y-rd.y+.2)); float lt=.55; if(q>.5) lt=clamp((n-fbm(k*1.4+2.+l*.16))*4.+.5,0.,1.);
    vec3 cc=mix(uClA,uClB,lt)+uSunC*.30*exp(-sd*3.)+uFlash*vec3(.55,.6,.8)*(.4+n); c=mix(c,cc,dn*.94*smoothstep(0.,.06,e)); }
  if(uSunR>0.) c=mix(c,vec3(1.,.98,.92),smoothstep(uSunR*1.12,uSunR,sd)*(1.-uCl*.6));
  if(uMt>0.){ float m=ridge(rd.x+uCam.x*.0006); float in1=smoothstep(m+.003,m-.003,rd.y); vec3 mc=mix(mix(uMtC,uS0,.45),uMtC,smoothstep(0.,m,rd.y))*(.8+.45*fbm(vec2(rd.x*9.,rd.y*16.))); c=mix(c,mc,in1);
    float m2=uMt*.5*(.35+.8*fbm(vec2(rd.x*3.7+9.+uMtS,8.))); c=mix(c,uMtC*(.55+.4*fbm(vec2(rd.x*14.,rd.y*22.))),smoothstep(m2+.003,m2-.003,rd.y)); }
  return c+uFlash*vec3(.10,.12,.18);
}
float wv(vec2 p){ float h=0.;
  h+=1.00*(2.*exp(sin(dot(p,vec2(.022,.108))+uT*1.00)-1.)-.9);
  h+=.50*(2.*exp(sin(dot(p,vec2(-.114,.152))+uT*1.35+1.7)-1.)-.9);
  h+=.26*(2.*exp(sin(dot(p,vec2(.272,.204))+uT*1.80+4.1)-1.)-.9);
  h+=.13*(2.*exp(sin(dot(p,vec2(-.186,-.589))+uT*2.40+2.3)-1.)-.9);
  h+=.07*(2.*exp(sin(dot(p,vec2(1.045,-.330))+uT*3.20+.6)-1.)-.9);
  return h*uAmp; }
vec4 plume(vec3 ro,vec3 rd,float smax){
  vec4 A=vec4(0.); float R=uPl.z,H=uPl.w; if(uPk<.5||uPi<=.001) return A;
  float sc=uPl.y-ro.z,xx=ro.x+rd.x*sc-uPl.x; if(abs(xx)>R*2.6||ro.y+rd.y*sc>H*1.8) return A;
  for(int i=0;i<11;i++){ float u=-1.+2.*(float(i)+.5)/11.,z=uPl.y+R*u*(uPk>1.5?.55:1.),s=z-ro.z; if(s<.3||s>smax) continue;
    vec3 p=ro+rd*s; float y=p.y/H; if(y<-.03||y>1.6) continue; float w=sqrt(max(.02,1.-u*u)),x=(p.x-uPl.x)/R; float fi=float(i)*7.31;
    if(uPk<1.5){ // fuego en un disco
      vec2 q=vec2(x*3.3+fi,p.y/R*2.1-uT*1.75); q.x+=.55*(ns(vec2(q.x*1.4,q.y*.8+uT))-.5); float n=fbm(q),tong=(.28+1.05*pow(ns(vec2(x*2.9+fi,uT*1.5)),1.4))*(.55+.45*w);
      float f=n*1.95-y/(tong*uPi)*.95-.22-.9*smoothstep(w*.72,w*1.05,abs(x)); float d=smoothstep(.10,.42,f)*smoothstep(w*1.10,w*.96,abs(x)-.10*n)*smoothstep(1.55,1.15,y); if(d<=0.) continue;
      vec3 c=mix(vec3(.75,.06,.01),vec3(1.,.34,.03),smoothstep(.12,.42,f)); c=mix(c,vec3(1.,.74,.18),smoothstep(.38,.72,f)); c=mix(c,vec3(1.,.97,.75),smoothstep(.72,1.12,f));
      float a=d*.55; A.rgb+=(1.-A.a)*a*c*1.18; A.a+=(1.-A.a)*a; }
    else if(uPk<2.5){ // chorro de agua: núcleo que sube y cortinas que caen
      float top=uPi*(.86+.22*fbm(vec2(x*2.5+fi,uT*.9))),yy=y/max(top,.05),rc=.20+.10*y+.55*smoothstep(.45,1.,yy)*yy; float n=fbm(vec2(x*5.+fi,p.y/R*1.6-uT*3.4)),n2=fbm(vec2(x*5.+fi+.22,p.y/R*1.6-uT*3.4+.30));
      float co=smoothstep(rc*w*1.25,rc*w*.35,abs(x)*(1.2-.5*n))*smoothstep(1.06,.86,yy+.22*(n-.5)); float m=fbm(vec2(x*7.+fi,p.y/R*1.1+uT*1.7)),ou=smoothstep(.95*w,.30*w,abs(x))*smoothstep(.40,.72,m)*smoothstep(1.,.55,yy)*.55; float bs=smoothstep(.16,0.,y)*smoothstep(1.25*w,.3*w,abs(x))*smoothstep(.25,.6,m+.15);
      float a=clamp(max(co,max(ou,bs)),0.,1.)*.62; if(a<=.002) continue; float lt=clamp(.55+(n-n2)*2.6+.25*sign(uSun.x)*x,0.,1.);
      vec3 c=mix(uClA*.75+vec3(.05,.13,.17),vec3(.93,.98,1.),lt); c=mix(c,uSunC,.10)+uFlash*.4; A.rgb+=(1.-A.a)*a*c; A.a+=(1.-A.a)*a; }
    else { // tromba marina: embudo que gira
      float cx=.22*sin(y*3.2+uT*.9)*(1.-y),rr=.10+.16*y+1.15*pow(max(y,0.),3.2); float xn=(x-cx)/rr; if(abs(xn)>1.25||y>1.3) continue; float an=asin(clamp(xn,-1.,1.));
      float n=fbm(vec2(an*2.2-uT*3.2+fi*.1,y*9.-uT*2.2)),e=smoothstep(1.15,.75,abs(xn)+.3*(n-.5)); float a=e*(.20+.5*n)*uPi*.8; vec3 c=mix(uClA*.8,uClB*1.05,clamp(.5-.55*xn*-sign(uSun.x)+.8*(n-.5),0.,1.)); A.rgb+=(1.-A.a)*a*c; A.a+=(1.-A.a)*a; }
  }
  return A;
}
void main(){
  vec3 rd=ray(),ro=uCam,c; float hm=uAmp*2.25,s=1e5; bool hit=false; float h=0.;
  if(uGr>.5||uAmp<.03){ if(rd.y<-.0003){ s=ro.y/-rd.y; hit=true; } }
  else if(rd.y<0.||ro.y<hm){ float a=.3; if(ro.y>hm) a=(ro.y-hm)/-rd.y; for(int i=0;i<64;i++){ vec3 p=ro+rd*a; h=wv(p.xz); float d=p.y-h; if(d<.004*a){ hit=true; break; } a+=max(d*.6,.012*a); if(a>700.||(rd.y>0.&&p.y>hm)) break; } if(!hit&&rd.y<-.0006){ a=ro.y/-rd.y; hit=true; } s=a; }
  float fx=(uPl.x-ro.x)/max(uPl.y-ro.z,.1);
  if(!hit) c=sky(rd,1.);
  else {
    vec3 p=ro+rd*s; vec2 g=p.xz; float aa=1./(1.+s*.045);
    if(uGr<.5){
      float e=.06+.006*s; vec3 n=vec3(0.,1.,0.); if(uAmp>=.03){ float h0=wv(g); n=normalize(vec3(h0-wv(g+vec2(e,0.)),e,h0-wv(g+vec2(0.,e)))); h=h0; }
      float d1=fb3(vec2(g.x*.9,g.y*1.7+uT*1.1)),d2=fb3(vec2(g.x*.9+.35,g.y*1.7+uT*1.1)),d3=fb3(vec2(g.x*.9,g.y*1.7+.35+uT*1.1)); float rk=.55*(.35+min(uAmp,1.)*.65); n=normalize(n+vec3(d1-d2,0.,d1-d3)*rk*mix(.35,1.,aa));
      vec3 v=normalize(rd),r=reflect(v,n); r.y=abs(r.y)+.015; r/=max(r.z,.12); float fr=.03+.97*pow(1.-clamp(dot(-v,n),0.,1.),5.); fr=min(fr,.82);
      float up=clamp(h/max(uAmp*1.6,.05)*.5+.5,0.,1.); if(uAmp<.03) up=.45; vec3 body=mix(uDeep,uShal,up*up*.85+.12*d1); float side=exp(-abs(rd.x-uSun.x)*1.6);
      body+=uShal*side*smoothstep(.55,1.,up)*.55*min(uAmp,1.); c=mix(body,sky(vec3(r.x,r.y,1.),0.),fr);
      c+=uSunC*pow(clamp(dot(normalize(vec3(uSun,1.)),normalize(vec3(r.x,r.y,1.))),0.,1.),220.)*1.5+uSunC*pow(clamp(d1*1.25,0.,1.),9.)*exp(-abs(rd.x-uSun.x)*5.)*.8*aa;
      if(uFoam>0.){ float lc=lace(g*vec2(.55,.8)+vec2(0.,uT*.35)); float fo=smoothstep(.70,1.0,up+.25*(lc-.5))*smoothstep(.35,.75,lc)+smoothstep(.80,.93,lc)*.35; c=mix(c,mix(uClA,vec3(.97,.99,1.),.72)*(.75+.35*d1),clamp(fo*uFoam,0.,1.)*mix(.55,1.,aa)); }
      if(uPk>.5&&uPk<1.5){ // brillo del fuego en el agua
        float q=length(g-uPl.xy)/uPl.z,w=exp(-abs(rd.x-fx-(d1-.5)*.16)*(9.5/(uPl.z/max(uPl.y-ro.z,1.)*7.+.6))); float near=smoothstep(-.1,.5,(uPl.y-g.y)/max(uPl.y-ro.z,1.)+.12);
        c+=vec3(1.,.38,.06)*uPi*(w*near*(.18+1.25*pow(d1,2.5))+.75*exp(-max(q-1.,0.)*1.7)*(.35+.9*d1)); float bo=smoothstep(1.06,.86,q+.16*(ns(g*.8+uT*2.)-.5)); vec3 bc=mix(vec3(.85,.20,.02),vec3(1.,.80,.30),smoothstep(.3,.75,fbm(g*.55*14./uPl.z+vec2(0.,-uT*1.6)))); c=mix(c,bc,bo*min(1.,uPi)); float ri=smoothstep(.16,0.,abs(q-1.08-.10*(d1-.5))); c=mix(c,vec3(1.,.90,.72),ri*.55*uPi*(.4+d2)); }
      if(uPk>1.5){ float q=length(g-uPl.xy)/uPl.z,fo=smoothstep(uPk<2.5?1.7:.75,.25,q+.45*(ns(g*3.5/uPl.z+vec2(uT*1.5,0.))-.5)); fo=max(fo,smoothstep(.10,0.,abs(fract(q*.55-uT*.32)-.5))*exp(-q*.35)*.45*d1*2.*aa); c=mix(c,vec3(.90,.96,.98)*(.65+.35*d2),clamp(fo,0.,1.)*min(1.,uPi*1.3)*.9);
        float w=exp(-abs(rd.x-fx)*10.)*smoothstep(0.,.35,(uPl.y-g.y)/max(uPl.y-ro.z,1.)); c+=vec3(.75,.88,.95)*w*.28*min(uPi,1.)*(.3+d1); }
    } else {
      float b=fbm(g*.35+3.),k=ns(g*9.)*aa; c=mix(uGA,uGB,smoothstep(.28,.72,b)); c*=.84+.22*k+.10*sin(g.y*3.+4.*b+g.x*.6)*aa; float spk=smoothstep(.88,.96,ns(g*5.5))*aa; c=mix(c,uGA*.45,spk*.6);
      if(uAur>0.) c+=(uA0*.35+uA1*.65)*uAur*.055*(.6+.8*b); c+=uSunC*.10*exp(-abs(rd.x-uSun.x)*2.); c+=uFlash*vec3(.12,.14,.2);
    }
    c=mix(c,uS0,(1.-exp(-s*uHz))*.92);
  }
  vec4 pl=plume(ro,rd,hit?s+uPl.z*2.*step(1.5,uPk):1e5); c=c*(1.-pl.a)+pl.rgb;
  if(uPk>.5&&uPk<1.5){ vec2 f=vec2(rd.x-fx,rd.y-(uPl.w*.35-ro.y)/(uPl.y-ro.z)); c+=vec3(1.,.36,.06)*uPi*.42*exp(-length(f*vec2(1.,1.25))*4.2/(uPl.z/(uPl.y-ro.z)*3.+.25)); }
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.95)),1.);
}`;

const FONDO = COM + `
uniform vec3 uU0,uU1,uU2,uSunC,uGA,uGB; uniform vec2 uSun; uniform float uRay,uHz,uSup,uFl;
void main(){
  vec3 rd=ray(),ro=uCam; vec3 c=mix(uU1,uU2,smoothstep(0.,1.15,rd.y)); c=mix(c,uU0,smoothstep(.12,-.55,rd.y));
  vec2 sp=vec2(rd.x-uSun.x,rd.y-uSun.y); float sd=length(sp); c+=uSunC*(.42*exp(-sd*4.2)+.10*exp(-sd*1.4));
  if(rd.y>.02){ float s=(uSup-ro.y)/rd.y; vec2 g=ro.xz+rd.xz*s; float l=lace(g*vec2(.28,.40)+vec2(uT*.22,uT*.35)); float k=exp(-s*.030); c+=mix(uU2,vec3(1.),.55)*pow(l,2.4)*.95*k*(.35+1.1*exp(-sd*2.2)); }
  if(uFl>.5&&rd.y<-.001){ float s=ro.y/-rd.y; vec2 g=ro.xz+rd.xz*s; float aa=1./(1.+s*.05),b=fbm(g*.4+2.); vec3 sa=mix(uGA,uGB,smoothstep(.3,.7,b)); sa*=.88+.16*sin(g.y*4.+5.*b+g.x*.8)*aa; sa*=.92+.16*ns(g*22.)*aa;
    float ca=pow(lace(g*.55+vec2(uT*.25,uT*.18)),2.6)*2.6; sa+=mix(uU2,vec3(1.),.6)*ca*.30*uRay; sa*=mix(uU1*1.35+.18,vec3(1.),.42); c=mix(c,sa,exp(-s*uHz)); }
  float an=atan(sp.x,-sp.y); float r=ns(vec2(an*7.+uT*.12,uT*.22))*ns(vec2(an*19.-uT*.17,3.+uT*.3)); r=smoothstep(.16,.62,r)*exp(-sd*.95)*smoothstep(.02,.25,sd); c+=mix(uSunC,vec3(1.),.35)*r*uRay*.85;
  c+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.012;
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.95)),1.);
}`;

const SOL = COM + `
uniform vec2 uC; uniform float uR,uErup;
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes*vec2(1080.,1920.); vec2 q=(px-uC)/uR; float d=length(q),an=atan(q.y,q.x); vec3 c=vec3(.012,.008,.03);
  float st=hash(floor(px/3.)); c+=step(.9985,st)*vec3(.8)*step(1.05,d);
  float co=fbm(vec2(an*3.2,d*2.4-uT*.35))*exp(-(d-1.)*2.9); c+=vec3(1.,.42,.08)*co*1.6*step(1.,d)+vec3(1.,.5,.1)*.55*exp(-max(d-1.,0.)*5.);
  float fl=fbm(vec2(an*11.,d*9.-uT*1.1)); c+=vec3(1.,.45,.08)*smoothstep(1.10+.12*fbm(vec2(an*5.,uT*.4)),1.,d)*fl*1.6*step(1.,d);
  // Erupción: burbuja de fuego que sale hacia la cámara.
  if(uErup>0.){ vec2 e=q-vec2(.22,-.80)-vec2(.10,-.10)*uErup; float w=length(e*vec2(1.,.92)),an2=atan(e.y,e.x),R=.08+uErup*1.45; float n=fbm(vec2(an2*2.6+uErup,w/R*2.6-uT*1.2)),n2=fbm(e/R*4.+vec2(0.,uT*.8));
    float sh=smoothstep(R*(1.02+.20*(n-.5)),R*.90,w)*(.25+.95*smoothstep(R*.45,R*.95,w)); float a=clamp(sh*(.45+1.0*n2),0.,1.)*smoothstep(0.,.08,uErup); vec3 ec=mix(vec3(.86,.12,.01),vec3(1.,.50,.06),smoothstep(.30,.55,n2)); ec=mix(ec,vec3(1.,.86,.42),smoothstep(.50,.85,n2+.25*sh)); c=mix(c,ec*1.15,step(1.,d)*a); c+=ec*.35*exp(-abs(w-R)*7./(.3+uErup))*step(1.,d);
    }
  if(d<1.){ float z=sqrt(1.-d*d); vec2 s=q/(.55+z*.6); s+=.10*vec2(fb3(s*3.+uT*.15),fb3(s*3.+9.-uT*.12)); float g=fbm(s*9.+vec2(uT*.12,0.)),g2=lace(s*15.+vec2(0.,uT*.22)),sp=smoothstep(.70,.80,fbm(s*2.1+5.));
    c=mix(vec3(.80,.16,.01),vec3(1.,.50,.05),smoothstep(.25,.62,g)); c=mix(c,vec3(1.,.86,.36),smoothstep(.34,.95,g2*.75+(g-.35)*.95)*.9); c=mix(c,vec3(.22,.04,.01),sp*.85); c*=.55+.62*z; c+=vec3(1.,.45,.1)*pow(1.-z,3.)*.8; }
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

const NIEBLA = COM + `
uniform float uFr,uAlt,uDen,uZ0,uZ1,uAnc; uniform vec3 uFA,uFB; uniform vec2 uSun;
void main(){
  vec3 rd=ray(),ro=uCam; vec4 A=vec4(0.); float s=max(.8,uZ0),j=hash(gl_FragCoord.xy+fract(uT*7.)*31.); s+=j*(.22+s*.055);
  for(int i=0;i<60;i++){ if(s>uZ1||A.a>.97) break; float ds=.22+s*.055; vec3 p=ro+rd*s; if(p.y<-.1) break;
    if(p.y<uAlt*1.8){ float fz=smoothstep(uFr,uFr+uAlt*3.2,p.z+uAlt*1.3*(ns(vec2(p.x*.35/uAlt*2.,uT*.35))-.5)*2.); float ed=smoothstep(uAnc*1.15,uAnc*.7,abs(p.x));
      float n=fb3(vec2(p.x*.55/uAlt*1.6,p.z*.42/uAlt*1.6+uT*.55)+p.y*.35),n2=fb3(vec2(p.x*1.5/uAlt*1.4+3.,p.y*1.6/uAlt+uT*.25)); float H=uAlt*(.35+1.25*n)*fz*ed; float d=smoothstep(H,H*.45,p.y+.35*uAlt*(n2-.5))*step(.02,H);
      float a=1.-exp(-d*uDen*ds); if(a>.003){ float l=clamp(p.y/(uAlt*.95)*.75+.55*(n2-.35)+.12,0.,1.); vec3 c=mix(uFA,uFB,l); A.rgb+=(1.-A.a)*a*c; A.a+=(1.-A.a)*a; } }
    s+=ds; }
  gl_FragColor=A;
}`;

const SRC = { mundo: MUNDO, fondo: FONDO, sol: SOL, niebla: NIEBLA }, ctxs = {};
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
/** Ejecuta un shader y lo pega a pantalla completa. u: { uNombre: número | [2..4] | '#rrggbb' }. */
function correr(ctx, name, u, res, key = '') {
  let g = ctxs[name + key + res];
  if (!g) {
    const c = document.createElement('canvas'); c.width = Math.round(1080 * res); c.height = Math.round(1920 * res); const gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: name === 'niebla', premultipliedAlpha: true });
    const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, SRC[name])); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, c.width, c.height);
    g = ctxs[name + key + res] = { gl, c, p, loc: {} };
  }
  const { gl, c, p, loc } = g; u.uRes = [c.width, c.height];
  for (const [k, v0] of Object.entries(u)) { const l = (loc[k] ??= gl.getUniformLocation(p, k)); if (!l) continue; const v = typeof v0 === 'string' ? hex(v0) : v0; if (typeof v === 'number') gl.uniform1f(l, v); else gl['uniform' + v.length + 'fv'](l, v); }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, 1080, 1920); ctx.restore();
}

export const PAL = {
  dia: { uS0: '#dff1f3', uS1: '#7cc6ea', uS2: '#2374c0', uSunC: '#ffdf9e', uClA: '#93a9c4', uClB: '#ffffff', uDeep: '#04384f', uShal: '#1f9d9c', uMtC: '#3f6b4f', uGA: '#a98a5c', uGB: '#dcc08a' },
  tarde: { uS0: '#ffd9a0', uS1: '#e88a5e', uS2: '#3b4d8f', uSunC: '#ffb35c', uClA: '#7d5a74', uClB: '#ffd2a6', uDeep: '#0b2b45', uShal: '#2d7f8c', uMtC: '#33304f', uGA: '#6d4a3a', uGB: '#b98357' },
  alba: { uS0: '#5b6c8f', uS1: '#2b3b63', uS2: '#0d1838', uSunC: '#6d5a5c', uClA: '#1d2744', uClB: '#4d5b80', uDeep: '#03101f', uShal: '#0f3c55', uMtC: '#101a30', uGA: '#1a2030', uGB: '#39415a' },
  noche: { uS0: '#22335c', uS1: '#101c40', uS2: '#050a1e', uSunC: '#39497a', uClA: '#0f1830', uClB: '#34446b', uDeep: '#020a18', uShal: '#0c3148', uMtC: '#070d1f', uGA: '#141a30', uGB: '#2c3556' },
  tormenta: { uS0: '#8d9c9f', uS1: '#56676f', uS2: '#26333d', uSunC: '#5a6467', uClA: '#2c3840', uClB: '#8c9a9d', uDeep: '#04202b', uShal: '#24757a', uMtC: '#2a3a3f', uGA: '#4a4c4a', uGB: '#7f7f77' },
};
const cam0 = (cam, T) => ({ uT: T, uF: cam.f, uHor: cam.hor, uRoll: cam.roll ?? 0, uCam: [cam.x, cam.y, cam.z] });

/** Mundo exterior. o: { pal, sun:[x,y], sunR, cl, aur, a0, a1, mt, mtS, amp, foam, gr, plume:{k,x,z,r,h,i}, flash, hz, res, u } */
export function mundo(ctx, T, cam, o = {}) {
  const P = o.plume ?? {}, pal = typeof o.pal === 'string' ? PAL[o.pal] : o.pal ?? PAL.dia;
  correr(ctx, 'mundo', { ...cam0(cam, T), ...pal, uSun: o.sun ?? [0.3, 0.3], uSunR: o.sunR ?? 0, uCl: o.cl ?? 0.5, uAur: o.aur ?? 0, uA0: o.a0 ?? '#ff4fa3', uA1: o.a1 ?? '#8a4dff', uMt: o.mt ?? 0, uMtS: o.mtS ?? 0, uAmp: o.amp ?? 0, uFoam: o.foam ?? 0, uGr: o.gr ?? 0, uPk: P.k ?? 0, uPl: [P.x ?? 0, P.z ?? 50, P.r ?? 10, P.h ?? 10], uPi: P.i ?? 1, uFlash: o.flash ?? 0, uHz: o.hz ?? 0.004, ...o.u }, o.res ?? 1, o.key);
}
/** Bajo el agua. o: { sun, sunC, ray, hz, sup (altura de la superficie), floor, u0, u1, u2, ga, gb, res } */
export function fondo(ctx, T, cam, o = {}) {
  correr(ctx, 'fondo', { ...cam0(cam, T), uU0: o.u0 ?? '#04243f', uU1: o.u1 ?? '#0d6d92', uU2: o.u2 ?? '#6fd6e0', uSunC: o.sunC ?? '#bff3ee', uGA: o.ga ?? '#6f8a7c', uGB: o.gb ?? '#cfc79c', uSun: o.sun ?? [0.12, 0.75], uRay: o.ray ?? 1, uHz: o.hz ?? 0.045, uSup: o.sup ?? 14, uFl: o.floor === false ? 0 : 1, ...o.u }, o.res ?? 1, o.key);
}
export function sol(ctx, T, { c = [540, 1500], r = 700, erup = 0, res = 1 } = {}) { correr(ctx, 'sol', { uT: T, uF: 1, uHor: 0, uRoll: 0, uCam: [0, 0, 0], uC: c, uR: r, uErup: erup }, res); }
/** Niebla: fr = Z del frente, alt = altura (m), den = densidad, z0..z1 = tramo de profundidad, anc = medio ancho. */
export function niebla(ctx, T, cam, { fr = 20, alt = 2, den = 0.5, z0 = 0.8, z1 = 200, anc = 60, a = '#5b6a86', b = '#e6eef5', res = 0.5 } = {}) { correr(ctx, 'niebla', { ...cam0(cam, T), uFr: fr, uAlt: alt, uDen: den, uZ0: z0, uZ1: z1, uAnc: anc, uFA: a, uFB: b, uSun: [0, 0] }, res); }

const WV = [[1, 0.022, 0.108, 1, 0], [0.5, -0.114, 0.152, 1.35, 1.7], [0.26, 0.272, 0.204, 1.8, 4.1], [0.13, -0.186, -0.589, 2.4, 2.3], [0.07, 1.045, -0.33, 3.2, 0.6]];
/** Altura del mar de mundo() en (x, z). */
export const ola = (x, z, T, amp) => amp * WV.reduce((s, [a, kx, kz, w, p]) => s + a * (2 * Math.exp(Math.sin(x * kx + z * kz + T * w + p) - 1) - 0.9), 0);
/** ¿Se ve el punto (X, Y, Z) o lo tapa una ola? */
export function visible(cam, X, Y, Z, T, amp) { for (let i = 1; i < 14; i++) { const u = i / 14, x = lerp(cam.x, X, u), z = lerp(cam.z, Z, u); if (lerp(cam.y, Y, u) < ola(x, z, T, amp) - 0.03) return false; } return true; }

// ---------- Poner dibujos 2D en el mundo ----------
export const haze = (d, k = 0.012, max = 0.85) => clamp((1 - Math.exp(-Math.max(0, d - 6) * k)) * max);
/** Dibuja algo del mundo con luz: caja de wM × hM metros con la base en (X, Y, Z). draw(g, x, y, k). */
export function put(ctx, cam, X, Y, Z, wM, hM, draw, o = {}) {
  const p = proj(cam, X, Y, Z); if (p.d < 0.5) return p;
  lit(ctx, p.x - (wM * p.k) / 2, p.y - hM * p.k, wM * p.k, hM * p.k * (1 + (o.abajo ?? 0.15)) + 10, (g) => draw(g, p.x, p.y, p.k), { rim: Math.min(3.5, 0.012 * p.k + 0.8), rimA: 0.6, haze: haze(p.d, o.hk), ...o }); return p;
}
/** Protagonista directo en pantalla, con luz. */
export function prota(ctx, x, y, h, t, pose, o = {}) {
  let r;
  if (o.sombra !== 0) hq.groundShadow(ctx, x, y, h * 0.34, o.sombra ?? 0.4);
  lit(ctx, x - h * 0.75, y - h * 1.28, h * 1.5, h * 1.4, (g) => { g.save(); if (o.rot) { g.translate(x, y - h * 0.5); g.rotate(o.rot); g.translate(-x, -(y - h * 0.5)); } r = heroe(g, x, y, h, { t, ...pose, shadow: false }); o.encima?.(g, r); g.restore(); }, { rim: 3, rimA: 0.6, shade: 0.4, ...o });
  return r;
}
/** Personajes secundarios con el mismo dibujo del protagonista (colores y pelo distintos, sin el «?»). */
export const GENTE = {
  ana: { logo: '', pelo: 'largo', hair: '#2a1712', shirt: '#f59e0b', pants: '#6d3fc0', skin: '#d99e74' }, leo: { logo: '', hair: '#1c1512', shirt: '#e5484d', pants: '#3a3f4b', skin: '#b87a52' },
  mia: { logo: '', pelo: 'coletas', hair: '#d8a24a', shirt: '#f472b6', pants: '#38bdf8', skin: '#f3c7a5', accent: '#f43f5e' }, abuelo: { logo: '', hair: '#d9d9d6', barba: '#efefec', shirt: '#8a5a3c', pants: '#54453a', skin: '#c98d63' },
  doctora: { logo: '', pelo: 'largo', hair: '#5a2f1c', shirt: '#f1f5f9', pants: '#475569', skin: '#e6b08a' }, beto: { logo: '', hair: '#3a2417', shirt: '#0ea5e9', pants: '#7c5a3a', skin: '#cf935f' }, profe: { logo: '', pelo: 'largo', hair: '#6b3b20', shirt: '#7c3aed', pants: '#334155', skin: '#e9b892' },
};
/** Estrellas en el cielo, sobre el horizonte. */
export function estrellas(ctx, t, { n = 150, y1 = 1100, a = 0.9, seed = 5 } = {}) {
  const R = kit.rng(seed); ctx.save(); for (let i = 0; i < n; i++) { const x = R() * 1120 - 20, y = R() * y1, s = 0.7 + R() * R() * 2.6, tw = 0.55 + 0.45 * Math.sin(t * (1 + R() * 3) + i), f = 1 - y / y1; ctx.globalAlpha = a * tw * (0.25 + 0.75 * f); ctx.fillStyle = ['#ffffff', '#dbeafe', '#fff3d6'][i % 3]; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); } ctx.restore();
}
/** Llamita dibujada. (x, y) = base, s = alto. */
export function llamita(ctx, x, y, s, t, seed = 0) { for (const [k, c] of [[1, '#f4511e'], [0.68, '#ffa21a'], [0.38, '#fff1a8']]) { const h = s * k * (1 + 0.10 * Math.sin(t * 13 + seed + k * 4)), w = s * 0.36 * k, m = s * 0.08 * Math.sin(t * 9 + seed + k * 6); ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - w * 1.5, y - h * 0.05, x - w * 1.1, y - h * 0.5, x - w * 0.25 + m * 0.4, y - h * 0.66); ctx.quadraticCurveTo(x + m, y - h * 0.82, x + m * 1.6, y - h); ctx.bezierCurveTo(x + w * 0.7 + m, y - h * 0.66, x + w * 1.6, y - h * 0.35, x, y); ctx.closePath(); if (k === 1) { ctx.lineWidth = s * 0.06; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); } }
/** Lluvia en capas, con velocidad e inclinación. */
export function lluvia(ctx, t, { n = 150, wind = 0.12, a = 0.5, color = '215,235,245', y1 = 1920 } = {}) {
  ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const R = kit.rng(i * 13 + 7), z = 0.35 + R() * 0.9, l = 60 * z, sp = 2600 * z, y = ((R() * (y1 + 300) + t * sp) % (y1 + 300)) - 200, x = ((R() * 1400 + y * wind) % 1400) - 160; ctx.strokeStyle = `rgba(${color},${a * (0.25 + 0.6 * z)})`; ctx.lineWidth = 1 + 2.4 * z; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * wind, y + l); ctx.stroke(); } ctx.restore();
}
/** Burbujas que suben. */
export function burbujas(ctx, t, { x = 540, y0 = 1700, y1 = 200, n = 40, w = 60, s = 1, sp = 0.35, k = 1, seed = 3, ancho = 2.2 } = {}) {
  for (let i = 0; i < n * k; i++) { const R = kit.rng(seed * 100 + i), v = (t * sp * (0.7 + R() * 0.7) + R()) % 1, u = 1 + v * ancho, px = x + (R() - 0.5) * w * u + Math.sin(t * 4 + i) * 6 * u, py = lerp(y0, y1, v), r = s * (5 + R() * 15) * (0.6 + v), al = Math.min(1, v * 9, (1 - v) * 6);
    if (al <= 0) continue; ctx.save(); ctx.globalAlpha = al; const g = ctx.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.1, px, py, r); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.55, 'rgba(200,240,250,0.20)'); g.addColorStop(1, 'rgba(225,250,255,0.62)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, r, r * (0.86 + 0.1 * Math.sin(t * 7 + i)), 0, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.09); ctx.strokeStyle = 'rgba(240,252,255,0.75)'; ctx.stroke(); ctx.restore(); }
}
/** Polvo o plancton que flota (profundidad). */
export function motas(ctx, t, { n = 60, color = '230,250,255', a = 0.5, seed = 9, sp = 14 } = {}) {
  for (let i = 0; i < n; i++) { const R = kit.rng(seed * 77 + i), z = 0.3 + R(), x = ((R() * 1300 + t * sp * z * (R() - 0.3) * 4) % 1300 + 1300) % 1300 - 110, y = ((R() * 2000 - t * sp * z) % 2000 + 2000) % 2000 - 40, r = 1 + z * z * 3.2; ctx.fillStyle = `rgba(${color},${a * (0.25 + 0.5 * R())})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
}

// ---------- Mapas ----------
/** Mapa con países reales. zona: 'golfo' | 'africa' | 'siam'; centro lon/lat, k = px por grado; hi: { país: color }. Devuelve P(lon, lat). */
export function mapa(ctx, t, { zona, lon, lat, k, cx = 540, cy = 1000, hi = {}, noche = 0, pulso = 0 }) {
  const c = Math.cos((lat * Math.PI) / 180), P = (lo, la) => [cx + (lo - lon) * k * c, cy - (la - lat) * k];
  ctx.fillStyle = hq.vgrad(ctx, 0, 0, 1920, noche ? [[0, '#0a1a38'], [1, '#050d22']] : [[0, '#0f6a8c'], [1, '#0a3f63']]); ctx.fillRect(-80, -80, 1240, 2080);
  ctx.save(); ctx.lineJoin = 'round';
  const path = (polys) => { ctx.beginPath(); for (const q of polys) { for (let i = 0; i < q.length; i += 2) { const [x, y] = P(q[i], q[i + 1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); } };
  // Agua baja junto a la costa y olas suaves.
  for (const [w, a] of [[k * 1.5, 0.07], [k * 0.9, 0.09], [k * 0.42, 0.13]]) { ctx.lineWidth = Math.min(110, w); ctx.strokeStyle = noche ? `rgba(80,120,190,${a})` : `rgba(150,235,235,${a * 1.5})`; for (const [, q] of ATLAS[zona]) { path(q); ctx.stroke(); } }
  ctx.strokeStyle = 'rgba(210,240,250,0.10)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const y = 40 + i * 76; ctx.beginPath(); for (let x = -40; x <= 1120; x += 26) ctx.lineTo(x, y + 9 * Math.sin(x * 0.012 + t * 0.9 + i)); ctx.stroke(); }
  ctx.save(); ctx.translate(0, 12); ctx.fillStyle = 'rgba(2,14,30,0.42)'; for (const [, q] of ATLAS[zona]) { path(q); ctx.fill(); } ctx.restore();
  const cols = noche ? ['#26345a', '#2b3a63', '#213056', '#2f3f6b'] : ['#7fb685', '#8cc08a', '#74aa7f', '#97c58d'];
  ATLAS[zona].forEach(([n, q], i) => { path(q); ctx.fillStyle = cols[i % 4]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = noche ? 'rgba(130,155,210,0.45)' : 'rgba(20,60,50,0.5)'; ctx.stroke(); });
  for (const [n, q] of ATLAS[zona]) if (hi[n]) { path(q); ctx.fillStyle = hi[n]; ctx.fill(); ctx.save(); ctx.clip(); path(q); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.stroke(); ctx.restore(); path(q); ctx.lineWidth = 7 + 3 * pulso; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff7d6'; ctx.stroke(); }
  ctx.restore(); return P;
}
/** Alfiler grande con rebote al entrar (k 0..1) y ondas. */
export function alfiler(ctx, x, y, s, t, { color = '#ef4444', k = 1, label = '', size = 62, dy = 0, dx = 0 } = {}) {
  if (k <= 0) return; const d = k < 0.6 ? (1 - k / 0.6) ** 2 * -420 : -26 * Math.sin(((k - 0.6) / 0.4) * Math.PI) * (1 - k);
  if (k > 0.55) for (let i = 0; i < 2; i++) { const v = (t * 0.7 + i / 2) % 1; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.45); ctx.beginPath(); ctx.arc(0, 0, s * (0.3 + v * 1.3), 0, TAU); ctx.lineWidth = 7 * (1 - v) + 1; ctx.strokeStyle = `rgba(255,240,200,${0.8 * (1 - v)})`; ctx.stroke(); ctx.restore(); }
  hq.groundShadow(ctx, x, y, s * 0.5, 0.45); ctx.save(); ctx.translate(x, y + d); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-s * 0.14, -s * 0.42, -s * 0.5, -s * 0.6, -s * 0.5, -s * 0.98); ctx.arc(0, -s * 0.98, s * 0.5, Math.PI, 0); ctx.bezierCurveTo(s * 0.5, -s * 0.6, s * 0.14, -s * 0.42, 0, 0); ctx.closePath(); ctx.fillStyle = hq.vgrad(ctx, 0, -s * 1.5, 0, [[0, hq.shade(color, 0.25)], [1, hq.shade(color, -0.25)]]); ctx.fill(); ctx.lineWidth = Math.max(4, s * 0.05); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -s * 0.98, s * 0.2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.restore();
  if (label && k > 0.6) kit.text(ctx, label, x + dx, y + s * 0.55 + dy, { size: size * ease((k - 0.6) / 0.3), maxW: 900 });
}

// ---------- Objetos compartidos ----------
/** Celular en vertical con la pantalla en (x, y, w, h). Se dibuja solo el marco (la pantalla queda transparente). */
export function celular(ctx, x, y, w, h, { color = '#1f2937', rec = null } = {}) {
  const b = w * 0.045, r = w * 0.12; ctx.save(); ctx.beginPath(); hq.roundRectPath(ctx, x - b, y - b, w + 2 * b, h + 2 * b, r + b); ctx.lineWidth = b * 0.9; ctx.strokeStyle = INK; ctx.stroke();
  const ring = new Path2D(); const rr = (X, Y, W, H, R) => { ring.moveTo(X + R, Y); ring.arcTo(X + W, Y, X + W, Y + H, R); ring.arcTo(X + W, Y + H, X, Y + H, R); ring.arcTo(X, Y + H, X, Y, R); ring.arcTo(X, Y, X + W, Y, R); ring.closePath(); }; rr(x - b, y - b, w + 2 * b, h + 2 * b, r + b); rr(x, y, w, h, r); ctx.fillStyle = color; ctx.fill(ring, 'evenodd'); ctx.lineWidth = b * 0.18; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke(ring);
  hq.roundRectPath(ctx, x + w * 0.36, y + w * 0.03, w * 0.28, w * 0.065, w * 0.03); ctx.fillStyle = '#05070d'; ctx.fill();
  if (rec != null) { ctx.fillStyle = Math.sin(rec * 7) > -0.3 ? '#ef4444' : 'rgba(239,68,68,0.25)'; ctx.beginPath(); ctx.arc(x + w * 0.12, y + w * 0.17, w * 0.028, 0, TAU); ctx.fill(); kit.text(ctx, 'REC', x + w * 0.17, y + w * 0.17, { size: w * 0.06, align: 'left' }); ctx.lineWidth = w * 0.012; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w / 2, y + h - w * 0.17, w * 0.085, 0, TAU); ctx.stroke(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x + w / 2, y + h - w * 0.17, w * 0.06, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** Mezcla dos paletas (k 0..1). */
export function mezcla(a, b, k) { const A = PAL[a] ?? a, B = PAL[b] ?? b, o = {}; for (const q in A) { const x = hex(A[q]), y = hex(B[q]); o[q] = '#' + x.map((v, i) => Math.round(255 * lerp(v, y[i], clamp(k))).toString(16).padStart(2, '0')).join(''); } return o; }
/** Una imagen dentro de otra (celular, ventana, pizarrón) que crece hasta llenar el cuadro: u 0 → 1. rect = [x, y, w, h] a 9:16.
 *  fuera(ctx) dibuja lo de alrededor, dentro(ctx) la imagen, marco(ctx) lo que va encima; todo en las coordenadas de u = 0. */
export function entrar(ctx, [x, y, w, h], u, fuera, dentro, marco, r = 0) {
  const X = lerp(x, 0, u), Y = lerp(y, 0, u), k = Math.exp(lerp(Math.log(w), Math.log(1080), u)) / w, X2 = 540 - (540 - (x + w / 2)) * (1 - u) - (w * k) / 2, Y2 = 960 - (960 - (y + h / 2)) * (1 - u) - (h * k) / 2;
  const poner = () => { ctx.translate(X2, Y2); ctx.scale(k, k); ctx.translate(-x, -y); };
  if (u < 0.999) { ctx.save(); poner(); fuera(ctx); ctx.restore(); }
  ctx.save(); if (u < 0.999) { poner(); hq.roundRectPath(ctx, x, y, w, h, r * (1 - u) + 0.01); ctx.clip(); ctx.translate(x, y); ctx.scale(w / 1080, h / 1920); } dentro(ctx); ctx.restore();
  if (u < 0.999) { ctx.save(); poner(); marco?.(ctx); ctx.restore(); }
}
export { proj, lit, TAU, INK, clamp, ease, lerp };
