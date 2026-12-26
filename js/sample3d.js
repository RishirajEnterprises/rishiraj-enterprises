/* The window and door sample viewer.
   Shapes come from data/profiles.js. Light is traced through the real
   cross-section in the shader, so grooves, chamfers and mouldings shade the way
   cut stone does. While you hold still the picture keeps refining. */
(() => {
  'use strict';
  const { $, clamp, lerp, reduced } = RE, SLAB = 900; /* one slab picture covers 900 mm */

  /* ---- loaders ----------------------------------------------------------- */
  RE.need3D = () => RE._three ||= new Promise((ok, no) => { if (window.THREE) return ok(THREE); const s = document.createElement('script'); s.src = 'js/vendor/three.min.js'; s.onload = () => ok(window.THREE); s.onerror = no; document.head.append(s); });
  const picture = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });

  /* light is stored as log2(1 + 20c) / 10.4 so that a small webp keeps the full range */
  async function readLight(u) {
    const im = await picture(u), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data, lut = new Float32Array(256); for (let i = 0; i < 256; i++) lut[i] = (2 ** (i / 255 * 10.4) - 1) / 20;
    const w = c.width, h = c.height, o = new Float32Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = ((h - 1 - y) * w + x) * 4, b = (y * w + x) * 4; o[b] = lut[d[a]]; o[b + 1] = lut[d[a + 1]]; o[b + 2] = lut[d[a + 2]]; o[b + 3] = 1; } return { w, h, o };
  }
  function lightTexture(L) {
    const T = THREE, half = f => { const a = new Uint16Array(f.length); for (let i = 0; i < f.length; i++) a[i] = T.DataUtils.toHalfFloat(Math.min(f[i], 60000)); return a; }, mips = []; let { w, h, o } = L; const lv = [L];
    for (; ;) { mips.push({ data: half(o), width: w, height: h }); if (w === 1 && h === 1) break; const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), q = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 4; c++) { const x1 = Math.min(w - 1, x * 2 + 1), y1 = Math.min(h - 1, y * 2 + 1); q[(y * W + x) * 4 + c] = (o[(y * 2 * w + x * 2) * 4 + c] + o[(y * 2 * w + x1) * 4 + c] + o[(y1 * w + x * 2) * 4 + c] + o[(y1 * w + x1) * 4 + c]) / 4; } w = W; h = H; o = q; lv.push({ w, h, o }); }
    const t = new T.DataTexture(mips[0].data, L.w, L.h, T.RGBAFormat, T.HalfFloatType); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; t.lv = lv; return t;
  }
  /* smooth fill light from each half of the picture: room (z > 0) and outdoors */
  function harmonics(L, room) {
    const out = Array.from({ length: 9 }, () => [0, 0, 0]), { w, h, o } = L; for (let y = 0; y < h; y++) { const la = ((y + .5) / h - .5) * Math.PI, dw = Math.cos(la) * Math.PI / h * 2 * Math.PI / w; for (let x = 0; x < w; x++) { const lo = ((x + .5) / w - .5) * 2 * Math.PI, X = Math.sin(lo) * Math.cos(la), Y = Math.sin(la), Z = Math.cos(lo) * Math.cos(la); if ((Z > 0) !== room) continue; const b = [.282095, .488603 * Y, .488603 * Z, .488603 * X, 1.092548 * X * Y, 1.092548 * Y * Z, .315392 * (3 * Z * Z - 1), 1.092548 * X * Z, .546274 * (X * X - Y * Y)]; for (let i = 0; i < 9; i++) for (let c = 0; c < 3; c++) out[i][c] += o[(y * w + x) * 4 + c] * b[i] * dw; } }
    const k = [1, 2 / 3, 2 / 3, 2 / 3, .25, .25, .25, .25, .25], y = [.282095, .488603, .488603, .488603, 1.092548, 1.092548, .315392, 1.092548, .546274]; return out.map((v, i) => new THREE.Vector3(...v.map(q => q * k[i] * y[i])));
  }

  /* ---- shaders ----------------------------------------------------------- */
  const VERT = `in float part; in float cut; out vec3 vP; out vec3 vN; flat out float vPart; out float vCut; out vec2 vUv; uniform vec2 uJit;
void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; vN=mat3(modelMatrix)*normal; vPart=part; vCut=cut; vUv=uv; vec4 q=projectionMatrix*viewMatrix*vec4(vP,1.); q.xy+=uJit*q.w; gl_Position=q; }`;
  const FRAG = `precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP; in vec3 vN; flat in float vPart; in float vCut; in vec2 vUv; layout(location=0) out vec4 oC;
uniform int uMat, uMode, uJoin, uSteps; uniform bool uFine, uGrain, uPrinted, uRaw;
uniform sampler2D tSdf, tEnv, tSlab, tAlt;
uniform vec4 uDom; uniform vec3 uOpen; /* half width, half height, cut length */
uniform vec4 uWall; /* xw, zw, D, thickness t */
uniform float uRough, uBump, uTop, uP0; uniform vec2 uRnd; uniform vec3 uCam, uAvg, uBody, uFrame, uRoomG, uOutG, uWallC, uFloorC;
uniform vec3 uShR[9], uShO[9];
const float PI=3.14159265;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return .5*vn(p)+.27*vn(p*2.13+7.)+.14*vn(p*4.31+3.)+.09*vn(p*8.7); }
vec3 env(vec3 d,float l){ vec2 u=vec2(.5+atan(d.x,d.z)/(2.*PI),.5+asin(clamp(d.y,-1.,1.))/PI); return textureLod(tEnv,u,l).rgb*(d.z>0.?uRoomG:uOutG); }
vec3 sh(vec3 n){ float b[9]=float[9](1.,n.y,n.z,n.x,n.x*n.y,n.y*n.z,3.*n.z*n.z-1.,n.x*n.z,n.x*n.x-n.y*n.y); vec3 a=vec3(0),c=vec3(0); for(int i=0;i<9;i++){ a+=uShR[i]*b[i]; c+=uShO[i]*b[i]; } return max(a,0.)*uRoomG+max(c,0.)*uOutG; }
/* distance outward from the finished opening */
vec2 ab(vec3 p){ return vec2(abs(p.x)-uOpen.x,(uMode==2?p.y:abs(p.y))-uOpen.y); }
float sdStone(vec2 q){ vec2 c=clamp(q,uDom.xy,uDom.xy+uDom.zw); float d=texture(tSdf,(c-uDom.xy)/uDom.zw).r; vec2 e=q-c; float k=dot(e,e); return k>0.?max(sqrt(max(d,0.)*max(d,0.)+k),max(q.x-uDom.x-uDom.z+22.,q.y-uTop)):d; }
float map(vec3 p,out int id){ vec2 a=ab(p); vec2 q=vec2(max(a.x,a.y),p.z); float s=sdStone(q); id=0;
  if(uMode==0) s=max(s,max(p.x+uOpen.x,p.y+uOpen.y)-uOpen.z);
  vec2 w=vec2(uWall.x-q.x,q.y-uWall.y); float d=length(max(w,0.))+min(max(w.x,w.y),0.); if(d<s){ s=d; id=1; }
  vec2 f=abs(q-vec2((uWall.x-48.)*.5,-uWall.z-30.))-vec2((uWall.x+48.)*.5,30.); d=length(max(f,0.))+min(max(f.x,f.y),0.); if(d<s){ s=d; id=2; }
  if(uMode==2){ d=p.z+uWall.z+8.; if(d<s){ s=d; id=3; } d=p.y+uOpen.y; if(d<s){ s=d; id=4; } }
  return s; }
vec3 avgOf(int id){ return id==0?uAvg:id==1?uWallC:id==2?uFrame:id==3?vec3(.16,.08,.045):uFloorC; }
float gap(){ return uMode==0?620.:900.; }
/* one light ray. returns light arriving along d */
vec3 ray(vec3 p,vec3 d,float lod){ float t=1.6,v=1.; int id=0,hid=0; float far=gap();
  for(int i=0;i<uSteps;i++){ vec3 q=p+d*t; if(q.z>uTop+4.&&d.z>0.) break; if(q.z<-uWall.z-64.) break; float h=map(q,id); if(uFine){ if(h<.25){ v=0.; hid=id; break; } } else { float c=clamp(.5+1.7*h/t,0.,1.); if(c<v){ v=c; hid=id; } if(v<.03) break; } t+=max(h*.96,.7); if(t>far) break; }
  vec3 o=v>0.?env(d,lod):vec3(0); return v<1.?mix(avgOf(hid)*sh(-d)*.6*smoothstep(-9.,46.,t),o,v):o; }
void onb(vec3 n,out vec3 a,out vec3 b){ float s=n.z>=0.?1.:-1.,k=-1./(s+n.z),m=n.x*n.y*k; a=vec3(1.+s*n.x*n.x*k,s*m,-s*n.x); b=vec3(m,s+n.y*n.y*k,-n.y); }
vec3 gather(vec3 p,vec3 n){ vec3 a,b,s=vec3(0),f0=vec3(0); onb(n,a,b); const int K=6; for(int i=0;i<K;i++){ float u=(float(i)+uRnd.x)/float(K),r=sqrt(u),f=2.399963*float(i)+6.2831853*uRnd.y; vec3 d=normalize((a*cos(f)+b*sin(f))*r+n*sqrt(max(0.,1.-u))); s+=ray(p,d,uFine?2.6:5.); if(!uFine) f0+=env(d,5.); }
  /* moving: smooth fill light, dimmed by how much of it the shape blocks */
  if(!uFine){ float o=dot(s,vec3(.333))/max(dot(f0,vec3(.333)),1e-3); return sh(n)*clamp(o,0.,1.35); } return s/float(K); }

/* ---- stone: which piece of the slab is this? ---- */
struct St{ vec3 c; float seam; vec2 sd; };
St stone(vec3 p,float part,float cut,float lod,vec3 dx,vec3 dy){
  vec2 a=ab(p); float t=uWall.w; bool pat=part>.5; bool vert=a.x>a.y; float seam=1e3; vec2 sdir=vec2(0);
  if(part>3.5){ vert=true; }
  else if(pat&&a.x>uP0-1.&&a.y>uP0-1.){ if(uJoin==1){ vert=a.x>uP0; seam=abs(a.x-uP0); sdir=vec2(sign(p.x),0); } else if(uJoin==2){ vert=!(a.y>uP0); seam=abs(a.y-uP0); sdir=vec2(0,sign(p.y)); } else { seam=abs(a.x-a.y)*.70711; sdir=normalize(vec2(sign(p.x),-sign(p.y))); } sdir*=(vert?1.:-1.); }
  float along=vert?p.y:p.x, off=vert?a.x:a.y, id=(vert?(p.x<0.?0.:1.):(p.y>0.?2.:3.))+part*4.;
  float dep=pat?p.z-t:off, acr=pat?off:p.z; vec2 k=uGrain?vec2(.93,.71):vec2(.52,.36);
  vec2 o=vec2(h1(vec2(id,3.1)),h1(vec2(id,7.7)))*${SLAB}.; vec2 uv=(vec2(acr,along)+dep*k+o)/${SLAB}.;
  if(id==1.||id==3.) uv.y=-uv.y;
  St s; if(lod>=0.) s.c=textureLod(tSlab,uv,lod).rgb; else { vec2 gx=vec2(pat?(vert?dx.x*sign(p.x):dx.y*sign(p.y)):dx.z,vert?dx.y:dx.x)+k*(pat?dx.z:0.),gy=vec2(pat?(vert?dy.x*sign(p.x):dy.y*sign(p.y)):dy.z,vert?dy.y:dy.x)+k*(pat?dy.z:0.); if(!pat){ gx+=k*(vert?dx.x:dx.y); gy+=k*(vert?dy.x:dy.y); } s.c=textureGrad(tSlab,uv,gx/${SLAB}.,gy/${SLAB}.).rgb;
    float px=max(length(gx),length(gy)); float f=smoothstep(.5,.06,px); if(f>0.){ float g=vn(uv*${SLAB}.*3.1)+.6*vn(uv*${SLAB}.*7.3)-.8; s.c*=1.+f*g*(uGrain?.10:.045); } }
  if(uPrinted) s.c=mix(s.c,uBody*(.96+.08*vn(p.xy*1.7+p.z)),smoothstep(.35,.65,cut));
  s.seam=seam; s.sd=sdir; return s; }
vec3 hitColour(vec3 p,int id){ if(id==0){ vec2 a=ab(p); return stone(p,max(a.x,a.y)>uWall.w?1.:0.,0.,1.5,vec3(0),vec3(0)).c; } return avgOf(id); }
vec3 mirror(vec3 p,vec3 d,float rough){ float t=1.4; int id=0; float far=gap()*1.6; bool hit=false; int n=uSteps+12; for(int i=0;i<n;i++){ vec3 q=p+d*t; if(q.z>uTop+4.&&d.z>0.) break; if(q.z<-uWall.z-64.) break; float h=map(q,id); if(h<.3){ hit=true; break; } t+=max(h*.97,.6); if(t>far) break; }
  if(!hit) return min(env(d,rough*7.),vec3(14.)); vec3 q=p+d*t; vec2 a=ab(q); vec3 ax=a.x>a.y?vec3(sign(q.x),0,0):vec3(0,sign(q.y),0); int j; float e=1.2,m=map(q,j); vec3 n3=normalize(ax*(map(q+ax*e,j)-m)+vec3(0,0,1)*(map(q+vec3(0,0,e),j)-m)+1e-5); if(id==4) n3=vec3(0,1,0); return hitColour(q,id)*sh(n3)*.85*smoothstep(-14.,50.,t); }
vec2 brdf(float r,float nv){ const vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04); vec4 q=r*c0+c1; float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y; return vec2(-1.04,1.04)*a+q.zw; }

void main(){
  if(uMat==4){ vec3 c=texture(tAlt,vUv).rgb; c=(exp2(c*10.4)-1.)/20.; oC=vec4(c*uOutG*.42,1.); return; }
  vec3 p=vP,n=normalize(vN),v=normalize(uCam-p); if(dot(n,v)<0.&&uMat!=0) n=-n; vec3 dx=dFdx(p),dy=dFdy(p); float px=max(length(dx),length(dy));
  vec3 alb=vec3(.5),f0=vec3(.04); float rough=.5,occ=1.; bool shiny=true;
  if(uMat==0){ St s=stone(p,vPart,vCut,-1.,dx,dy); alb=s.c; rough=uRough; bool end=abs(n.z)<.01&&uMode==0&&vPart<3.5&&vCut>1.5; if(end){ rough=.55; alb*=.96+.05*vn(p.xz*vec2(3.,.5)); }
    float w=max(px,.05),l=1.-smoothstep(.22,.22+w*1.3,s.seam); l*=min(1.,.6/w); alb=mix(alb,alb*.42+vec3(.03),l*.8); if(!end){ n=normalize(n+vec3(s.sd,0)*.22*smoothstep(1.1,.2,s.seam)*min(1.,.8/w)); }
    if(uBump>0.){ vec2 q=(abs(n.z)>.5?p.xy:vec2(p.x+p.y,p.z))*.22; float e=.12,h=fb(q),hx=fb(q+vec2(e,0)),hy=fb(q+vec2(0,e)); vec3 a,b; onb(n,a,b); n=normalize(n-(a*(hx-h)+b*(hy-h))*uBump*smoothstep(4.,.6,px)); } }
  else if(uMat==1){ vec2 q=abs(n.z)>.5?p.xy:vec2(p.x+p.y,p.z); if(uRaw){ float m=fb(q*.012),g=fb(q*.09+3.),s=vn(q*vec2(.05,.4)+m*3.); alb=uWallC*(.72+.42*m+.16*g)*(1.-.1*s); alb=mix(alb,alb*1.35,smoothstep(.66,.8,fb(q*.03+11.))*.5); float e=.6,h=fb(q*.35),hx=fb((q+vec2(e,0))*.35),hy=fb((q+vec2(0,e))*.35); vec3 a,b; onb(n,a,b); n=normalize(n-(a*(hx-h)+b*(hy-h))*1.5*smoothstep(3.,.5,px)); rough=.95; }
    else { alb=uWallC*(.975+.05*fb(q*.01)); float e=.5,h=fb(q*.28),hx=fb((q+vec2(e,0))*.28),hy=fb((q+vec2(0,e))*.28); vec3 a,b; onb(n,a,b); n=normalize(n-(a*(hx-h)+b*(hy-h))*.28*smoothstep(3.,.5,px)); rough=.8; } }
  else if(uMat==2){ alb=uFrame; rough=.33; }
  else if(uMat==3){ float nv=max(dot(n,v),0.); float F=.04+.96*pow(1.-nv,5.); vec3 r=reflect(-v,n); oC=vec4(min(env(r,.6),vec3(12.))*F*1.2,F*.9+.06); return; }
  else if(uMat==5){ alb=texture(tAlt,vUv).rgb; rough=.3; }
  else if(uMat==6){ vec2 g=abs(fract(p.xz/800.+vec2(.5,.12))-.5)*800.; float j=min(400.-g.x,400.-g.y); alb=texture(tAlt,p.xz/900.+floor(p.xz/800.+vec2(.5,.12))*vec2(.37,.61)).rgb*.92; alb=mix(alb*.55,alb,smoothstep(.6,.6+max(px,.3),j)); rough=.16; }
  else if(uMat==7){ alb=vec3(0); f0=vec3(.83,.62,.33); rough=.24; }
  else if(uMat==8){ float m=fb(p.xy*.2+p.z*.3); alb=vec3(.36,.355,.345)*(.65+.6*m); rough=1.; n=normalize(n+(vec3(vn(p.xy*.9+p.z),vn(p.yz*.9+p.x),vn(p.zx*.9))-.5)*.9); }
  float nv=clamp(dot(n,v),.001,1.); vec3 D=gather(p,n);
  vec3 nr=n; if(uFine){ float a=rough*rough*.75; vec3 x,y; onb(n,x,y); float r=sqrt(uRnd.x)*a,f=6.2831853*fract(uRnd.y*7.31); nr=normalize(n+x*r*cos(f)+y*r*sin(f)); }
  vec3 r=reflect(-v,nr); if(dot(r,n)<0.) r=normalize(r-n*dot(r,n)*1.02); vec2 e=brdf(rough,nv); vec3 S=(rough>.7?sh(r)*.8:mirror(p,r,uFine?rough*.62:rough))*(f0*e.x+e.y);
  oC=vec4(alb*D*(1.-.04)+S,1.);
}`;
  const QUAD = 'out vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const MIX = 'precision highp float; in vec2 u; out vec4 o; uniform sampler2D a,b; uniform float k; void main(){ o=mix(texture(a,u),texture(b,u),k); }';
  /* gentle film curve, a little glow kept out of it so stone colour stays honest */
  const SHOW = `precision highp float; in vec2 u; out vec4 o; uniform sampler2D a; uniform float ex; vec3 cur(vec3 x){ x=max(x,0.); return (x*(2.35*x+.06))/(x*(2.15*x+.58)+.13); }
void main(){ vec3 c=texture(a,u).rgb*ex; vec2 q=u-.5; c*=1.-dot(q,q)*.32; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(cur(c),c*(cur(vec3(l)).r/max(l,1e-4)),.35); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.55)-.5)/255.,1.); }`;

  /* ---- the viewer -------------------------------------------------------- */
  let shared; /* light and pictures, loaded once */
  const load = async () => shared ||= await (async () => { const T = await RE.need3D(); const L = await readLight('assets/slabs/light.webp'), env = lightTexture(L), lv = env.lv.find(l => l.w <= 128); const tl = new T.TextureLoader(), get = (u, srgb = true) => new Promise((ok, no) => tl.load(u, t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; ok(t); }, undefined, no)); const [gd, wood, floor] = await Promise.all([get('assets/slabs/garden.webp', false), get('assets/slabs/veneer.webp'), get('assets/slabs/VB.webp')]); gd.wrapS = gd.wrapT = T.ClampToEdgeWrapping; gd.anisotropy = 1; return { T, env, room: harmonics(lv, true), out: harmonics(lv, false), gd, wood, floor, get, slabs: {} }; })();

  RE.sampleViewer = async (box, first, onState = () => { }) => {
    const cv = document.createElement('canvas'); const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('no webgl2');
    const G = await load(), T = G.T; const okHalf = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const R = new T.WebGLRenderer({ canvas: cv, context: gl, antialias: false }); R.autoClear = true; R.setClearColor(0x15171a, 1); box.append(cv); cv.style.touchAction = 'none';
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 10, 20000), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
    const V2 = T.Vector2, V3 = T.Vector3, C = h => { const c = new T.Color(h); return new V3(c.r, c.g, c.b); };
    const U = { uJit: { value: new V2() }, uMode: { value: 0 }, uJoin: { value: 0 }, uSteps: { value: 16 }, uFine: { value: false }, uGrain: { value: false }, uPrinted: { value: false }, uRaw: { value: false }, tSdf: { value: null }, tEnv: { value: G.env }, tSlab: { value: null }, uDom: { value: new T.Vector4() }, uOpen: { value: new V3() }, uWall: { value: new T.Vector4() }, uRough: { value: .08 }, uBump: { value: 0 }, uTop: { value: 30 }, uP0: { value: 18 }, uRnd: { value: new V2(.5, .13) }, uCam: { value: new V3() }, uAvg: { value: new V3(.8, .8, .8) }, uBody: { value: new V3(.8, .8, .8) }, uFrame: { value: C('#26282b') }, uRoomG: { value: new V3(1, 1, 1) }, uOutG: { value: new V3(1, 1, 1) }, uWallC: { value: C('#d9d4ca') }, uFloorC: { value: C('#b5a48c') }, uShR: { value: G.room }, uShO: { value: G.out } };
    const mat = (id, alt, o = {}) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...U, uMat: { value: id }, tAlt: { value: alt || null } }, side: T.DoubleSide, ...o });
    const M = { stone: mat(0), wall: mat(1), frame: mat(2), glass: mat(3, null, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false }), sky: mat(4, G.gd), leaf: mat(5, G.wood), floor: mat(6, G.floor), brass: mat(7), bed: mat(8), white: mat(2) };
    const post = (f, u) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: QUAD, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }), mixM = post(MIX, { a: { value: null }, b: { value: null }, k: { value: 1 } }), showM = post(SHOW, { a: { value: null }, ex: { value: 1.12 } });
    const pass = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(qs, ortho); };

    let S = { ...first }, parts, grp = new T.Group(), dead = false, n = 0, dirty = true, raf = 0, W = 2, H = 2, scale = 1, rt, live, acc, slow = 0, moving = 0, visible = true; scene.add(grp);
    const target = (w, h, s) => new T.WebGLRenderTarget(w, h, { type: okHalf ? T.HalfFloatType : T.UnsignedByteType, samples: s, minFilter: T.LinearFilter, magFilter: T.LinearFilter });

    /* ---- geometry ---- */
    const dim = () => S.view === 'door' ? { hw: S.dw / 2, hh: S.dh / 2 } : { hw: S.ww / 2, hh: S.wh / 2 };
    function sweep(list, o) { /* list: segments with normals. runs them round the opening with true 45 degree corners */
      const P = [], N = [], UV = [], PT = [], CT = [], { hw, hh } = dim(), door = S.view === 'door', jn = S.view === 'joint', L = o.len ?? S.cut;
      const put = (x, y, z, nx, ny, nz, part, cut) => { P.push(x, y, z); N.push(nx, ny, nz); UV.push(0, 0); PT.push(part); CT.push(cut); };
      const sides = jn && o.trim ? ['l', 'b'] : door ? ['l', 'r', 't'] : ['l', 'r', 't', 'b'];
      for (const g of list) for (const s of sides) {
        const v = (q, e) => { const x = q[0]; if (s === 'l' || s === 'r') { const X = (s === 'l' ? -1 : 1) * (hw + x), Y = e ? (jn && o.trim ? -hh + L : hh + x) : (door ? -hh : -(hh + x)); return [X, Y, q[1]]; } const Y = (s === 't' ? 1 : -1) * (hh + x), X = e ? (jn && o.trim ? -hw + L : hw + x) : -(hw + x); return [X, Y, q[1]]; };
        const nn = q => s === 'l' ? [-q[0], 0, q[1]] : s === 'r' ? [q[0], 0, q[1]] : s === 't' ? [0, q[0], q[1]] : [0, -q[0], q[1]];
        const A = v(g.a, 0), B = v(g.a, 1), c = v(g.b, 0), D = v(g.b, 1), na = nn(g.na), nb = nn(g.nb), ct = g.cut || 0, pt = o.part || 0; for (const [q, m] of [[A, na], [B, na], [c, nb], [B, na], [D, nb], [c, nb]]) put(...q, ...m, pt, ct);
      }
      if (jn && o.trim && o.poly) { const sh = o.poly.map(q => new V2(q[0], q[1])), tri = T.ShapeUtils.triangulateShape(sh, []); for (const f of tri) for (const i of f) { put(-(hw + sh[i].x), -hh + L, sh[i].y, 0, 1, 0, o.part || 0, 2); } for (const f of tri) for (const i of f) put(-hw + L, -(hh + sh[i].x), sh[i].y, 1, 0, 0, o.part || 0, 2); }
      const G2 = new T.BufferGeometry(), at = (k, a, c) => G2.setAttribute(k, new T.Float32BufferAttribute(a, c)); at('position', P, 3); at('normal', N, 3); at('uv', UV, 2); at('part', PT, 1); at('cut', CT, 1); return G2;
    }
    const add = (g, m, r = 0) => { for (const k of ['part', 'cut']) if (!g.getAttribute(k)) g.setAttribute(k, new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count), 1)); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = r; grp.add(o); return o; };
    const bx = (x0, x1, y0, y1, z0, z1, m) => { const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return add(g, m); };
    const seg = l => l.slice(1).map((b, i) => { const a = l[i], dx = b[0] - a[0], dz = b[1] - a[1], q = Math.hypot(dx, dz) || 1, m = [-dz / q, dx / q]; return { a, b, na: m, nb: m }; });

    function build() {
      grp.traverse(o => o.geometry?.dispose()); grp.clear(); const t = S.t, D = S.D, o = { t, W: S.W, D }; parts = RE.sampleParts(S.design, o); const reach = RE.sampleReach(parts), front = RE.sampleFront(parts), patti = parts.length > 1, raw = S.view === 'joint', { hw, hh } = dim(), door = S.view === 'door', xw = raw ? t + 10 : patti ? t + 9 : t + .4, zw = raw ? -10 : 0;
      U.uMode.value = raw ? 0 : door ? 2 : 1; U.uOpen.value.set(hw, hh, S.cut); U.uWall.value.set(xw, zw, D, t); U.uTop.value = front; U.uP0.value = patti ? parts[1].s[0].a[0] : t; U.uRaw.value = raw; U.uJoin.value = S.join === 'V' ? 1 : S.join === 'H' ? 2 : 0; U.uWallC.value.copy(C(raw ? '#8d8a84' : '#dcd7cd'));
      /* stone */
      const code = { zamline: 0, patti: 1, patti2: 2, band: 2 }; parts.forEach((p, i) => { const top = Math.max(...p.s.map(g => g.a[1])); p.s.forEach(g => { const face = p.k === 'zamline' ? g.na[0] < -.99 && g.a[0] < .05 : g.na[1] > .99 && g.a[1] > top - .05; g.cut = face ? 0 : 1; }); add(sweep(p.s, { part: i ? i : code[p.k], trim: 1, poly: RE.samplePoly(p) }), M.stone); });
      if (S.join === 'B' && patti) { const c = reach - t + 6, z = front + 4, e = 4; for (const sx of raw ? [-1] : [-1, 1]) for (const sy of raw ? [-1] : door ? [1] : [-1, 1]) { const x0 = hw + t - 1, y0 = hh + t - 1, pr = [[0, z - e], [e, z]], P = [], N = [], q = (a, b, cc, d) => { const m = new V3().subVectors(new V3(...b), new V3(...a)).cross(new V3().subVectors(new V3(...cc), new V3(...a))).normalize(); if (m.z < -.01) m.negate(); const mid = [(a[0] + cc[0]) / 2 - sx * (x0 + c / 2), (a[1] + cc[1]) / 2 - sy * (y0 + c / 2)]; if (Math.abs(m.z) < .5 && m.x * mid[0] + m.y * mid[1] < 0) m.negate(); for (const k of [a, b, cc, a, cc, d]) { P.push(...k); N.push(m.x, m.y, m.z); } }; const v = (i, j, k) => [sx * (x0 + (i ? c - k : k)), sy * (y0 + (j ? c - k : k)), 0]; const r = [v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)], u = [v(0, 0, e), v(1, 0, e), v(1, 1, e), v(0, 1, e)], a = (k, zz) => [k[0], k[1], zz]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(a(r[i], 0), a(r[j], 0), a(r[j], z - e), a(r[i], z - e)); q(a(r[i], z - e), a(r[j], z - e), a(u[j], z), a(u[i], z)); } q(a(u[0], z), a(u[1], z), a(u[2], z), a(u[3], z)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('part', new T.Float32BufferAttribute(new Float32Array(P.length / 3).fill(4), 1)); add(g, M.stone); } }
      /* wall, adhesive bed */
      add(sweep(seg([[xw, -D - 60], [xw, zw], [3600, zw]]), {}), M.wall);
      if (raw) { const z1 = patti ? 0 : -10, x1 = patti ? reach - 6 : t + 10; add(sweep(seg([[t, -D + 4], [t, z1], [x1, z1], [x1, -10]]), { trim: 1, len: S.cut - 7, poly: patti ? [[t, -D + 4], [t, z1], [x1, z1], [x1, -10], [t + 10, -10], [t + 10, -D + 4]] : [[t, -D + 4], [t, z1], [t + 10, z1], [t + 10, -D + 4]] }), M.bed); }
      /* window or door */
      if (door) {
        const g = new T.PlaneGeometry(2 * hw - 6, 2 * hh - 8); g.translate(0, 0, -D - 8); add(g, M.leaf); bx(-hw - 4, hw + 4, -hh, hh + 4, -D - 60, -D - 34, M.frame);
        for (const y of [-hh + 2 * hh * .34, -hh + 2 * hh * .66]) bx(-hw + 3, hw - 3, y - 1.5, y + 1.5, -D - 9, -D - 7.4, M.brass);
        const hx = hw - 70, hy = -hh + 1010; bx(hx - 24, hx + 24, hy - 110, hy + 110, -D - 8, -D - 2, M.brass); const cy = new T.CylinderGeometry(9, 9, 42, 28); cy.rotateX(Math.PI / 2); cy.translate(hx, hy + 30, -D + 14); add(cy, M.brass); const lv = new T.CylinderGeometry(9, 8, 128, 28); lv.rotateZ(Math.PI / 2); lv.translate(hx - 56, hy + 30, -D + 34); add(lv, M.brass); const sp = new T.SphereGeometry(9, 20, 14); sp.translate(hx, hy + 30, -D + 34); add(sp, M.brass);
        const f = new T.PlaneGeometry(7000, 4200); f.rotateX(-Math.PI / 2); f.translate(0, -hh, 1900); add(f, M.floor); for (const s of [-1, 1]) { const a = hw + reach + .5, b = 3400; bx(s < 0 ? -b : a, s < 0 ? -a : b, -hh, -hh + 90, 0, 13, M.wall); }
      } else {
        const F = -D; add(sweep(seg([[xw, F], [-40, F], [-40, F - 14], [-48, F - 14], [-48, F - 60]]).map(g => ({ ...g, na: g.na.map(v => -v), nb: g.nb.map(v => -v) })), {}), M.frame);
        const sash = (x0, x1, z) => { const y0 = -hh + 30, y1 = hh - 30, w = 46; bx(x0, x0 + w, y0, y1, z - 24, z, M.frame); bx(x1 - w, x1, y0, y1, z - 24, z, M.frame); bx(x0 + w, x1 - w, y0, y0 + w, z - 24, z - .5, M.frame); bx(x0 + w, x1 - w, y1 - w, y1, z - 24, z - .5, M.frame); for (const q of [[x0 + w, x0 + w + 4], [x1 - w - 4, x1 - w]]) bx(q[0], q[1], y0 + w, y1 - w, z - 16, z - 7, M.frame); const g = new T.PlaneGeometry(x1 - x0 - 2 * w, y1 - y0 - 2 * w); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z - 12); add(g, M.glass, 5); };
        sash(-hw + 34, 24, F - 10); sash(-24, hw - 34, F - 36);
      }
      if (!door) { const g = new T.PlaneGeometry(6600, 5400); g.translate(0, 380, -D - 3200); add(g, M.sky, -5); }
      sdf(parts.map(RE.samplePoly), reach, front, D); again();
    }
    function sdf(polys, reach, front, D) {
      const x0 = -22, z0 = -D - 12, sx = reach + 44, sz = D + front + 34, NX = 288, NZ = 352, E = polys.map(p => p.map((a, i) => { const b = p[(i + 1) % p.length]; return [a[0], a[1], b[0] - a[0], b[1] - a[1], b[1]]; }).filter(e => e[2] || e[3])), a = new Uint16Array(NX * NZ);
      for (let j = 0; j < NZ; j++) { const z = z0 + (j + .5) / NZ * sz; for (let i = 0; i < NX; i++) { const x = x0 + (i + .5) / NX * sx; let best = 1e9; for (const P of E) { let d = 1e12, s = 1; for (const e of P) { const wx = x - e[0], wz = z - e[1], k = Math.max(0, Math.min(1, (wx * e[2] + wz * e[3]) / (e[2] * e[2] + e[3] * e[3]))), bx = wx - e[2] * k, bz = wz - e[3] * k, q = bx * bx + bz * bz; if (q < d) d = q; const c1 = z >= e[1], c2 = z < e[4], c3 = e[2] * wz > e[3] * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; } const v = s * Math.sqrt(d); if (v < best) best = v; } a[j * NX + i] = T.DataUtils.toHalfFloat(best); } }
      const t = new T.DataTexture(a, NX, NZ, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.tSdf.value?.dispose(); U.tSdf.value = t; U.uDom.value.set(x0, z0, sx, sz);
    }

    /* ---- stone, finish, light ---- */
    async function dress() {
      const id = S.stone, x = RE.sampleStones.find(q => q.id === id); const tex = await (G.slabs[id] ||= G.get(`assets/slabs/${id}.webp`)); if (dead || S.stone !== id) return; U.tSlab.value = tex; U.uAvg.value.copy(C(x.avg)); U.uBody.value.copy(C(x.body || x.avg)); U.uPrinted.value = !!x.printed; U.uGrain.value = !!x.grain;
      const f = { P: [.07, 0], H: [.5, 0], L: [.46, 1.5] }[S.finish]; U.uRough.value = f[0]; U.uBump.value = f[1]; const eve = S.light === 'eve'; U.uRoomG.value.set(...(eve ? [1.05, .78, .52] : [1, .985, .96])); U.uOutG.value.set(...(eve ? [.05, .075, .14] : [1, 1, 1])); showM.uniforms.ex.value = eve ? 1.2 : .8; U.uFrame.value.copy(C(S.frame === 'white' ? '#e9e8e4' : '#232528')); again();
    }

    /* ---- camera ---- */
    const pose = { az: .5, el: .5, d: 900, x: 0, y: 0, z: 0 }, go = { ...pose };
    const home = v => { const { hw, hh } = dim(), a = Math.max(.42, W / H); return v === 'joint' ? { az: .56, el: .46, d: Math.max(490, 505 / a) / (2 * Math.tan(Math.PI / 12)), x: -hw + 96, y: -hh + (a < .9 ? 52 : 74), z: -30 } : v === 'window' ? { az: .36, el: .1, d: Math.max(2 * hh + 420, (2 * hw + 420) / a) / (2 * Math.tan(Math.PI / 12)), x: 0, y: 0, z: 0 } : { az: .34, el: .05, d: Math.max(2 * hh + 300, (2 * hw + 520) / a) / (2 * Math.tan(Math.PI / 12)), x: 0, y: 60, z: 0 }; };
    const place = (jx = 0, jy = 0) => { const d = pose.d, ce = Math.cos(pose.el); cam.position.set(pose.x + d * Math.sin(pose.az) * ce, pose.y + d * Math.sin(pose.el), pose.z + d * Math.cos(pose.az) * ce); if (S.view === 'door') cam.position.y = Math.max(cam.position.y, -dim().hh + 60); cam.lookAt(pose.x, pose.y, pose.z); cam.near = Math.max(4, d * .04); cam.far = 16000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); U.uJit.value.set(jx, jy); };
    const lim = () => { go.az = clamp(go.az, -1.25, 1.25); go.el = clamp(go.el, S.view === 'door' ? -.02 : -.55, 1.15); const h = home(S.view).d; go.d = clamp(go.d, 110, h * 1.5); const { hw, hh } = dim(); go.x = clamp(go.x, -hw - 160, hw + 160); go.y = clamp(go.y, -hh - 160, hh + 160); };
    const again = () => { n = 0; dirty = true; tick(); };
    const cr = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

    function size() { const r = box.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const q = Math.min(devicePixelRatio || 1, 2) * scale, w = Math.round(r.width * q), h = Math.round(r.height * q); if (w === W && h === H) return; W = w; H = h; R.setPixelRatio(1); R.setSize(W, H, false); cam.aspect = W / H; [rt, live, ...(acc || [])].forEach(t => t?.dispose()); live = target(W, H, 4); rt = target(W, H, 0); acc = [target(W, H, 0), target(W, H, 0)]; n = 0; if (raf) cancelAnimationFrame(raf); raf = 0; last = performance.now(); frame(last); tick(); }
    const MAXN = RE.sampleFrames || 150; let last = 0;
    function frame(now) {
      raf = 0; if (dead || !visible) return; let mv = 0; for (const k in go) { const d = go[k] - pose[k]; if (Math.abs(d) > (k === 'az' || k === 'el' ? 2e-4 : pose.d * 2e-4)) { pose[k] += d * (reduced ? 1 : .2); mv = 1; } else pose[k] = go[k]; } if (mv) n = 0;
      if (!U.tSlab.value || !U.tSdf.value || W < 3) return; const dt = now - last; last = now; /* a slow phone drops resolution while it is being turned, never while it settles, unless each picture takes a third of a second */
      if (mv && moving && dt > 46 && dt < 900) slow++; else if (!mv && n > 2 && dt > 350) slow += 2; else if (slow) slow -= .5; moving = mv; if (slow > 10 && scale > .6 && !RE.sampleFixed) { slow = 0; scale *= .8; return size(); }
      if (n === 0) { U.uFine.value = false; U.uSteps.value = 15; U.uRnd.value.set(.5, .13); place(); R.setRenderTarget(live); R.render(scene, cam); mixM.uniforms.k.value = 1; } else step(n, rt);
      if (n === 0) { mixM.uniforms.a.value = mixM.uniforms.b.value = live.texture; pass(mixM, acc[0]); acc.src = live; showM.uniforms.a.value = live.texture; pass(showM, null); if (!mv) n = 1; }
      else { fold(n, rt); showM.uniforms.a.value = acc[0].texture; pass(showM, null); n++; }
      if (n < (dt > 90 ? 70 : MAXN) || mv) tick(); else onState('still');
    }
    const step = (i, t) => { U.uFine.value = true; U.uSteps.value = 26; U.uRnd.value.set(cr(i, 2), cr(i, 3)); place((cr(i, 5) - .5) * 2 / W, (cr(i, 7) - .5) * 2 / H); R.setRenderTarget(t); R.render(scene, cam); };
    /* the quick first picture hands over smoothly to the traced one */
    const fold = (i, t) => { mixM.uniforms.a.value = acc[0].texture; mixM.uniforms.b.value = t.texture; mixM.uniforms.k.value = 1 / (i + 11); pass(mixM, acc[1]); acc.reverse(); };
    const tick = () => { if (!raf && !dead && visible) raf = requestAnimationFrame(frame); };

    /* ---- hands ---- */
    const pts = new Map(); let pin = 0, mid = null, tap = 0;
    const shift = (dx, dy) => { const k = 2 * pose.d * Math.tan(Math.PI / 12) / box.clientHeight, ca = Math.cos(pose.az), se = Math.sin(pose.el); go.x -= dx * k * ca; go.y += dy * k * Math.max(.3, Math.cos(pose.el)); go.z = clamp(go.z + dx * k * Math.sin(pose.az) - dy * k * se * .4, -160, 60); };
    const down = e => { cv.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pin = Math.hypot(a[0] - b[0], a[1] - b[1]); mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } else if (pts.size === 1) { const t = performance.now(); if (t - tap < 300) { closer(e.clientX, e.clientY); tap = 0; } else tap = t; } onState('touch'); };
    const move = e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (Math.abs(dx) + Math.abs(dy) > 3) tap = 0; if (pts.size === 1) { if (e.shiftKey || e.buttons === 2) shift(dx, dy); else { go.az -= dx * .0062; go.el += dy * .0052; } } else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; go.d *= pin / Math.max(20, d); shift(m[0] - mid[0], m[1] - mid[1]); pin = d; mid = m; } lim(); tick(); };
    const up = e => { pts.delete(e.pointerId); };
    const closer = (X, Y) => { const r = cv.getBoundingClientRect(), v = new V3((X - r.left) / r.width * 2 - 1, 1 - (Y - r.top) / r.height * 2, .5).unproject(cam).sub(cam.position).normalize(), t = (S.t - cam.position.z) / v.z, q = cam.position.clone().addScaledVector(v, t); if (go.d < home(S.view).d * .45) return api.home(); go.x = q.x; go.y = q.y; go.z = 0; go.d = Math.max(170, go.d * .36); lim(); tick(); };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); go.d *= Math.exp(clamp(e.deltaY, -120, 120) * .0016); lim(); tick(); }, { passive: false }); cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.addEventListener('keydown', e => { const k = { ArrowLeft: ['az', .12], ArrowRight: ['az', -.12], ArrowUp: ['el', .1], ArrowDown: ['el', -.1] }[e.key]; if (k) { go[k[0]] += k[1]; } else if (e.key === '+' || e.key === '=') go.d *= .8; else if (e.key === '-') go.d *= 1.25; else return; e.preventDefault(); e.stopPropagation(); lim(); tick(); });
    const ro = new ResizeObserver(size); ro.observe(box); const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; tick(); }); io.observe(box);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); onState('lost'); });

    const api = {
      canvas: cv, get frames() { return n; },
      set(o) { const p = S; S = { ...S, ...o }; const shape = ['design', 't', 'W', 'D', 'join', 'view', 'ww', 'wh', 'dw', 'dh', 'cut'].some(k => p[k] !== S[k]); if (shape) build(); if (p.view !== S.view) { api.home(true); } return dress(); },
      home(now) { Object.assign(go, home(S.view)); if (now && !reduced) { Object.assign(pose, go); pose.az = go.az + .5; pose.d = go.d * 1.18; } else if (now) Object.assign(pose, go); n = 0; tick(); },
      zoom(k) { go.d *= k; lim(); tick(); }, look(o) { Object.assign(go, o); Object.assign(pose, go); n = 0; tick(); },
      thumb(w) { if (!showM.uniforms.a.value) return ''; pass(showM, null); const c = document.createElement('canvas'), q = Math.min(cv.width, cv.height); c.width = c.height = w; c.getContext('2d').drawImage(cv, (cv.width - q) / 2, (cv.height - q) / 2, q, q, 0, 0, w, w); return c.toDataURL('image/jpeg', .8); },
      /* a finished still for the approval sheet */
      async shot(view, w, h, frames = 40, from) {
        const keep = { S: { ...S }, go: { ...go }, W, H, scale }; cancelAnimationFrame(raf); raf = 0; const wasV = visible; visible = false; S.view = view; build(); W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; [rt, live, ...acc].forEach(t => t.dispose()); live = target(w, h, 4); rt = target(w, h, 0); acc = [target(w, h, 0), target(w, h, 0)]; Object.assign(pose, home(view), from || {}); acc[0].k = 1;
        for (let i = 1; i <= frames; i++) { step(i, rt); mixM.uniforms.a.value = acc[0].texture; mixM.uniforms.b.value = rt.texture; mixM.uniforms.k.value = 1 / i; pass(mixM, acc[1]); acc.reverse(); if (i % 6 === 0) await new Promise(r => setTimeout(r)); if (dead) return null; }
        showM.uniforms.a.value = acc[0].texture; pass(showM, null); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, 0, 0); S = { ...S, view: keep.S.view }; visible = wasV; W = H = 2; build(); Object.assign(go, keep.go); Object.assign(pose, keep.go); size(); tick(); return c;
      },
      dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); grp.traverse(o => o.geometry?.dispose()); Object.values(M).forEach(m => m.dispose()); [rt, live, ...(acc || [])].forEach(t => t?.dispose()); U.tSdf.value?.dispose(); Object.values(G.slabs).forEach(async t => (await t).dispose()); [G.env, G.gd, G.wood, G.floor].forEach(t => t.dispose()); R.dispose(); gl.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); }
    };
    size(); build(); api.home(true); await dress(); return api;
  };
})();
