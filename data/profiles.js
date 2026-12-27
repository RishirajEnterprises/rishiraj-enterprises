/* Window and door sample library.
   Every design is a true cross-section in millimetres. The 3D model, the
   section drawing and the stone quantity are all worked out from it.
   x runs outward from the finished opening, z runs from the wall face (0) to the room. */
(function (root) {
  'use strict';
  const RE = root.RE = root.RE || {};
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- a small pen that draws a moulding -------------------------------- */
  function pen(x, z) {
    const s = []; let p = [x, z];
    const nrm = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
    const o = {
      s, at: () => p,
      l(x, z) { if (Math.hypot(x - p[0], z - p[1]) > 1e-4) { const q = [x, z], n = nrm(p, q); s.push({ a: p, b: q, na: n, nb: n }); p = q; } return o; },
      c(f, n = 12) { /* f(0..1) gives points on a smooth curve */ const e = 1e-3, N = t => { const a = f(Math.max(0, t - e)), b = f(Math.min(1, t + e)); return nrm(a, b); }; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; s.push({ a: f(t0), b: f(t1), na: N(t0), nb: N(t1), curve: 1 }); } p = f(1); return o; },
      /* S curve, soft at both ends */
      ogee(x, z, n = 16) { const [x0, z0] = p; return o.c(t => [x0 + (x - x0) * t, z0 + (z - z0) * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI))], n); },
      /* quarter turns: round swells outward, cove scoops in */
      round(x, z, n = 10) { const [x0, z0] = p, dn = z < z0; return o.c(t => dn ? [x0 + (x - x0) * Math.sin(t * Math.PI / 2), z + (z0 - z) * Math.cos(t * Math.PI / 2)] : [x - (x - x0) * Math.cos(t * Math.PI / 2), z0 + (z - z0) * Math.sin(t * Math.PI / 2)], n); },
      cove(x, z, n = 10) { const [x0, z0] = p, dn = z < z0; return o.c(t => dn ? [x - (x - x0) * Math.cos(t * Math.PI / 2), z0 - (z0 - z) * Math.sin(t * Math.PI / 2)] : [x0 + (x - x0) * Math.sin(t * Math.PI / 2), z - (z - z0) * Math.cos(t * Math.PI / 2)], n); },
      /* a rounded rib (h above) or a flute (h below) back to the same level */
      bead(x, h, n = 12) { const [x0, z0] = p; return o.c(t => [x0 + (x - x0) * (1 - Math.cos(t * Math.PI)) / 2, z0 + h * Math.sin(t * Math.PI)], n); }
    };
    return o;
  }
  /* real stone never has a razor edge: ease every outside corner */
  function arris(s, r) {
    const out = []; for (let i = 0; i < s.length; i++) out.push({ ...s[i] });
    const res = []; for (let i = 0; i < out.length; i++) {
      const g = out[i], h = out[i + 1]; res.push(g); if (!h) break;
      const cr = g.nb[0] * h.na[1] - g.nb[1] * h.na[0], dt = g.nb[0] * h.na[0] + g.nb[1] * h.na[1];
      if (dt > .92 || cr > 0) continue; /* nearly flat, or an inside corner */
      const L1 = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]), L2 = Math.hypot(h.b[0] - h.a[0], h.b[1] - h.a[1]), q = Math.min(r, L1 * .4, L2 * .4);
      const u = [(g.a[0] - g.b[0]) / L1, (g.a[1] - g.b[1]) / L1], v = [(h.b[0] - h.a[0]) / L2, (h.b[1] - h.a[1]) / L2], c = g.b, A = [c[0] + u[0] * q, c[1] + u[1] * q], B = [c[0] + v[0] * q, c[1] + v[1] * q];
      g.b = A; h.a = B; const m = 4, f = t => { const k = 1 - t; return [k * k * A[0] + 2 * k * t * c[0] + t * t * B[0], k * k * A[1] + 2 * k * t * c[1] + t * t * B[1]]; }, N = t => { const x = g.nb[0] * (1 - t) + h.na[0] * t, z = g.nb[1] * (1 - t) + h.na[1] * t, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
      for (let k = 0; k < m; k++) res.push({ a: f(k / m), b: f((k + 1) / m), na: N(k / m), nb: N((k + 1) / m), curve: 1, ease: 1 });
    } return res;
  }

  /* ---- parts ------------------------------------------------------------- */
  /* zamline: the stone lining the reveal. edge(p, zf) finishes the front edge */
  const lining = (o, zf, edge) => { const p = pen(0, -o.D); if (edge) edge(p, zf); else p.l(0, zf).l(o.t, zf); p.l(o.t, 0); return { k: 'zamline', s: p.s, back: [[o.t, 0], [o.t, -o.D]] }; };
  const strip = (o, x0, x1, z0, draw, k = 'patti') => { const p = pen(x0, z0); draw(p); p.l(x1, z0); return { k, s: p.s, back: [[x1, z0], [x0, z0]] }; };
  const lin4 = o => (p, zf) => p.l(0, zf - 4).l(4, zf).l(o.t, zf);
  const drop = o => cl(o.t * .5, 4, 11);

  /* ---- the designs ------------------------------------------------------- */
  const D = RE.sampleDesigns = [
    { id: 'ZL01', g: 'zamline', name: 'Plain zamline', line: 'Stone lining only, finished flush with the plaster.', min: 8, flat: 1, make: o => [lining(o, .6)] },
    { id: 'ZL02', g: 'zamline', name: 'Zamline, 4 mm chamfer', line: 'Lining stands 6 mm proud with one crisp 4 mm chamfer.', min: 8, flat: 1, make: o => [lining(o, 6, lin4(o))] },
    { id: 'ZL03', g: 'zamline', name: 'Zamline, chamfer both sides', line: 'The slab edge reads as a slim frame, chamfered on both corners.', min: 15, flat: 1, make: o => [lining(o, 14, (p, z) => p.l(0, z - 4).l(4, z).l(o.t - 4, z).l(o.t, z - 4))] },
    { id: 'ZL04', g: 'zamline', name: 'Zamline, half round', line: 'A full bullnose nosing. Soft on hands and curtains.', min: 15, flat: 0, make: o => [lining(o, 18, (p, z) => { const r = o.t / 2; p.l(0, z - r).c(t => [r - r * Math.cos(t * Math.PI), z - r + r * Math.sin(t * Math.PI)], 18); })] },
    { id: 'ZL05', g: 'zamline', name: 'Zamline, 22 mm chamfer', line: 'A broad splay opens the reveal and lets more light in.', min: 15, flat: 1, make: o => [lining(o, 12, (p, z) => { const k = o.t - 5; p.l(0, z - Math.sqrt(Math.max(9, 484 - k * k))).l(k, z).l(o.t, z); })] },

    { id: 'FP01', g: 'patti', name: 'Plain patti', line: 'A flat strip around the opening, flush with the zamline.', min: 8, flat: 1, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => p.l(o.t, o.t).l(o.t + o.W, o.t))] },
    { id: 'FP02', g: 'patti', name: 'Patti, 4 mm chamfer one side', line: 'Plain strip with the outer corner taken off at 4 mm.', min: 8, flat: 1, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => p.l(o.t, o.t).l(o.t + o.W - 4, o.t).l(o.t + o.W, o.t - 4))] },
    { id: 'FP03', g: 'patti', name: 'Patti, 4 mm chamfer both sides', line: 'Both corners chamfered, so the strip reads as its own piece.', min: 8, flat: 1, make: o => [lining(o, o.t, lin4(o)), strip(o, o.t, o.t + o.W, 0, p => p.l(o.t, o.t - 4).l(o.t + 4, o.t).l(o.t + o.W - 4, o.t).l(o.t + o.W, o.t - 4))] },
    { id: 'FP04', g: 'patti', name: 'Plain patti, L groove', line: 'A 6 mm L groove draws a shadow line between zamline and frame.', min: 10, flat: 1, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const g = Math.min(6, o.t * .5); p.l(o.t, o.t - g).l(o.t + g, o.t - g).l(o.t + g, o.t).l(o.t + o.W, o.t); })] },
    { id: 'FP05', g: 'patti', name: 'L groove, 4 mm chamfers', line: 'The L groove with 4 mm chamfers on the zamline and the outer edge.', min: 10, flat: 1, make: o => [lining(o, o.t, lin4(o)), strip(o, o.t, o.t + o.W, 0, p => { const g = Math.min(6, o.t * .5); p.l(o.t, o.t - g).l(o.t + g, o.t - g).l(o.t + g, o.t).l(o.t + o.W - 4, o.t).l(o.t + o.W, o.t - 4); })] },
    { id: 'FP06', g: 'patti', name: 'Patti, 22 mm chamfer', line: 'A wide 22 mm bevel thins the frame down to the wall.', min: 15, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => p.l(o.t, o.t).l(o.t + o.W - 22, o.t).l(o.t + o.W, o.t - drop(o)))] },
    { id: 'FP07', g: 'patti', name: '22 mm chamfer, chamfered outer edge', line: 'The 22 mm bevel with a second small chamfer at the wall.', min: 15, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const g = Math.min(6, o.t * .4), d = drop(o) * .8; p.l(o.t, o.t - g).l(o.t + g, o.t - g).l(o.t + g, o.t).l(o.t + o.W - 26, o.t).l(o.t + o.W - 4, o.t - d).l(o.t + o.W, o.t - d - 4); })] },
    { id: 'FP08', g: 'patti', name: '22 mm chamfer on zamline, grooved patti', line: 'Splayed zamline, shadow groove, plain strip. A site favourite.', min: 15, flat: 1, make: o => [lining(o, o.t + 3, (p, z) => { const k = o.t - 4; p.l(0, z - Math.sqrt(Math.max(9, 484 - k * k))).l(k, z).l(o.t, z); }), strip(o, o.t, o.t + o.W, 0, p => { p.l(o.t, o.t - 6).l(o.t + 5, o.t - 6).l(o.t + 5, o.t).l(o.t + o.W, o.t); })] },
    { id: 'FP09', g: 'patti', name: '45° mitred edge', line: 'Zamline and patti meet at a 45° mitre, so it looks cut from one block.', min: 8, flat: 1, make: o => [{ k: 'zamline', s: pen(0, -o.D).l(0, o.t - .25).l(.25, o.t - .5).s, back: [[o.t, 0], [o.t, -o.D]] }, { k: 'patti', s: pen(0.25, o.t - .5).l(.5, o.t).l(o.W, o.t).l(o.W, 0).s, back: [[o.W, 0], [o.t, 0]] }] },
    { id: 'FP10', g: 'patti', name: 'Patti, half round edge', line: 'Outer edge rolled over in one soft radius.', min: 15, flat: 0, make: o => [lining(o, o.t, (p, z) => p.l(0, z - 5).round(5, z).l(o.t, z)), strip(o, o.t, o.t + o.W, 0, p => { const r = o.t * .8; p.l(o.t, o.t).l(o.t + o.W - r, o.t).round(o.t + o.W, o.t - r, 14); })] },

    { id: 'DP01', g: 'double', name: 'Double patti, stepped', line: 'A narrow strip laid over a wide one. Two clean steps.', min: 10, flat: 1, make: o => two(o) },
    { id: 'DP02', g: 'double', name: 'Double patti, V groove', line: 'Two strips side by side with a V groove running between them.', min: 10, flat: 1, make: o => { const m = o.t + o.W * .5; return [lining(o, o.t), strip(o, o.t, m, 0, p => p.l(o.t, o.t).l(m - 5, o.t).l(m, o.t - 5)), strip(o, m, o.t + o.W, 0, p => p.l(m, o.t - 5).l(m + 5, o.t).l(o.t + o.W, o.t))]; } },
    { id: 'DP03', g: 'double', name: 'Double patti, square groove', line: 'Two strips with a square shadow gap between.', min: 10, flat: 1, make: o => { const m = o.t + o.W * .5, g = 6; return [lining(o, o.t), strip(o, o.t, m, 0, p => p.l(o.t, o.t).l(m, o.t)), strip(o, m, o.t + o.W, 0, p => p.l(m, o.t - g).l(m + g, o.t - g).l(m + g, o.t).l(o.t + o.W, o.t))]; } },
    { id: 'DP04', g: 'double', name: 'Double patti, 4 mm chamfers', line: 'The stepped pair with every front corner chamfered.', min: 10, flat: 1, make: o => two(o, 4) },
    { id: 'DP05', g: 'double', name: 'Double patti, 22 mm chamfer', line: 'Stepped pair finishing in a broad bevel at the wall.', min: 15, flat: 0, make: o => two(o, 4, 22) },
    { id: 'DP06', g: 'double', name: 'Double patti, V groove and L groove', line: 'Two shadow lines: V between the strips, L at the zamline.', min: 10, flat: 1, make: o => { const m = o.t + o.W * .55, g = Math.min(6, o.t * .5); return [lining(o, o.t, lin4(o)), strip(o, o.t, m, 0, p => p.l(o.t, o.t - g).l(o.t + g, o.t - g).l(o.t + g, o.t).l(m - 5, o.t).l(m, o.t - 5)), strip(o, m, o.t + o.W, 0, p => p.l(m, o.t - 5).l(m + 5, o.t).l(o.t + o.W - 4, o.t).l(o.t + o.W, o.t - 4))]; } },

    { id: 'ML01', g: 'moulding', name: 'Half moulding', line: 'Flat inside, a single ogee sweeping down to the wall.', min: 18, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const h = o.t + o.W * .5, e = o.t + o.W; p.l(o.t, o.t).l(h, o.t).l(h, o.t - 2.5).ogee(e - 3, o.t - drop(o)).l(e, o.t - drop(o)); })] },
    { id: 'ML02', g: 'moulding', name: 'Full moulding', line: 'Bead, ogee and fillet across the whole strip.', min: 18, flat: 0, make: o => [lining(o, o.t, lin4(o)), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, d = drop(o); p.l(a, z - 4).l(a + 3, z - 4).bead(a + 3 + w * .1, 4).l(a + w * .16, z - 4).ogee(a + w * .5, z - d + 1).l(a + w * .5, z - d - 1).l(a + w * .62, z - d - 1).cove(a + w * .76, z - 2.5).l(a + w * .78, z - 2.5).l(a + w * .78, z).l(a + w - 3, z).round(a + w, z - 3); })] },
    { id: 'ML03', g: 'moulding', name: 'Soft wave moulding', line: 'A shallow hollow rolling into a flat. Looks best in white marble.', min: 16, flat: 0, make: o => [lining(o, o.t + 4, (p, z) => p.l(0, z - 3).round(3, z).l(o.t - 3, z).round(o.t, z - 3)), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, d = drop(o) * .7; p.l(a, z - 5).round(a + 6, z).l(a + w * .3, z).ogee(a + w * .56, z - d, 18).ogee(a + w * .74, z - d * .45, 14).l(a + w - 7, z - d * .45).round(a + w, z - d * .45 - 7); })] },
    { id: 'ML04', g: 'moulding', name: '22 mm chamfer, recessed moulding', line: 'A moulding sunk into the strip, with a 22 mm bevel outside it.', min: 18, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, r0 = a + 12, r1 = a + w - 32, d = Math.min(6, z * .35); p.l(a, z).l(r0, z).l(r0, z - 1.5).ogee(r0 + (r1 - r0) * .34, z - d).l(r1 - (r1 - r0) * .34, z - d).ogee(r1, z - 1.5).l(r1, z).l(a + w - 22, z).l(a + w, z - drop(o)); })] },
    { id: 'ML05', g: 'moulding', name: 'Recessed panel', line: 'A flat channel sunk between two borders.', min: 15, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, b = Math.min(18, w * .2), d = Math.min(6, z * .35); p.l(a, z).l(a + b, z).l(a + b + 3, z - d).l(a + w - b - 3, z - d).l(a + w - b, z).l(a + w, z); })] },
    { id: 'ML06', g: 'moulding', name: 'Reeded', line: 'Even convex ribs between two flat borders.', min: 18, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, b = 12, n = Math.max(3, Math.round((w - 2 * b) / 14)), s = (w - 2 * b) / n; p.l(a, z).l(a + b, z).l(a + b, z - 5); for (let i = 1; i <= n; i++) p.bead(a + b + s * i, 5, 10); p.l(a + w - b, z).l(a + w, z); })] },
    { id: 'ML07', g: 'moulding', name: 'Fluted', line: 'Scooped flutes, the classical column detail laid flat.', min: 18, flat: 0, make: o => [lining(o, o.t), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, b = 13, n = Math.max(3, Math.round((w - 2 * b) / 17)), s = (w - 2 * b) / n; p.l(a, z).l(a + b + 2, z); for (let i = 1; i <= n; i++) { p.bead(a + b + s * i - 2, -5.5, 10); p.l(a + b + s * i + 2, z); } p.l(a + w, z); })] },
    { id: 'ML08', g: 'moulding', name: 'Moulding, double side', line: 'The same ogee on both edges, with a flat centre.', min: 18, flat: 0, make: o => [lining(o, o.t - 5), strip(o, o.t, o.t + o.W, 0, p => { const a = o.t, w = o.W, z = o.t, d = drop(o) * .8; p.l(a, z - d).l(a + 3, z - d).ogee(a + w * .3, z - 2.5).l(a + w * .3, z).l(a + w * .7, z).l(a + w * .7, z - 2.5).ogee(a + w - 3, z - d).l(a + w, z - d); })] },
    { id: 'ML09', g: 'moulding', name: 'Built-up architrave', line: 'A beaded band over a moulded strip, for tall doors and lobbies.', min: 18, flat: 0, make: o => { const a = o.t, w = o.W, z = o.t, m = a + w * .66; return [lining(o, z - 3, lin4(o)), strip(o, a, a + w, 0, p => { p.l(a, z - 7).l(a + 5, z - 7).l(a + 5, z).l(a + w * .3, z).l(a + w * .3, z - 2).ogee(m - 2, z - 8).l(m, z - 8).l(a + w, z - 8); }), strip(o, m, a + w, z - 8, p => { const f = z + z * .62; p.l(m, f - 9).cove(m + 7, f - 2).l(m + 8, f - 2).l(m + 8, f).l(a + w - 9, f).round(a + w, f - 9); }, 'band')]; } },
    { id: 'ML10', g: 'moulding', name: 'Half moulding, L groove', line: 'Shadow groove at the zamline, ogee at the wall.', min: 18, flat: 0, make: o => [lining(o, o.t, lin4(o)), strip(o, o.t, o.t + o.W, 0, p => { const g = 6, h = o.t + o.W * .52, e = o.t + o.W; p.l(o.t, o.t - g).l(o.t + g, o.t - g).l(o.t + g, o.t).l(h, o.t).l(h, o.t - 2.5).ogee(e - 3, o.t - drop(o)).l(e, o.t - drop(o)); })] }
  ];
  function two(o, c = 0, big = 0) {
    const a = o.t, m = a + o.W * .56, e = a + o.W, t = o.t, f = t * 2;
    return [lining(o, f, c ? lin4(o) : null), strip(o, a, e, 0, p => { p.l(a, t).l(m, t); if (big) p.l(e - big, t).l(e, t - drop(o)); else if (c) p.l(e - c, t).l(e, t - c); else p.l(e, t); }),
      strip(o, a, m, t, p => { p.l(a, f); if (c) p.l(m - c, f).l(m, f - c); else p.l(m, f); }, 'band')];
  }
  RE.sampleGroups = [['zamline', 'Zamline only'], ['patti', 'Zamline and frame patti'], ['double', 'Double patti'], ['moulding', 'Mouldings']];

  /* returns ready parts for a design. o: { t thickness, W patti width, D zamline depth } */
  RE.sampleParts = (id, o) => D.find(d => d.id === id).make(o).map(p => ({ ...p, s: arris(p.s, o.t < 12 ? .55 : .9) }));
  RE.samplePoly = p => { const l = p.s.map(g => g.a); l.push(p.s[p.s.length - 1].b); return l.concat(p.back.filter((q, i) => Math.hypot(q[0] - l[l.length - 1][0], q[1] - l[l.length - 1][1]) > .01 || i)); };
  RE.sampleReach = parts => Math.max(...parts.flatMap(p => p.s.map(g => Math.max(g.a[0], g.b[0]))));
  RE.sampleFront = parts => Math.max(...parts.flatMap(p => p.s.map(g => Math.max(g.a[1], g.b[1]))));
})(typeof window !== 'undefined' ? window : globalThis);
