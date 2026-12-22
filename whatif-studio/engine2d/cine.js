// Nivel «cine» para ganchos y escenas estrella: mar, playa, cielo y pared de agua calculados píxel por píxel (WebGL), con una
// cámara en perspectiva real, y ayudas para poner encima los dibujos 2D (personaje, palmeras, lanchas) con luz y profundidad.
// Mundo en metros: X derecha, Y arriba, Z hacia el fondo. Pantalla lógica 1080×1920.
import * as hq from './hq.js';
import * as kit from './kit.js';
import { TAU, INK, clamp, ease, lerp } from './props.js';

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `
precision highp float;
uniform vec2 uRes; uniform float uT, uF, uHor, uEdge, uZw, uH, uDark, uRoll; uniform vec3 uCam; uniform vec2 uSun;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
const mat2 M=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=M*p*2.03+7.1; a*=.5; } return s; }
float fb3(vec2 p){ float a=.55,s=0.; for(int i=0;i<3;i++){ s+=a*ns(p); p=M*p*2.1+3.7; a*=.5; } return s; }
float lace(vec2 p){ float a=1.-abs(2.*fb3(p)-1.), b=1.-abs(2.*fb3(p*1.7+11.)-1.); return a*b; }

vec3 sky(vec3 rd){
  float e=clamp(rd.y,0.,1.4);
  vec3 c=mix(vec3(1.,.86,.62),vec3(.50,.83,.93),smoothstep(0.,.16,e));
  c=mix(c,vec3(.13,.47,.80),smoothstep(.12,.75,e));
  vec3 d=mix(vec3(.80,.70,.52),vec3(.32,.47,.55),smoothstep(0.,.2,e)); d=mix(d,vec3(.09,.19,.29),smoothstep(.1,.7,e));
  c=mix(c,d,uDark);
  vec2 sp=vec2(rd.x-uSun.x,rd.y-uSun.y); float sd=length(sp);
  c+=vec3(1.,.72,.36)*(.55*exp(-sd*5.)+.22*exp(-sd*1.7))*(1.-.55*uDark);
  // Cúmulos: densidad y luz hacia el Sol.
  vec2 q=vec2(rd.x*2.3+uT*.012,e*4.6-.2); q.x+=uCam.x*.004;
  float cov=mix(.50,.40,uDark)+.10*smoothstep(.35,.9,e);
  float n=fbm(q*1.5+2.), dn=smoothstep(cov,cov+.13,n);
  vec2 l=normalize(vec2(uSun.x-rd.x,uSun.y-rd.y+.15));
  float n2=fbm(q*1.5+2.+l*.16), lit=clamp((n-n2)*4.2+.55,0.,1.);
  vec3 cl=mix(mix(vec3(.50,.60,.74),vec3(.20,.27,.35),uDark),mix(vec3(1.,.97,.90),vec3(.66,.68,.68),uDark),lit);
  cl+=vec3(1.,.6,.25)*.35*exp(-sd*3.)*(1.-.5*uDark);
  c=mix(c,cl,dn*.93*smoothstep(.0,.05,e));
  c=mix(c,vec3(1.,.98,.9),smoothstep(.062,.052,sd)*(1.-uDark*.8)*(1.-dn*.6));
  return c;
}

float bend(float x){ return 5.*sin(x*.021+1.)-4.2+1.6*sin(x*.057+uT*.3); }
float surf(vec3 p){ float v=clamp(p.y/uH,0.,1.15); float k=uH*(.55*pow(1.-min(v,1.),2.6)+.26*pow(v,4.)); return uZw+bend(p.x)*min(1.,uH*.05)-k*(.92+.16*ns(vec2(p.x*.09,uT*.5))); }

// Pared de agua: devuelve alfa (a) y color.
vec4 wall(vec3 ro,vec3 rd,out float dist){
  dist=1e5; if(uH<.05) return vec4(0.);
  float s=uZw-ro.z; vec3 p;
  for(int i=0;i<7;i++){ p=ro+rd*max(s,.4); s=mix(s,surf(p)-ro.z,.75); }
  if(s<.3) s=.3;
  p=ro+rd*s; dist=s; float v=p.y/uH;
  vec2 w=vec2(p.x+uCam.x*0.,p.y)/uH*7.;                      // coordenadas en «tamaños de ola»
  float crest=.90+.13*(fbm(vec2(w.x*.55,uT*.7))-.5)*2.+.05*(ns(vec2(w.x*3.,uT*2.6))-.5);
  float a=smoothstep(crest+.012+.0012*s/uH,crest-.012,v);
  if(a<=0.||v<-.02) return vec4(0.);
  // Agua: base oscura, centro turquesa, cresta translúcida con el Sol detrás.
  float side=exp(-abs(rd.x-uSun.x)*1.4);
  vec3 c=mix(vec3(.006,.075,.120),vec3(.010,.24,.31),smoothstep(0.,.5,v));
  c=mix(c,vec3(.06,.62,.62),smoothstep(.35,.80,v)*(.55+.45*side));
  c=mix(c,vec3(.55,.97,.80),smoothstep(.62,.93,v)*(.25+.65*side));
  // Estrías: el agua sube por la cara y se curva.
  float fl=fbm(vec2(w.x*1.25+.45*w.y+.6*sin(w.y*.7+w.x*.5),w.y*.72-uT*1.05)), f2=fbm(vec2(w.x*3.4+fl*3.2+.5*w.y,w.y*1.25-uT*1.7));
  float fine=ns(vec2(w.x*15.+f2*7.,w.y*3.2-uT*3.2));
  c*=.62+.78*fl; c+=vec3(.20,.55,.52)*pow(f2,3.)*1.25*(.3+v); c+=vec3(.35,.6,.58)*smoothstep(.72,1.,fine)*.16;
  c+=vec3(1.,.80,.5)*pow(clamp(f2*1.25-.1,0.,1.),9.)*side*1.6;    // destellos
  // Espuma: encaje, cortinas que caen del labio, labio y hervor de la base.
  float lc=lace(vec2(w.x*1.5,w.y*.75-uT*.95)); float fo=smoothstep(.60,.86,lc)*(.28+.4*smoothstep(.3,.8,v));
  float cur=fbm(vec2(w.x*2.1+fl*1.2,w.y*.75+uT*1.35)); fo=max(fo,smoothstep(.44+.34*(1.-smoothstep(.55,.95,v)),.74,cur)*smoothstep(.55,.9,v)*.95);
  float lip=smoothstep(crest-.17-.10*fbm(vec2(w.x*1.4,uT*.9)),crest-.045,v); fo=max(fo,lip);
  float bz=.17+.20*fbm(vec2(w.x*.9,uT*1.1)); fo=max(fo,smoothstep(bz,bz-.11,v));
  float lump=fbm(vec2(w.x*2.6,w.y*2.6+uT*(v>.5?1.7:-1.3))), lum2=fbm(vec2(w.x*2.6-.25,w.y*2.6+.35+uT*(v>.5?1.7:-1.3)));
  float sh=clamp(.62+(lump-lum2)*3.4,0.,1.);
  vec3 fc=mix(vec3(.36,.60,.68),vec3(1.,.985,.95),sh); fc=mix(fc,fc*vec3(.62,.74,.80),(1.-smoothstep(0.,.35,v))*.6); fc+=vec3(1.,.7,.35)*.18*side*smoothstep(.6,1.,v);
  c=mix(c,fc,clamp(fo,0.,1.));
  c*=1.-.22*uDark*(1.-v);
  // Bruma con la distancia.
  float hz=1.-exp(-max(0.,s-25.)*.0042); c=mix(c,mix(vec3(.62,.78,.80),vec3(.42,.52,.54),uDark),hz*.72);
  return vec4(c,a);
}

vec3 far(vec3 ro,vec3 rd){ vec3 c=sky(rd); float d; vec4 w=wall(ro,rd,d); return mix(c,w.rgb,w.a); }

void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes*vec2(1080.,1920.);
  vec2 q=px-vec2(540.,uHor); float cr=cos(uRoll), sr=sin(uRoll); q=mat2(cr,-sr,sr,cr)*q;
  vec3 rd=vec3(q.x/uF,-q.y/uF,1.), ro=uCam; float dw; vec4 w=wall(ro,rd,dw); vec3 c;
  if(rd.y>=-.0004){ c=sky(rd); c=mix(c,w.rgb,w.a); }
  else {
    float s=ro.y/(-rd.y); vec2 g=vec2(ro.x+rd.x*s,ro.z+s);
    if(w.a>.5&&dw<s) c=w.rgb;
    else {
      float ze=uEdge+2.2*(fb3(vec2(g.x*.11,uT*.35))-.5)*2.+.5*sin(g.x*.8+uT*2.), d=g.y-ze, aa=1./(1.+s*.05);
      vec3 rr=normalize(vec3(rd.x,-rd.y,1.)); float fr=pow(1.-clamp(-normalize(rd).y,0.,1.),4.);
      vec3 hazeC=mix(vec3(.93,.86,.70),vec3(.50,.56,.54),uDark);
      if(d>0.){ // mar
        float n=fbm(vec2(g.x*.35,g.y*.8+uT*1.3)), n2=fbm(vec2(g.x*1.3+4.,g.y*2.6+uT*2.6));
        vec3 r2=vec3(rd.x+(n-.5)*.22,-rd.y+abs(n2-.5)*.30*aa+.02,1.);
        vec3 body=mix(vec3(.20,.74,.68),vec3(.02,.33,.46),smoothstep(0.,32.,d)); body*=.72+.56*n;
        c=mix(body,far(ro,r2),.16+.58*fr);
        c+=vec3(1.,.82,.5)*pow(n2,7.)*9.*exp(-abs(rd.x-uSun.x)*4.)*(1.-.6*uDark);
        float lc=lace(vec2(g.x*.55,g.y*.9-uT*.9));
        float fo=smoothstep(1.7,0.,d)+smoothstep(.62-.30*exp(-d*.12),.88,lc)*exp(-d*.055);
        float r=mod(d+1.5*fb3(vec2(g.x*.2,uT*.2+g.y*.05))*2.,11.); fo+=smoothstep(1.3,0.,abs(r-5.))*.55*exp(-d*.018)*smoothstep(2.,8.,d);
        vec3 fc=mix(vec3(.60,.76,.80),vec3(1.,.985,.95),smoothstep(.3,.65,fbm(g*vec2(1.6,2.6))));
        c=mix(c,fc,clamp(fo,0.,1.)*.95);
      } else { // arena recién descubierta
        float dd=-d, warp=fb3(g*.35)*2.6;
        float rip=sin(g.y*7.5+warp*3.2+g.x*.7), rp=rip*aa; float big=fbm(g*.33+3.);
        vec3 sand=mix(vec3(.60,.44,.29),vec3(.90,.73,.50),smoothstep(.25,.75,big)); sand*=.93+.10*rp; sand*=.93+.14*ns(g*38.)*aa;
        float speck=smoothstep(.90,.97,ns(g*13.))*aa; sand=mix(sand,vec3(.36,.27,.20),speck*.6);
        float film=smoothstep(26.,0.,dd)*.85, pud=smoothstep(.50,.57,fbm(vec2(g.x*.42,g.y*.62)+9.)-.04*rip*aa);
        float wet=clamp(film+pud*.95,0.,1.);
        sand*=mix(1.,.62,clamp(wet+.35,0.,1.));
        vec3 r2=vec3(rd.x+rp*.012*(1.-pud)+.01*sin(uT*3.+g.x*5.)*pud,-rd.y+.012*rp*(1.-pud)+.004,1.);
        vec3 rf=far(ro,r2);
        c=mix(sand,rf,wet*(.30+.62*fr)+.10*fr);
        c+=vec3(1.,.8,.45)*smoothstep(.55,1.,rip)*exp(-abs(rd.x-uSun.x)*3.2)*(.10+.30*wet)*aa*(1.-.7*uDark);
        c=mix(c,vec3(.98,.97,.93),smoothstep(.53,.50,abs(fbm(vec2(g.x*.42,g.y*.62)+9.)-.52)*18.+.42)*pud*0.);
        float res=lace(vec2(g.x*.9,g.y*1.5)); c=mix(c,vec3(1.,.99,.96),smoothstep(.70,.90,res)*smoothstep(13.,0.,dd)*.85); // restos de espuma
        c*=1.-.30*uDark;
      }
      c=mix(c,hazeC,(1.-exp(-s*.0035))*.75);
      c=mix(c,w.rgb,(dw<s)?w.a:0.);
      // Bruma pegada al pie de la pared.
      if(uH>.05){ float m=exp(-abs(s-(uZw-ro.z-uH*.55))/(uH*.35+.5))*smoothstep(3.,14.,uH); c=mix(c,vec3(.86,.93,.94)*(1.-.18*uDark),m*.62*(.5+.7*fb3(vec2(g.x*.35,uT*1.4)))); }
    }
  }
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.96)),1.);
}`;

