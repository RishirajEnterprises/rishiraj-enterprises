/* The room viewer (#tool-room): any stone in the library on the floor, wall or counter of four rooms.
   Each room is a picture taken apart: everything that is not stone, the light that falls on the stone, and what a polished
   stone would mirror. The stone goes in between, in its real size, laid as slabs or tiles. Nothing is drawn unless something changes. */
(() => {
  'use strict';
  const { $, $$, esc, clamp } = RE, sto = id => RE.sampleStones.find(s => s.id === id), fam = k => RE.stoneFamilies.find(f => f[0] === k)[1], FIN = { P: 'Polished', H: 'Honed', L: 'Leather' };
  /* rooms: a letter for the code, the surfaces in mask order, and combinations that work */
  const ROOMS = [
    { id: 'living', k: 'L', n: 'Living room', s: [['floor', 'Floor', 'F'], ['wall', 'Feature wall', 'W']], x: 1, looks: [['Warm classic', 'BT', 'TV'], ['White and gold', 'VO', 'CG'], ['After dark', 'GW', 'PG'], ['Forest', 'CM', 'RG'], ['Kind to the budget', 'VI', 'MS'], ['Rajasthan', 'BW', 'JY']] },
    { id: 'kitchen', k: 'K', n: 'Kitchen', s: [['counter', 'Counter', 'K'], ['splash', 'Wall', 'W'], ['floor', 'Floor', 'F']], x: 1, looks: [['Everyday Indian', 'BG', 'DS', 'VI'], ['All white', 'QW', 'MS', 'VC'], ['Emerald', 'QC', 'DZ', 'VP'], ['One stone, everywhere', 'MV', 'MV', 'MG'], ['Terrazzo', 'TZ', 'TW', 'VC'], ['Coffee', 'TB', 'MU', 'VQ']] },
    { id: 'bath', k: 'B', n: 'Bathroom', s: [['wall', 'Walls', 'W'], ['floor', 'Floor', 'F'], ['vanity', 'Vanity top', 'K']], x: 1, looks: [['Spa', 'MR', 'MT', 'MO'], ['Grand hotel', 'ST', 'MN', 'MN'], ['Jade', 'OG', 'TG', 'QW'], ['Quiet grey', 'MC', 'VT', 'MX'], ['Blush', 'UP', 'BW', 'TW'], ['Night', 'PT', 'VR', 'QW']] },
    { id: 'front', k: 'F', n: 'House front', s: [['wall', 'Cladding', 'W'], ['floor', 'Paving', 'F']], x: 1, out: 1, looks: [['Sand', 'DB', 'KT'], ['Fort', 'RS', 'JY'], ['Mountain', 'SL', 'RK'], ['Modern', 'MG', 'VR'], ['Mint', 'SM', 'SG'], ['Granite, for good', 'CY', 'CB']] }
  ];
  /* sizes in metres, across then up. nothing in the list means one unbroken piece */
  const Z = { marble: [['Full slabs', 1.2, 2.4], ['4 × 2 ft', 1.2, .6], ['2 × 2 ft', .6, .6]], onyx: [['Full slabs', 1.2, 2.4]], granite: [['Full slabs', 1.2, 2.4], ['4 × 2 ft', 1.2, .6], ['2 × 2 ft', .6, .6]], stone: [['3 × 2 ft', .9, .6], ['2 × 2 ft', .6, .6], ['2 × 1 ft', .6, .3]], mota: [['800 × 2,400', .8, 2.4], ['1,200 × 1,200', 1.2, 1.2], ['800 × 800', .8, .8]], vitrified: [['600 × 1,200', .6, 1.2], ['1,200 × 1,200', 1.2, 1.2], ['600 × 600', .6, .6]], wall: [], terrazzo: [['Poured, 4 ft panels', 1.2, 1.2], ['600 × 600 tile', .6, .6]], nano: [['Full slabs', 1.2, 2.4]], quartz: [['Full slabs', 1.2, 2.4]] };
  const LAY = [['Straight'], ['Brick bond'], ['Bookmatch']], sizes = s => s.own ? [] : Z[s.fam], big = s => /^(marble|onyx|mota|nano|quartz)$/.test(s.fam) && !/plain|speck/.test(s.look);
  const JOINT = { marble: .0012, onyx: .001, granite: .0014, stone: .006, mota: .0015, vitrified: .0025, terrazzo: .004, nano: .001, quartz: .001 };

  /* K-BG00P-DS00P-VI11H: the room, then for each surface its stone, size, laying (+3 when turned) and finish */
  const code = S => { const r = room(S.room); return [r.k, ...r.s.map((_, i) => { const p = S.pick[r.id][i]; return p.s + p.z + (p.l + (p.t ? 3 : 0)) + p.f; })].join('-'); }, room = id => ROOMS.find(r => r.id === id);
  const fresh = (id, r, i) => { const s = sto(id), kind = r.s[i][2], f = RE.sampleFinish[s.fam]; return { s: id, z: 0, l: 0, t: kind === 'W' && s.look === 'band' && s.fam !== 'stone' ? 0 : 0, f: r.out && f.includes('H') ? 'H' : s.fam === 'mota' && s.look === 'plain' || s.fam === 'terrazzo' || (s.fam === 'vitrified' && /VC|VP|VQ|VR|VT/.test(id)) || s.fam === 'stone' && f.includes('H') ? 'H' : f[0] }; };
  const look = (r, k = 0) => r.looks[k].slice(1).map((id, i) => fresh(sto(id) && !sto(id).hide ? id : RE.sampleStones.find(s => !s.hide && s.use.includes(r.s[i][2])).id, r, i));
  const read = c => { const p = String(c || '').toUpperCase().split('-'), r = ROOMS.find(x => x.k === p[0]); if (!r || p.length !== r.s.length + 1) return null; const o = p.slice(1).map((q, i) => { const m = /^([A-Z]{2})(\d)(\d)([PHL])$/.exec(q), s = m && sto(m[1]); if (!s) return null; const n = sizes(s).length; return { s: m[1], z: clamp(+m[2], 0, Math.max(0, n - 1)), l: +m[3] % 3, t: +(+m[3] > 2), f: RE.sampleFinish[s.fam].includes(m[4]) ? m[4] : RE.sampleFinish[s.fam][0] }; }); return o.includes(null) ? null : { room: r.id, pick: o }; };
  /* the best place to show one stone on its own */
  const placeFor = id => { const s = sto(id), at = !s.use.includes('W') || s.fam === 'quartz' ? ['kitchen', 0] : s.fam === 'wall' ? (s.use.includes('F') ? ['bath', 1] : ['kitchen', 1]) : s.fam === 'stone' ? ['front', 0] : s.fam === 'granite' ? ['kitchen', 0] : /vitrified|terrazzo/.test(s.fam) ? ['living', 0] : ['living', 1]; return at; };

  /* ---- drawing ------------------------------------------------------------- */
  const VS = `#version 300 es
in vec2 a; uniform vec4 V; out vec2 q; void main(){ q=V.xy+(a*vec2(.5,-.5)+.5)*V.zw; gl_Position=vec4(a,0,1); }`;
  const FS = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform sampler2D B,L,G,M,T0,T1,T2; uniform mat3 H[6]; uniform vec3 E[3]; uniform vec4 P[3],F[3]; uniform vec3 J[3]; uniform vec2 px; uniform vec4 K; uniform vec3 hot;
vec2 hash(vec2 p){ vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
vec3 dec(vec3 c){ return pow(c,vec3(2.2))*K.x; }
vec2 cover(vec2 d,vec2 w,float h){ return (clamp(d+w*.5,-h,h)-clamp(d-w*.5,-h,h))/w; }
vec4 stone(int i,sampler2D T,out vec2 slip){
  bool second=E[i].x*q.x+E[i].y*q.y+E[i].z<0.; mat3 m=second?H[i*2+1]:H[i*2]; vec3 h=m*vec3(q,1.); vec2 p=h.xy/h.z, gx=(m[0].xy-p*m[0].z)*px.x/h.z, gy=(m[1].xy-p*m[1].z)*px.y/h.z;
  slip=vec2(0); float s=F[i].x; vec2 sz=P[i].xy; bool turn=F[i].z>.5;
  if(sz.x<=0.){ if(turn){p=p.yx;gx=gx.yx;gy=gy.yx;} p.y=-p.y; gx.y=-gx.y; gy.y=-gy.y; return vec4(textureGrad(T,p/s,gx/s,gy/s).rgb,0.); }
  if(turn) sz=sz.yx; float r=floor(p.y/sz.y); vec2 k=p/sz+vec2(P[i].w==1.?.5*mod(r,2.):0.,0.), c=floor(k), f=k-c, l=(f-.5)*sz, id=c+float(i)*17.; float lay=P[i].w;
  if(lay==2.){ if(mod(c.x,2.)>.5) l.x=-l.x; id.x=floor(c.x/2.)+float(i)*17.; } vec2 rnd=hash(id+3.); if(lay!=2.&&rnd.x>.5&&F[i].w<.5) l=-l;
  vec2 g1=gx,g2=gy; if(turn){ l=l.yx; g1=g1.yx; g2=g2.yx; } l.y=-l.y; g1.y=-g1.y; g2.y=-g2.y; slip=(hash(c+9.)-.5);
  vec3 t=textureGrad(T,l/s+rnd,g1/s,g2/s).rgb*(1.+(hash(c+5.).x-.5)*.07); vec2 w=max(abs(gx)+abs(gy),vec2(1e-5)), d=(.5-abs(f-.5))*sz, j=cover(d,w,P[i].z*.5); float jm=clamp(max(j.x,j.y),0.,1.); return vec4(mix(t,J[i],jm),jm); }
void main(){
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){ o=vec4(.07,.075,.08,1); return; }
  vec3 m=texture(M,q).rgb, c=dec(texture(B,q).rgb), li=dec(texture(L,q).rgb); float a[3]=float[3](m.r,m.g,m.b);
  for(int i=0;i<3;i++){ if(a[i]<.004) continue; vec2 sl; vec4 t= i==0?stone(0,T0,sl):i==1?stone(1,T1,sl):stone(2,T2,sl); vec3 g=dec(textureLod(G,q+sl*.0035,F[i].y).rgb); float gain=P[i].x<0.?0.:1.; vec4 z=vec4(0); 
    float gl=F[i].y<1.?.86:F[i].y<4.5?.42:.30; vec3 s=t.rgb*li*(1.-.35*t.a)+g*gl*(1.-t.a); s=mix(s,vec3(1.,.42,.03)*.9,hot[i]*.5); c+=a[i]*s; }
  c*=K.y; vec3 x=max(c-.62,0.)/.38; c=mix(c,.62+.38*(1.-exp(-x)),step(.62,c)); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); o=vec4(c,1.); }`;

  /* change this mark whenever the pictures of a room change, so nobody mixes old ones with new ones */
  const RV = '?r=1', pics = {}, pic = u => pics[u] ||= new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode?.() || Promise.resolve()).catch(() => { }).then(() => ok(i)); i.onerror = () => { delete pics[u]; no(new Error(u)); }; i.src = u; });

  /* the same sum as above, worked out by the processor: for phones whose graphics chip refuses. it makes one still per change, in short slices so the page never stops */
  const SL = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), OUT = new Uint8ClampedArray(4097).map((_, i) => { let c = (i / 4096) ** 2 * 4; if (c > .62) c = .62 + .38 * (1 - Math.exp(-(c - .62) / .38)); return 255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055); });
  const grab = (im, w, h, lod = 0) => { let c = im; if (lod) { c = document.createElement('canvas'); c.width = Math.max(1, im.width >> lod); c.height = Math.max(1, im.height >> lod); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); } const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const steps = im => { const a = []; for (let n = 1024; n >= 8; n >>= 1) a.push(grab(im, n, n)); return a; };
  const fr = x => x - Math.floor(x), hash = (x, y) => { let a = fr(x * .1031), b = fr(y * .1030), c = fr(x * .0973); const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return [fr((a + b) * c), fr((a + c) * b)]; };
  const T3 = new Float64Array(3);
  /* one point of a stone, read along the direction in which it is most squeezed */
  const read3 = (M, u, v, ax, ay, bx, by) => {
    let la = Math.hypot(ax, ay) * 1024, lb = Math.hypot(bx, by) * 1024; if (lb > la) { const t = la; la = lb; lb = t; ax = bx; ay = by; }
    const n = Math.min(4, Math.max(1, Math.round(la / Math.max(lb, 1)))), k = Math.min(M.length - 1, Math.max(0, Math.round(Math.log2(Math.max(la / n, lb, 1))))), D = M[k], N = 1024 >> k, m = N - 1; let R = 0, G = 0, B = 0;
    for (let i = 0; i < n; i++) { const o = (i + .5) / n - .5, X = (u + ax * o) * N - .5, Y = (v + ay * o) * N - .5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0, a = ((y0 & m) * N + (x0 & m)) * 4, b = ((y0 & m) * N + (x0 + 1 & m)) * 4, c = ((y0 + 1 & m) * N + (x0 & m)) * 4, d = ((y0 + 1 & m) * N + (x0 + 1 & m)) * 4, p = (1 - fx) * (1 - fy), q = fx * (1 - fy), r = (1 - fx) * fy, s = fx * fy; R += SL[D[a]] * p + SL[D[b]] * q + SL[D[c]] * r + SL[D[d]] * s; G += SL[D[a + 1]] * p + SL[D[b + 1]] * q + SL[D[c + 1]] * r + SL[D[d + 1]] * s; B += SL[D[a + 2]] * p + SL[D[b + 2]] * q + SL[D[c + 2]] * r + SL[D[d + 2]] * s; }
    T3[0] = R / n; T3[1] = G / n; T3[2] = B / n;
  };
  const edge = (d, w, h) => (clamp(d + w / 2, -h, h) - clamp(d - w / 2, -h, h)) / w;
  const byHand = async (N, stop, big = 1) => {
    const { w: sw, h: sh, B, L, G, M } = N.px, w = Math.floor(sw / big), h = Math.floor(sh / big), out = new ImageData(w, h), O = out.data, DEC = new Float32Array(256).map((_, i) => (i / 255) ** 2.2 * N.geo.k), e = N.geo.e, C = [0, 0, 0]; let t0 = performance.now();
    for (let y = 0; y < h; y++) {
      if (performance.now() - t0 > 14) { await new Promise(r => setTimeout(r)); if (stop()) return null; t0 = performance.now(); }
      const qy = (y + .5) / h;
      for (let x = 0; x < w; x++) {
        const to = (y * w + x) * 4, at = (Math.min(sh - 1, y * big) * sw + Math.min(sw - 1, x * big)) * 4, qx = (x + .5) / w; C[0] = DEC[B[at]]; C[1] = DEC[B[at + 1]]; C[2] = DEC[B[at + 2]];
        for (let i = 0; i < N.ids.length; i++) {
          const a = M[at + i] / 255; if (a < .004) continue; const P = i * 4, m = N.H, k = i * 18 + (N.E[i * 3] * qx + N.E[i * 3 + 1] * qy + N.E[i * 3 + 2] < 0 ? 9 : 0), hz = m[k + 6] * qx + m[k + 7] * qy + m[k + 8], px = (m[k] * qx + m[k + 1] * qy + m[k + 2]) / hz, py = (m[k + 3] * qx + m[k + 4] * qy + m[k + 5]) / hz;
          let g1x = (m[k] - px * m[k + 6]) / w / hz, g1y = (m[k + 3] - py * m[k + 6]) / w / hz, g2x = (m[k + 1] - px * m[k + 7]) / h / hz, g2y = (m[k + 4] - py * m[k + 7]) / h / hz, jm = 0, tone = 1, sx = 0, sy = 0, u, v, t; const s = N.F[P], turn = N.F[P + 2] > .5, lay = N.P[P + 3]; let zx = N.P[P], zy = N.P[P + 1];
          if (zx <= 0) { u = turn ? py : px; v = -(turn ? px : py); }
          else {
            if (turn) { t = zx; zx = zy; zy = t; } const row = Math.floor(py / zy), kx = px / zx + (lay === 1 ? .5 * (row - 2 * Math.floor(row / 2)) : 0), ky = py / zy, cx = Math.floor(kx), cy = Math.floor(ky), fx = kx - cx, fy = ky - cy; let lx = (fx - .5) * zx, ly = (fy - .5) * zy, ix = cx + i * 17; const iy = cy + i * 17, odd = cx - 2 * Math.floor(cx / 2) > .5;
            if (lay === 2) { if (odd) lx = -lx; ix = Math.floor(cx / 2) + i * 17; } if (N._x !== ix || N._y !== iy || N._c !== cx) { N._x = ix; N._y = iy; N._c = cx; N._r = hash(ix + 3, iy + 3); N._s = hash(cx + 9, cy + 9); N._t = 1 + (hash(cx + 5, cy + 5)[0] - .5) * .07; } const rnd = N._r; if (lay !== 2 && rnd[0] > .5 && N.F[P + 3] < .5) { lx = -lx; ly = -ly; }
            const wx = Math.max(Math.abs(g1x) + Math.abs(g2x), 1e-5), wy = Math.max(Math.abs(g1y) + Math.abs(g2y), 1e-5), half = N.P[P + 2] / 2; jm = clamp(Math.max(edge((.5 - Math.abs(fx - .5)) * zx, wx, half), edge((.5 - Math.abs(fy - .5)) * zy, wy, half)), 0, 1);
            sx = N._s[0] - .5; sy = N._s[1] - .5; tone = N._t; u = (turn ? ly : lx) + rnd[0] * s; v = -(turn ? lx : ly) + rnd[1] * s;
          }
          if (turn) { t = g1x; g1x = g1y; g1y = t; t = g2x; g2x = g2y; g2y = t; } read3(N.t[i], u / s, v / s, g1x / s, -g1y / s, g2x / s, -g2y / s);
          const f = N.F[P + 1], gl = f < 1 ? .86 : f < 4.5 ? .42 : .30, gg = G[f < 1 ? 0 : f < 4.5 ? 1 : 2], ga = (clamp(Math.round(y * big + sy * .0035 * sh), 0, sh - 1) * sw + clamp(Math.round(x * big + sx * .0035 * sw), 0, sw - 1)) * 4;
          for (let c = 0; c < 3; c++) C[c] += a * ((T3[c] * tone * (1 - jm) + N.J[i * 3 + c] * jm) * DEC[L[at + c]] * (1 - .35 * jm) + DEC[gg[ga + c]] * gl * (1 - jm));
        }
        for (let c = 0; c < 3; c++) O[to + c] = OUT[Math.min(4096, Math.sqrt(Math.max(0, C[c] * e) / 4) * 4096) | 0]; O[to + 3] = 255;
      }
    }
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(out, 0, 0); return c;
  };

  /* the graphics chip first. if it refuses for any reason, or drops out later, the processor takes over */
  let slow = false;
  RE.roomViewer = async (box, S, on) => {
    if (!slow) try { return await viewer(box, S, on, false); } catch (e) { console.warn('[Rishiraj] room, drawing without the graphics chip:', e?.message); box.replaceChildren(); }
    const v = await viewer(box, S, on, true); slow = true; return v;
  };
  const viewer = async (box, S, on, soft) => {
    const cv = document.createElement('canvas'), gl = soft ? null : cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }), ink = soft && cv.getContext('2d', { alpha: false }); if (!soft && !gl) throw new Error('no WebGL2');
    let u, af, anis; const small = Math.min(screen.width, screen.height) < 700; if (gl) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const U = n => gl.getUniformLocation(pr, n) ; u = Object.fromEntries(['V', 'B', 'L', 'G', 'M', 'T0', 'T1', 'T2', 'H', 'E', 'P', 'F', 'J', 'px', 'K', 'hot'].map(n => [n, U(n)])); const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    ['B', 'L', 'G', 'M', 'T0', 'T1', 'T2'].forEach((n, i) => gl.uniform1i(u[n], i)); af = gl.getExtension('EXT_texture_filter_anisotropic'); anis = af ? Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0; }
    const upload = async (im, srgb, rep, max) => { let src = im; if (max && im.width > max) { const c = document.createElement('canvas'); c.width = c.height = max; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, max, max); src = c; } const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); if (rep && af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, anis); return t; };
    /* textures in use, and the last few used, stay on the graphics chip */
    const tex = new Map(), stone = async id => { if (tex.has(id)) { const t = tex.get(id); tex.delete(id); tex.set(id, t); return t; } const im = await pic(`assets/slabs/${id}.webp`), t = soft ? steps(im) : gl.isContextLost() ? null : await upload(im, true, true, small ? 1024 : 2048); tex.set(id, t); if (tex.size > 7) for (const [k, v] of tex) { if (tex.size <= 7) break; if (!cur?.ids.includes(k) && k !== id) { gl?.deleteTexture(v); tex.delete(k); } } return t; };
    const flat = im => { const w = small ? 1050 : 1500, h = Math.round(w * im[0].height / im[0].width), M = grab(im[3], w, h), glow = [0, 1, 2].map(k => { const c = document.createElement('canvas'); c.width = w; c.height = h; const d = new ImageData(w, h); for (let i = 0; i < M.length; i += 4) { d.data[i] = 255; d.data[i + 1] = 128; d.data[i + 2] = 40; d.data[i + 3] = M[i + k]; } c.getContext('2d').putImageData(d, 0, 0); return c; }); for (const k in maps) if (k !== cur?.room) delete maps[k]; return { px: { w, h, M, B: grab(im[0], w, h), L: grab(im[1], w, h), G: [grab(im[2], w, h), grab(im[2], w, h, 4), grab(im[2], w, h, 5)] }, glow }; };
    const maps = {}, scene = id => maps[id] ||= (async () => { const [geo, ...im] = await Promise.all([fetch(`assets/rooms/${id}.json${RV}`).then(r => r.json()), ...['b', 'l', 'g', 'm'].map(k => pic(`assets/rooms/${id}_${k}.webp${RV}`))]); const c = document.createElement('canvas'), w = 300, h = Math.round(w * im[3].height / im[3].width); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im[3], 0, 0, w, h); return { geo, ar: im[0].width / im[0].height, ...soft ? flat(im) : { tx: await Promise.all(im.map(i => upload(i, false, false))) }, hit: x.getImageData(0, 0, w, h) }; })().catch(e => { delete maps[id]; throw e; });
    const veil = document.createElement('canvas'); veil.className = 'rm-veil'; box.append(cv, veil); cv.setAttribute('role', 'img'); cv.tabIndex = 0;
    let cur = null, W = 0, H = 0, dead = false, raf = 0, hot = [0, 0, 0], v = { x: .5, y: .5, z: 1 };
    const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
    /* what part of the picture is on screen: the whole of it, or a crop that fills the stage */
    const view = (w = W, h = H, z = v.z, x = v.x, y = v.y) => { const a = w / h, A = cur.ar; let vw = a > A ? 1 : a / A, vh = a > A ? A / a : 1; vw /= z; vh /= z; return [clamp(x - vw / 2, 0, 1 - vw), clamp(y - vh / 2, 0, 1 - vh), vw, vh]; };
    const paint = (w = W, h = H, z, x, y) => {
      if (dead || !cur || gl?.isContextLost()) return; const R = view(w, h, z, x, y); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      if (soft) { const f = cur.full, put = i => ink.drawImage(i, R[0] * f.width, R[1] * f.height, R[2] * f.width, R[3] * f.height, 0, 0, w, h); ink.imageSmoothingQuality = 'high'; put(f); hot.forEach((a, i) => { if (a > .01) { ink.globalAlpha = a * .4; put(cur.glow[i]); ink.globalAlpha = 1; } }); return; }
      gl.viewport(0, 0, w, h); gl.uniform4f(u.V, ...R); gl.uniform2f(u.px, R[2] / w, R[3] / h); gl.uniform4f(u.K, cur.geo.k, cur.geo.e, 0, 0); gl.uniform3f(u.hot, ...hot); gl.uniformMatrix3fv(u.H, true, cur.H); gl.uniform3fv(u.E, cur.E); gl.uniform4fv(u.P, cur.P); gl.uniform4fv(u.F, cur.F); gl.uniform3fv(u.J, cur.J);
      [...cur.tx, ...cur.t].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const ask = () => { raf ||= requestAnimationFrame(() => { raf = 0; paint(); }); };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(box.clientWidth * d), h = Math.round(box.clientHeight * d); if (!w || !h || (w === W && h === H)) return; W = w; H = h; veil.style.opacity = 0; if (cur) paint(); };
    const ro = new ResizeObserver(size); ro.observe(box);
    let job = 0; const set = async (S2, quick) => {
      const me = ++job, r = room(S2.room), pk = S2.pick[r.id], sc = await scene(r.id), t = await Promise.all(pk.map(p => stone(p.s))); if (dead || me !== job) return;
      const N = { ...sc, room: r.id, ids: pk.map(p => p.s), t: [t[0], t[1], t[2] || t[0]], H: new Float32Array(54), E: new Float32Array(9), P: new Float32Array(12), F: new Float32Array(12), J: new Float32Array(9) };
      pk.forEach((p, i) => { const s = sto(p.s), g = sc.geo.slots[i], counter = r.s[i][2] === 'K', z = counter ? null : sizes(s)[p.z]; N.H.set(g[0], i * 18); N.H.set(g[1] || g[0], i * 18 + 9); N.E.set(sc.geo.lines[i]?.[0] || [0, 0, 1], i * 3); const j = lin(s.avg).map(c => c * .42 + .02); /* on a wall the big slabs run from floor to ceiling in one piece */ const tall = z && p.z === 0 && r.s[i][2] === 'W' && z[2] > 2; N.P.set(z ? [z[1], tall ? 9 : z[2], JOINT[s.fam] || .002, p.l] : [0, 0, 0, 0], i * 4); N.F.set([s.own ? .9 : big(s) ? (tall ? 2.5 : 1.7) : s.look === 'pattern' && s.fam !== 'terrazzo' ? 1.3 : .9, { P: 0, H: 4, L: 5 }[p.f], p.t, s.look === 'band' ? 1 : 0], i * 4); N.J.set(s.fam === 'terrazzo' ? [.42, .27, .1] : j, i * 3); });
      const stale = () => dead || me !== job; if (soft) { N.full = await byHand(N, stale, small ? 3 : 2); if (!N.full || stale()) return; }
      if (cur && !quick && !RE.reduced && W) { paint(); veil.width = W; veil.height = H; veil.getContext('2d').drawImage(cv, 0, 0); veil._a?.cancel(); veil.style.opacity = 1; }
      const moved = cur?.room !== N.room; cur = N; if (moved) v = { x: .5, y: .5, z: 1 }; if (!W) size(); paint(); if (veil.style.opacity === '1') { const a = veil._a = veil.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 620, easing: 'cubic-bezier(.65,0,.2,1)' }); a.onfinish = a.oncancel = () => { veil.style.opacity = 0; }; } on('live');
      if (soft) N.sharp = byHand(N, stale).then(c => { if (c && !stale()) { N.full = c; paint(); } }); };
    /* which surface is under this point of the screen */
    const at = (cx, cy) => { const b = cv.getBoundingClientRect(), R = view(b.width, b.height), x = R[0] + (cx - b.left) / b.width * R[2], y = R[1] + (cy - b.top) / b.height * R[3], h = cur.hit, i = (Math.floor(clamp(y, 0, .999) * h.height) * h.width + Math.floor(clamp(x, 0, .999) * h.width)) * 4, m = [h.data[i], h.data[i + 1], h.data[i + 2]], k = m.indexOf(Math.max(...m)); return m[k] > 90 ? k : -1; };
    const pulse = i => { if (RE.reduced) return; const t0 = performance.now(), f = n => { if (dead) return; const t = (n - t0) / 620; hot = [0, 0, 0]; if (t < 1) { hot[i] = Math.sin(t * Math.PI); requestAnimationFrame(f); } paint(); }; requestAnimationFrame(f); };
    const zoom = (k, fx = .5, fy = .5) => { const a = view(), z = clamp(v.z * k, 1, 5), x = a[0] + a[2] * fx, y = a[1] + a[3] * fy; v.z = z; const b = view(W, H, z, .5, .5); v.x = clamp(x - (fx - .5) * b[2], b[2] / 2, 1 - b[2] / 2); v.y = clamp(y - (fy - .5) * b[3], b[3] / 2, 1 - b[3] / 2); cv.style.touchAction = z > 1.01 ? 'none' : 'pan-y'; box.classList.toggle('in', z > 1.01); ask(); };
    const pt = new Map(); let far = 0, d0 = 0; cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', e => { pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) far = 0; if (pt.size === 2) { const [a, b] = [...pt.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); far = 99; } if (v.z > 1) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; const b = cv.getBoundingClientRect(), dx = e.clientX - p[0], dy = e.clientY - p[1]; far += Math.hypot(dx, dy); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [q, r] = [...pt.values()], d = Math.hypot(q[0] - r[0], q[1] - r[1]); if (d0) zoom(d / d0, ((q[0] + r[0]) / 2 - b.left) / b.width, ((q[1] + r[1]) / 2 - b.top) / b.height); d0 = d; } else if (v.z > 1.01) { const R = view(); v.x = clamp(R[0] + R[2] / 2 - dx / b.width * R[2], R[2] / 2, 1 - R[2] / 2); v.y = clamp(R[1] + R[3] / 2 - dy / b.height * R[3], R[3] / 2, 1 - R[3] / 2); ask(); } });
    const up = e => { if (!pt.has(e.pointerId)) return; pt.delete(e.pointerId); if (e.type === 'pointerup' && far < 9 && !pt.size && cur) { const k = at(e.clientX, e.clientY); if (k >= 0) on('pick', k); } d0 = 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { if (!e.ctrlKey && v.z <= 1.01) return; e.preventDefault(); const b = cv.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .0032), (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); }, { passive: false });
    cv.addEventListener('touchmove', e => { if (e.touches.length > 1 || v.z > 1.01) e.preventDefault(); }, { passive: false });
    cv.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (e.key === '+' || e.key === '=') zoom(1.3); else if (e.key === '-') zoom(1 / 1.3); else if (m && v.z > 1) { const R = view(); v.x += m[0] * R[2] * .12; v.y += m[1] * R[3] * .12; zoom(1); } else return; e.preventDefault(); });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) { slow = true; on('lost'); } });
    /* a still of the whole room for the picture that is shared */
    const shot = async (w = 1500) => { await cur.sharp; const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w / cur.ar); const k = hot; hot = [0, 0, 0]; paint(c.width, c.height, 1, .5, .5); c.getContext('2d').drawImage(cv, 0, 0); hot = k; cv.width = W; cv.height = H; paint(); return c; };
    await set(S, true); size();
    return { set, pulse, zoom: k => k ? zoom(k) : (v = { x: .5, y: .5, z: 1 }, zoom(1)), shot, label: t => cv.setAttribute('aria-label', t), dispose() { dead = true; job++; cancelAnimationFrame(raf); ro.disconnect(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); veil.remove(); } };
  };

  /* ---- the page ------------------------------------------------------------ */
  const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${p}"/></svg>`;
  RE.toolPage.room = arg => {
    const mem = RE.toolMem.room || {}, S = { room: ROOMS.some(r => r.id === mem.room) ? mem.room : 'living', at: 0, pick: Object.fromEntries(ROOMS.map(r => { const m = mem.pick?.[r.id]; return [r.id, m?.length === r.s.length && m.every(p => sto(p.s) && !sto(p.s).hide) ? m.map(p => ({ ...p })) : look(r)]; })) };
    const take = a => { const o = read(a); if (o) { S.room = o.room; S.pick[o.room] = o.pick; S.at = 0; return true; } const id = String(a || '').toUpperCase(); if (sto(id)) { const [r, i] = placeFor(id); S.room = r; S.at = i; S.pick[r][i] = fresh(id, room(r), i); return true; } return false; }; take(arg);
    let V = null, gone = false, timer, f = '', kind = sto(S.pick[S.room][S.at].s).fam;
    const h = `<section class="ss rm g-basalt"><div class="ss-stage"><img class="ss-poster" src="assets/rooms/${S.room}_d.webp" alt=""><div class="ss-3d"></div><p class="ss-wait">Opening the room…</p>
        <div class="ss-top"><div class="seg" role="group" aria-label="Surface" data-k="at"></div></div>
        <div class="ss-zoom"><button class="round" type="button" data-z="1.5" aria-label="Zoom in">${icon('M12 5v14M5 12h14')}</button><button class="round rm-out" type="button" data-z="0" aria-label="Show the whole room">${icon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button></div><p class="ss-hint"><span>Tap any surface to change it</span></p></div>
      <div class="ss-ui"><div class="ss-name"><h1 class="h-l">Room viewer</h1><p class="lead">See any stone on a floor, wall and counter before you choose it.</p></div>
        <div class="ss-b"><h2 class="h-s">Room</h2><div class="rm-rooms" role="group" aria-label="Room">${ROOMS.map(r => `<button type="button" data-room="${r.id}"><img src="assets/rooms/${r.id}_t.webp" alt="" width="300" height="240" loading="lazy"><span>${r.n}</span></button>`).join('')}</div></div>
        <div class="ss-b"><h2 class="h-s">Ideas that work</h2><div class="rm-looks"></div></div>
        <div class="ss-b rm-stones"><div class="rm-h"><h2 class="h-s"></h2><p class="mut"></p></div><div class="ss-tabs" role="group" aria-label="Material" data-tab="f"></div><div class="ss-sto"></div></div>
        <div class="ss-b rm-opt"></div>
        <div class="ss-b"><h2 class="h-s">In this room</h2><dl class="tl-rows rm-sum"></dl><div class="acts"><button class="btn btn-hot" type="button" data-pic><span>Share picture</span></button><button class="btn btn-line" type="button" data-add>Shortlist these</button></div><p class="tl-alt"><a class="link" data-wa target="_blank" rel="noopener" href="https://wa.me/">WhatsApp, text only</a><button class="link" type="button" data-copy>Copy the link</button><button class="link" type="button" data-open="tool-stones">Open the material library</button></p><div class="tl-ask"><p>Want this done? We supply, cut and lay across India.</p><button class="btn btn-line" type="button" data-ask="Marble, Granite &amp; Natural Stone" data-msg="">Send this room to us</button></div></div>
        <p class="mut rm-note">The rooms are drawn to scale and lit like daylight. Natural stone changes from slab to slab, so we always show you the real slab before cutting.</p>
      </div></section><section class="sh-s g-marble wrap"><h2>More from the site office</h2><div class="tl-more">${RE.tools.filter(t => t.id !== 'room').map(t => `<button type="button" data-open="tool-${t.id}"><h3>${esc(t.name)}</h3><p>${esc(t.short)}</p><span class="round" aria-hidden="true">${RE.arrow}</span></button>`).join('')}</div></section>`;

    function init(root) {
      const q = s => $(s, root), R = () => room(S.room), P = () => S.pick[S.room], here = () => P()[S.at], stage = q('.ss-stage'), scr = RE.pageScroll || $('#sheet');
      const allowed = () => RE.sampleStones.filter(s => !s.hide && s.use.includes(R().s[S.at][2]) && !(R().out && !s.use.includes('O') && s.fam !== 'marble') && !(R().out && s.fam === 'marble' && s.id !== 'TV') && !(s.fam === 'wall' && R().s[S.at][2] === 'K'));
      const desc = p => { const s = sto(p.s), z = sizes(s)[p.z]; return { s, z, t: `${s.name}, ${fam(s.fam).toLowerCase()}`, more: [z && R().s[P().indexOf(p)]?.[2] !== 'K' ? z[0].replace(/^(Full|Poured)/, x => x.toLowerCase()) + (/\d$/.test(z[0]) ? ' mm' : '') : '', FIN[p.f].toLowerCase()].filter(Boolean).join(', ') }; };
      const top = () => { q('[data-k="at"]').innerHTML = R().s.map((s, i) => `<button type="button" data-v="${i}" aria-pressed="${i === S.at}">${s[1]}</button>`).join(''); $$('[data-room]', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.room === S.room)); };
      const looks = () => { q('.rm-looks').innerHTML = R().looks.map((l, k) => [l, k]).filter(([l]) => l.slice(1).every(id => sto(id) && !sto(id).hide)).map(([l, k]) => `<button type="button" data-look="${k}" aria-pressed="${l.slice(1).every((id, i) => id === P()[i].s)}"><span>${l.slice(1).map(id => `<img src="assets/slabs/${id}_s.webp" alt="" loading="lazy" width="60" height="60">`).join('')}</span>${l[0]}</button>`).join(''); };
      const stones = () => {
        const L = allowed(), F = RE.stoneFamilies.filter(x => L.some(s => s.fam === x[0])); if (!F.some(x => x[0] === kind)) kind = F[0][0]; q('.rm-h h2').textContent = `Stone for the ${R().s[S.at][1].toLowerCase()}`; q('.rm-h p').textContent = `${L.length} that suit it`;
        q('[data-tab="f"]').innerHTML = F.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${k === kind}">${{ mota: 'Motto type, 15 mm', stone: 'Sandstone, Kota, slate', wall: 'Wall tile', vitrified: 'Vitrified', quartz: 'Quartz' }[k] || n}</button>`).join('');
        q('.ss-sto').innerHTML = L.filter(s => s.fam === kind).map(s => `<button type="button" data-st="${s.id}" aria-pressed="${s.id === here().s}"><img src="assets/slabs/${s.id}_s.webp" alt="" loading="lazy" width="200" height="200"><span>${esc(s.name)}</span></button>`).join('');
      };
      const seg = (k, l, v) => `<div class="seg" role="group" data-k="${k}">${l.map(([a, n]) => `<button type="button" data-v="${a}" aria-pressed="${String(a) === String(v)}">${n}</button>`).join('')}</div>`;
      const opts = () => { const p = here(), s = sto(p.s), z = sizes(s), c = R().s[S.at][2] === 'K', fin = RE.sampleFinish[s.fam], wide = p.z === 0 && /marble|onyx|mota|granite|quartz|nano/.test(s.fam), lay = LAY.map((x, i) => [i, x[0]]).filter(([i]) => i !== 2 || (R().s[S.at][2] === 'W' && wide && !/plain|speck/.test(s.look)));
        q('.rm-opt').innerHTML = `<div class="ss-pair">${!c && z.length > 1 ? `<div><p class="mut">Size</p>${seg('z', z.map((x, i) => [i, x[0]]), p.z)}</div>` : ''}${!c && z.length ? `<div><p class="mut">Laying</p>${seg('l', lay, p.l)}</div>` : ''}<div><p class="mut">Finish</p>${seg('f', fin.map(x => [x, FIN[x]]), p.f)}</div>${/plain|speck/.test(s.look) && (c || !z.length || z[p.z][1] === z[p.z][2]) ? '' : `<div><p class="mut">Direction</p>${seg('t', [[0, 'As shown'], [1, 'Turned 90°']], p.t)}</div>`}</div>`; };
      const url = () => { const o = RE.own('tool-room'); return o ? `${o}?code=${code(S)}` : /^https?:/.test(location.protocol) && !/claude/.test(location.hostname) ? `${location.origin}/#tool-room-${code(S)}` : ''; };
      const said = () => `${R().n}, Rishiraj Enterprises\n${P().map((p, i) => { const d = desc(p); return `${R().s[i][1]}: ${d.t} (${p.s})${d.more ? ', ' + d.more : ''}`; }).join('\n')}\nCode: ${code(S)}`;
      const sum = () => { q('.rm-sum').innerHTML = P().map((p, i) => { const d = desc(p); return `<div><dt>${R().s[i][1]}</dt><dd><button type="button" class="link" data-open="tool-stones-${p.s}">${esc(d.s.name)}</button><small>${esc(fam(d.s.fam))}${d.more ? ', ' + d.more : ''}</small></dd></div>`; }).join(''); q('[data-wa]').href = 'https://wa.me/?text=' + encodeURIComponent(said() + (url() ? '\n' + url() : '')); q('.tl-ask [data-ask]').dataset.msg = RE.askMsg('the room viewer', said()); V?.label(`${R().n}: ${P().map((p, i) => `${R().s[i][1].toLowerCase()} in ${sto(p.s).name}`).join(', ')}`); };
      const keep = () => { RE.toolSave('room', { room: S.room, pick: S.pick }); RE.codeAt(code(S), 'room'); };
      const all = () => { top(); looks(); stones(); opts(); sum(); keep(); };
      /* the picture answers first. a short veil shows only when a big slab is still on its way */
      const push = () => { clearTimeout(timer); timer = setTimeout(() => stage.classList.add('busy'), 260); V?.set({ ...S }).catch(e => { console.warn('[Rishiraj] room', e?.message); RE.toast('That picture did not arrive. Check the connection and tap again.'); }).finally(() => { clearTimeout(timer); stage.classList.remove('busy'); }); };
      const center = () => { const r = q('.ss-tabs'), b = q('.ss-tabs [aria-pressed="true"]'); if (r && b) r.scrollLeft = b.offsetLeft - r.offsetLeft - 40; };
      const surface = (i, glow = true) => { S.at = i; kind = sto(here().s).fam; top(); stones(); opts(); center(); if (glow) V?.pulse(i); };
      all(); requestAnimationFrame(center);

      root.addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t || !root.contains(t)) return; const D = t.dataset;
        if (D.z !== undefined) { stage.classList.add('used'); return V?.zoom(+D.z); }
        if (D.room) { if (D.room === S.room) return; S.room = D.room; S.at = 0; kind = sto(here().s).fam; q('.ss-poster').src = `assets/rooms/${S.room}_d.webp`; all(); center(); return push(); }
        if (D.look) { S.pick[S.room] = look(R(), +D.look); kind = sto(here().s).fam; all(); center(); return push(); }
        if (D.st) { const p = here(), n = fresh(D.st, R(), S.at); P()[S.at] = { ...n, l: sizes(sto(D.st)).length && p.l < 2 ? p.l : 0 }; looks(); opts(); sum(); keep(); $$('.ss-sto button', root).forEach(b => b.setAttribute('aria-pressed', b === t)); return push(); }
        if (t.closest('[data-tab="f"]')) { kind = D.v; stones(); return center(); }
        const k = t.closest('.seg[data-k]')?.dataset.k; if (k === 'at') return surface(+D.v); if (k) { here()[k] = k === 'f' ? D.v : +D.v; if (k === 'z' && here().l === 2) here().l = 0; opts(); sum(); keep(); q(`.seg[data-k="${k}"] [aria-pressed="true"]`)?.focus({ preventScroll: true }); return push(); }
        if ('add' in D) { const n = P().map(p => p.s).filter((x, i, a) => a.indexOf(x) === i && !RE.stoneList.has(x)); n.forEach(x => RE.stoneList.toggle(x)); return RE.toast(n.length ? `${n.length === 1 ? 'One stone' : n.length + ' stones'} added. The shortlist is in the material library.` : 'All of these are on your shortlist already'); }
        if ('copy' in D) return RE.copy(url() || code(S), url() ? 'Link copied' : 'Code copied');
        if ('pic' in D) return RE.sharePicture(async () => { let ph = V ? await V.shot(1500) : null; if (!ph) { const i = await pic(`assets/rooms/${S.room}_d.webp`); ph = document.createElement('canvas'); ph.width = i.width; ph.height = i.height; ph.getContext('2d').drawImage(i, 0, 0); } return RE.resultCard({ theme: 'basalt', photo: ph, title: R().n, about: [], rows: P().map((p, i) => { const d = desc(p); return [R().s[i][1], d.s.name, `${d.s.fam === 'mota' ? 'Motto type, 15 mm' : fam(d.s.fam).split(',')[0]}${d.more ? ', ' + d.more : ''}`]; }), name: `Rishiraj-${S.room}-${code(S)}`, text: said() + (url() ? '\n' + url() : '') }); }, t);
      });
      const mark = q('.rm-opt'), pinned = () => { if (scr.scrollTop > 60) stage.classList.add('used'); q('.ss').classList.toggle('free', innerWidth < 1000 && mark.getBoundingClientRect().bottom < innerHeight * .5); }; scr.addEventListener('scroll', pinned, { passive: true });
      const wait = q('.ss-wait'), fail = () => { stage.classList.add('flat'); wait.textContent = 'Your browser cannot draw the live room, so here is a picture of it.'; };
      const start = () => RE.roomViewer(q('.ss-3d'), S, (what, i) => { if (what === 'live') { stage.classList.remove('flat'); stage.classList.add('live'); } if (what === 'pick') { stage.classList.add('used'); surface(i); } if (what === 'lost') { stage.classList.remove('live'); V = null; if (!gone) setTimeout(() => { if (!gone) start(); }, 600); } }).then(v => { if (gone) return v.dispose(); V = v; sum(); setTimeout(() => stage.classList.add('used'), 6000); }).catch(e => { console.warn('[Rishiraj] room', e?.message); if (!gone) fail(); });
      setTimeout(() => { if (!gone) start(); }, RE.reduced ? 0 : 420);
      return { stop() { gone = true; clearTimeout(timer); scr.removeEventListener('scroll', pinned); V?.dispose(); V = null; }, go(a) { if (String(a).toUpperCase() !== code(S) && take(a)) { kind = sto(here().s).fam; all(); center(); push(); } } };
    }
    return { g: 'g-basalt', t: 'Room viewer', h, init };
  };
  RE.rooms = ROOMS;
})();