let gl, glc, U;
function init(w, h) {
  glc = document.createElement('canvas'); glc.width = w; glc.height = h;
  gl = glc.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: false });
  const mk = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  U = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) });
  gl.viewport(0, 0, w, h);
}

/** Cámara: { x, y, z } en metros, f (distancia focal en px), hor (y del horizonte en pantalla), roll. */
export function proj(cam, X, Y, Z) { const d = Z - cam.z, k = cam.f / d; return { x: 540 + (X - cam.x) * k, y: cam.hor - (Y - cam.y) * k, k, d }; }

/** Dibuja playa + mar + cielo + pared de agua. edge: Z de la orilla; wall: { z, h }; sun: dirección [x, y] (tangentes); dark 0..1. */
export function seaWorld(ctx, W, H, t, { cam, edge = 20, wall = { z: 400, h: 0 }, sun = [0.28, 0.22], dark = 0, res = 1 } = {}) {
  if (!gl) init(Math.round(W * res), Math.round(H * res));
  gl.uniform2f(U.uRes, glc.width, glc.height); gl.uniform1f(U.uT, t); gl.uniform1f(U.uF, cam.f); gl.uniform1f(U.uHor, cam.hor); gl.uniform1f(U.uRoll, cam.roll ?? 0);
  gl.uniform3f(U.uCam, cam.x, cam.y, cam.z); gl.uniform1f(U.uEdge, edge); gl.uniform1f(U.uZw, wall.z); gl.uniform1f(U.uH, wall.h); gl.uniform2f(U.uSun, sun[0], sun[1]); gl.uniform1f(U.uDark, dark);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(glc, 0, 0, W, H); ctx.restore();
}

// ---------- Integrar dibujos 2D ----------
/** Curva de la pared a lo largo de X (igual que en el shader; T = tiempo que recibió seaWorld). */
export const wallBend = (x, T, h) => (5 * Math.sin(x * 0.021 + 1) - 4.2 + 1.6 * Math.sin(x * 0.057 + T * 0.3)) * Math.min(1, h * 0.05);
const pool = [];
const buf = (i, w, h) => { const c = (pool[i] ??= document.createElement('canvas')); if (c.width < w) c.width = w; if (c.height < h) c.height = h; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); return g; };

/** Dibuja algo en una capa aparte y le pone luz: contraluz cálido en el borde del lado del Sol, sombra fría del otro lado y bruma por
 *  distancia. (x, y, w, h) = caja en pantalla; draw(g) dibuja en coordenadas de pantalla. */
export function lit(ctx, x, y, w, h, draw, { rim = 5, rimA = 0.8, side = 1, haze = 0, hazeC = '#cfd8d3', shade = 0.3, warm = '255,214,150', cool = '10,40,70' } = {}) {
  const x0 = Math.max(-80, x), y0 = Math.max(-80, y), x1 = Math.min(1160, x + w), y1 = Math.min(2000, y + h); if (x1 <= x0 || y1 <= y0) return;
  const S = 1.3333, pw = Math.ceil((x1 - x0) * S), ph = Math.ceil((y1 - y0) * S), g = buf(0, pw, ph);
  g.save(); g.setTransform(S, 0, 0, S, -x0 * S, -y0 * S); draw(g); g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (rim > 0) {
    const r = buf(1, pw, ph); r.drawImage(g.canvas, 0, 0); r.globalCompositeOperation = 'destination-out'; r.drawImage(g.canvas, -side * rim * S, rim * 0.75 * S);
    r.globalCompositeOperation = 'source-in'; r.fillStyle = `rgb(${warm})`; r.fillRect(0, 0, pw, ph);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = rimA; g.drawImage(r.canvas, 0, 0); g.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'source-atop';
  const gr = g.createLinearGradient(side > 0 ? pw : 0, 0, side > 0 ? 0 : pw, ph * 0.5); gr.addColorStop(0, `rgba(${warm},${shade * 0.55})`); gr.addColorStop(0.45, `rgba(${cool},0)`); gr.addColorStop(1, `rgba(${cool},${shade})`);
  g.fillStyle = gr; g.fillRect(0, 0, pw, ph);
  if (haze > 0) { g.globalAlpha = haze; g.fillStyle = hazeC; g.fillRect(0, 0, pw, ph); g.globalAlpha = 1; }
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(g.canvas, 0, 0, pw, ph, x0, y0, pw / S, ph / S);
}

const puffs = [];
/** Bocanada de espuma con volumen (precalculada, 5 variantes). */
export function puff(ctx, i, x, y, r, rot = 0, a = 1) {
  if (!puffs.length) for (let v = 0; v < 5; v++) {
    const n = 288, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), D = im.data;
    const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + v * 57.3) * 43758.5453; return s - Math.floor(s); };
    const ns = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); return lerp(lerp(h(i, j), h(i + 1, j), fx), lerp(h(i, j + 1), h(i + 1, j + 1), fx), fy); };
    const fb = (x, y) => { let a = 0.5, s = 0; for (let k = 0; k < 5; k++) { s += a * ns(x, y); x = x * 2.03 + 5.2; y = y * 2.03 + 1.7; a *= 0.5; } return s; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x / n - 0.5) * 2, w = (y / n - 0.5) * 2, q = Math.hypot(u, w), f = fb(u * 3 + 9, w * 3 + 9), den = f * 1.25 + 0.42 - q * 1.12, al = clamp(den * 4.2);
      const lit = clamp(0.62 + (f - fb(u * 3 + 9.16, w * 3 + 8.76)) * 3.2 - w * 0.22), i = (y * n + x) * 4;
      D[i] = lerp(128, 255, lit); D[i + 1] = lerp(168, 252, lit); D[i + 2] = lerp(184, 245, lit); D[i + 3] = 255 * al * al * (3 - 2 * al) * clamp((1 - q) * 6);
      if (al < 0.5 && h(x * 3.1, y * 1.7) > 0.9935 && q < 0.95) { D[i] = D[i + 1] = D[i + 2] = 255; D[i + 3] = 230 * (1 - q * 0.6); }
    }
    g.putImageData(im, 0, 0); puffs.push(c);
  }
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha *= Math.min(1, a); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(puffs[((i % 5) + 5) % 5], -r, -r, r * 2, r * 2); ctx.restore();
}

/** Palmera. (x, y) = pie; s = altura en px; wind −1..1 dobla tronco y hojas. */
export function palm(ctx, x, y, s, t, { wind = 0, seed = 1, dir = 1 } = {}) {
  const R = kit.rng(seed), sway = Math.sin(t * 2.1 + seed) * 0.02 + wind * (0.30 + 0.03 * Math.sin(t * 13 + seed));
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  const b = dir * 0.12 + sway, N = 11, P = []; for (let i = 0; i <= N; i++) { const u = i / N; P.push([s * (b * u * u * 1.5 + dir * 0.05 * Math.sin(u * 3)), -s * u * (1 - 0.18 * Math.abs(b) * u), s * (0.040 - 0.018 * u)]); }
  ctx.beginPath(); P.forEach(([a, c, w], i) => (i ? ctx.lineTo(a - w, c) : ctx.moveTo(a - w * 1.5, c))); [...P].reverse().forEach(([a, c, w]) => ctx.lineTo(a + w, c)); ctx.closePath();
  const g = ctx.createLinearGradient(-s * 0.05, 0, s * 0.1, 0); g.addColorStop(0, '#5b3a22'); g.addColorStop(1, '#a9794a'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(2, s * 0.007); ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = Math.max(1.5, s * 0.005); ctx.strokeStyle = 'rgba(50,28,14,0.6)'; for (const [a, c, w] of P.slice(1, -1)) { ctx.beginPath(); ctx.moveTo(a - w, c); ctx.quadraticCurveTo(a, c + w * 0.7, a + w, c); ctx.stroke(); }
  const [tx, ty] = P[N], leaves = []; for (let i = 0; i < 11; i++) leaves.push([-Math.PI * (0.02 + 0.96 * (i / 10)) + (R() - 0.5) * 0.2, 0.36 + R() * 0.12, i % 2]);
  leaves.sort((p, q) => p[2] - q[2]);
  for (const [a0, len, front] of leaves) {
    const a = a0 + (wind ? wind * 0.75 * (Math.cos(a0) * wind < 0 ? 1.5 : 0.35) * -Math.sign(Math.sin(a0) || 1) : 0) + 0.05 * Math.sin(t * (3 + Math.abs(wind) * 14) + a0 * 5), L = len * s;
    const ex = tx + Math.cos(a) * L + wind * L * 0.35, ey = ty + Math.sin(a) * L * 0.65 + L * (0.42 - 0.15 * Math.abs(wind)), mx = tx + Math.cos(a) * L * 0.55, my = ty + Math.sin(a) * L * 0.95 - L * 0.08;
    const up = [], dn = [], M = 11; for (let k = 0; k <= M; k++) { const u = k / M, v = 1 - u, bx = v * v * tx + 2 * v * u * mx + u * u * ex, by = v * v * ty + 2 * v * u * my + u * u * ey, dx = 2 * v * (mx - tx) + 2 * u * (ex - mx), dy = 2 * v * (my - ty) + 2 * u * (ey - my), n = Math.hypot(dx, dy) || 1, w = L * 0.15 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * (k % 2 ? 1 : 0.55); up.push([bx + (dy / n) * w * 0.7, by - (dx / n) * w * 0.7]); dn.push([bx - (dy / n) * w, by + (dx / n) * w + w * 0.5]); }
    ctx.beginPath(); ctx.moveTo(tx, ty); up.forEach((p) => ctx.lineTo(p[0], p[1])); dn.reverse().forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = front ? '#3f9b46' : '#23693a'; ctx.fill(); ctx.lineWidth = Math.max(2, s * 0.006); ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.lineWidth = Math.max(1.5, s * 0.005); ctx.strokeStyle = front ? '#a7d672' : '#3f8f4c'; ctx.stroke();
  }
  ctx.fillStyle = '#6b4423'; ctx.lineWidth = Math.max(2, s * 0.005); ctx.strokeStyle = INK; for (const [dx, dy] of [[-0.025, 0.02], [0.022, 0.024], [0, 0.036]]) { ctx.beginPath(); ctx.arc(tx + dx * s, ty + dy * s, s * 0.02, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

/** Cabaña de playa con techo de palma. (x, y) = centro de la base; w = ancho en px. */
export function hutBeach(ctx, x, y, w, { wall = '#f4c06a', door = '#1d6f8a' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, w * 0.012);
  const h = w * 0.52; ctx.fillStyle = '#6b4a2c'; for (const p of [-0.42, -0.14, 0.14, 0.42]) { ctx.fillRect(p * w - w * 0.02, -w * 0.12, w * 0.04, w * 0.12); ctx.strokeRect(p * w - w * 0.02, -w * 0.12, w * 0.04, w * 0.12); }
  ctx.fillStyle = hq.vgrad(ctx, 0, -h - w * 0.1, -w * 0.1, [[0, wall], [1, hq.shade(wall, -0.22)]]); ctx.beginPath(); ctx.rect(-w * 0.46, -h - w * 0.1, w * 0.92, h); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,35,15,0.28)'; for (let i = 1; i < 7; i++) { const yy = -w * 0.1 - (h * i) / 7; ctx.beginPath(); ctx.moveTo(-w * 0.46, yy); ctx.lineTo(w * 0.46, yy); ctx.stroke(); } ctx.strokeStyle = INK;
  ctx.fillStyle = door; ctx.beginPath(); ctx.rect(-w * 0.1, -w * 0.46, w * 0.2, w * 0.36); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fde68a'; for (const p of [-0.33, 0.2]) { ctx.beginPath(); ctx.rect(p * w, -w * 0.44, w * 0.14, w * 0.15); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#8a6136'; ctx.beginPath(); ctx.rect(-w * 0.5, -w * 0.12, w, w * 0.035); ctx.fill(); ctx.stroke();
  const ry = -h - w * 0.06; ctx.beginPath(); ctx.moveTo(-w * 0.62, ry + w * 0.04); ctx.lineTo(-w * 0.2, ry - w * 0.36); ctx.lineTo(w * 0.2, ry - w * 0.36); ctx.lineTo(w * 0.62, ry + w * 0.04); for (let i = 24; i >= 0; i--) ctx.lineTo(-w * 0.62 + (1.24 * w * i) / 24, ry + (i % 2 ? w * 0.075 : w * 0.035)); ctx.closePath();
  ctx.fillStyle = hq.vgrad(ctx, 0, ry - w * 0.36, ry + w * 0.06, [[0, '#d2a35a'], [1, '#8a5e2c']]); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,40,12,0.4)'; for (let i = 0; i < 15; i++) { const u = i / 14 - 0.5; ctx.beginPath(); ctx.moveTo(u * w * 0.4, ry - w * 0.34); ctx.lineTo(u * w * 1.2, ry + w * 0.03); ctx.stroke(); }
  ctx.restore();
}

/** Pez con aletas, panza clara y escamas. s = largo del cuerpo en px. */
export function pez(ctx, x, y, s, t, { color = '#f97316', stripe = '#fff7ed', dir = 1, rot = 0, seed = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(dir, 1); ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, s * 0.035); ctx.strokeStyle = INK;
  const w = Math.sin(t * 24 + seed) * 0.16, dark = hq.shade(color, -0.28);
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-s * 0.36, 0); ctx.quadraticCurveTo(-s * 0.5, -s * 0.06, -s * 0.72, -s * (0.24 - w)); ctx.quadraticCurveTo(-s * 0.6, s * w * 0.5, -s * 0.7, s * (0.24 + w)); ctx.quadraticCurveTo(-s * 0.5, s * 0.08, -s * 0.36, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.17); ctx.quadraticCurveTo(-s * 0.08, -s * 0.36, s * 0.2, -s * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
  const body = () => { ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.01); ctx.quadraticCurveTo(s * 0.28, -s * 0.25, -s * 0.05, -s * 0.21); ctx.quadraticCurveTo(-s * 0.3, -s * 0.15, -s * 0.42, 0); ctx.quadraticCurveTo(-s * 0.3, s * 0.17, -s * 0.03, s * 0.21); ctx.quadraticCurveTo(s * 0.3, s * 0.23, s * 0.5, s * 0.01); ctx.closePath(); };
  body(); ctx.fillStyle = hq.vgrad(ctx, 0, -s * 0.22, s * 0.22, [[0, dark], [0.4, color], [1, '#fff1d6']]); ctx.fill(); ctx.save(); body(); ctx.clip();
  ctx.strokeStyle = stripe; ctx.lineWidth = s * 0.07; for (const a of [-0.2, 0.06]) { ctx.beginPath(); ctx.moveTo(s * a, -s * 0.3); ctx.quadraticCurveTo(s * (a + 0.07), 0, s * a, s * 0.3); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(s * 0.05, -s * 0.13, s * 0.24, s * 0.025, 0.08, 0, TAU); ctx.fill(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.035); body(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.08, s * 0.05); ctx.quadraticCurveTo(-s * 0.04, s * (0.2 + w), -s * 0.14, s * (0.14 + w)); ctx.quadraticCurveTo(-s * 0.06, s * 0.04, s * 0.08, s * 0.05); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.27, -s * 0.045, s * 0.07, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 0.285, -s * 0.045, s * 0.033, 0, TAU); ctx.fillStyle = INK; ctx.fill();
  const o = 0.018 + 0.03 * Math.abs(Math.sin(t * 9 + seed)); ctx.beginPath(); ctx.ellipse(s * 0.455, s * 0.035, s * 0.028, s * o, 0, 0, TAU); ctx.fillStyle = '#5b1212'; ctx.fill(); ctx.lineWidth = Math.max(1.5, s * 0.02); ctx.stroke();
  ctx.restore();
}

/** Estrella de mar acostada en la arena. r en px. */
export function starfish(ctx, x, y, r, rot = 0, color = '#f97352') {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5); ctx.rotate(rot); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, q = i % 2 ? r * 0.4 : r; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = r * 0.34; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = r * 0.2; ctx.strokeStyle = color; ctx.stroke(); ctx.fillStyle = color; ctx.fill();
  ctx.fillStyle = 'rgba(255,240,220,0.75)'; for (let i = 0; i < 5; i++) for (const q of [0.3, 0.55, 0.8]) { const a = (i / 5) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * r * q, Math.sin(a) * r * q, r * 0.055, 0, TAU); ctx.fill(); } ctx.restore();
}

/** Sombrilla de playa. (x, y) = punta en la arena; s = altura. */
export function umbrella(ctx, x, y, s, { rot = 0.12, colors = ['#ef4444', '#fff7ed'] } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, s * 0.03); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.95); ctx.stroke(); ctx.strokeStyle = '#e7e5e4'; ctx.lineWidth *= 0.45; ctx.stroke();
  const n = 6, top = -s, r = s * 0.52; ctx.lineWidth = Math.max(2, s * 0.012); ctx.strokeStyle = INK;
  for (let i = 0; i < n; i++) { const a = -1 + (2 * i) / n, b = -1 + (2 * (i + 1)) / n, xa = Math.sin(a * 1.571) * r, xb = Math.sin(b * 1.571) * r; ctx.beginPath(); ctx.moveTo(0, top); ctx.quadraticCurveTo(xa * 0.95, top + s * 0.06, xa, top + s * 0.34); ctx.quadraticCurveTo((xa + xb) / 2, top + s * 0.28, xb, top + s * 0.34); ctx.quadraticCurveTo(xb * 0.95, top + s * 0.06, 0, top); ctx.closePath(); ctx.fillStyle = colors[i % 2]; ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
export { TAU, INK, clamp, ease, lerp };
