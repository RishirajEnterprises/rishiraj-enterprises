/* Results as pictures. Draws a card with the same art and figures you see on the page,
   then hands it to the phone's share sheet. On a computer it opens a viewer to save or copy it. */
(() => {
  'use strict';
  const { $, $$, esc } = RE, J = (n, w = 300) => `${w} ${n}px Jost, 'Century Gothic', sans-serif`, K = (n, w = 400) => `${w} ${n}px "Hanken Grotesk", 'Segoe UI', sans-serif`;
  const INK = { blue: { bg: '#012d57', fg: '#eef6fd', mut: '#a9c6df', line: 'rgba(190,220,245,.3)', grid: 'rgba(150,200,240,.07)' }, basalt: { bg: '#131416', fg: '#f1efeb', mut: '#b0b1b3', line: 'rgba(241,239,235,.2)' } };

  RE.drawLogo = (g, x, y, w, c = '#ff6a06') => { const [bx, by, bw, bh] = RE.logo.box.split(' ').map(Number), s = w / bw; g.save(); g.translate(x - bx * s, y - by * s); g.scale(s, s); g.fillStyle = c; RE.logo.letters.forEach(d => g.fill(new Path2D(d), 'evenodd')); g.restore(); return bh * s; };

  /* a drawing on the page, as an image plus its lettering. lettering is set again on the card so the typeface stays right */
  RE.svgArt = async svg => {
    if (!svg) return null; const vb = svg.viewBox.baseVal, box = svg.getBoundingClientRect(), cl = svg.cloneNode(true), src = $$('*', svg), dst = $$('*', cl), text = [];
    src.forEach((e, i) => { const s = getComputedStyle(e), d = dst[i]; if (e.tagName === 'text') { const m = e.getScreenCTM(), k = Math.hypot(m.a, m.b), X = +e.getAttribute('x') || 0, Y = +e.getAttribute('y') || 0; text.push({ s: e.textContent, x: (m.a * X + m.c * Y + m.e - box.left) / box.width, y: (m.b * X + m.d * Y + m.f - box.top) / box.height, z: parseFloat(s.fontSize) * k / box.width, w: s.fontWeight, c: s.fill, a: s.textAnchor }); return; } if (!/^(path|rect|circle|ellipse|line|polygon|polyline)$/.test(e.tagName)) return; for (const p of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'fill-opacity', 'stroke-linejoin', 'stroke-linecap']) d.style.setProperty(p, s.getPropertyValue(p)); });
    $$('text', cl).forEach(t => t.remove()); cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('width', 1400); cl.setAttribute('height', 1400 * vb.height / vb.width); cl.removeAttribute('class');
    /* the box on the page can be wider than the drawing inside it, so work from the drawing itself */
    const ar = vb.width / vb.height, br = box.width / box.height, iw = br > ar ? box.height * ar : box.width, ih = iw / ar, ox = (box.width - iw) / 2, oy = (box.height - ih) / 2; text.forEach(t => { t.x = (t.x * box.width - ox) / iw; t.y = (t.y * box.height - oy) / ih; t.z = t.z * box.width / iw; });
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(cl)); await im.decode(); return { im, text, ar };
  };

  /* o: title, about[], art, photo, code, big[n, unit, line], head, rows[[label, value, small]], note, theme, name, text */
  RE.resultCard = async o => {
    await document.fonts?.ready; await Promise.all([J(60), J(200, 220), K(30), K(30, 600)].map(f => document.fonts?.load(f, 'A1').catch(() => { }))); const c = document.createElement('canvas'), W = 1080, P = 68, I = W - P * 2, T = INK[o.theme || 'blue']; let g = c.getContext('2d');
    const tx = (s, x, y, f, col = T.fg, al = 'left', sp = 0) => { g.font = f; g.fillStyle = col; g.textAlign = al; if ('letterSpacing' in g) g.letterSpacing = sp + 'px'; g.fillText(s, x, y); const w = g.measureText(s).width; if ('letterSpacing' in g) g.letterSpacing = '0px'; return w; };
    const wrap = (s, f, w) => { g.font = f; const out = []; let l = ''; for (const q of String(s).split(/\s+/)) { if (l && g.measureText(l + ' ' + q).width > w) { out.push(l); l = q; } else l = l ? l + ' ' + q : q; } if (l) out.push(l); return out; };
    const run = paint => {
      let y = P; if (paint) { g.fillStyle = T.bg; g.fillRect(0, 0, W, c.height); if (T.grid) { g.strokeStyle = T.grid; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= W; i += 54) { g.moveTo(i, 0); g.lineTo(i, c.height); } for (let i = 0; i <= c.height; i += 54) { g.moveTo(0, i); g.lineTo(W, i); } g.stroke(); } }
      if (o.photo) { const h = Math.round(W * o.photo.height / o.photo.width); if (paint) { g.drawImage(o.photo, 0, 0, W, h); } y = h + 58; }
      else { if (paint) RE.drawLogo(g, P, y, 250); if (paint) tx(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), W - P, y + 44, K(30), T.mut, 'right'); y += 132; }
      if (o.code) { g.font = `500 40px "Martian Mono", monospace`; const w = g.measureText(o.code).width + 48; if (paint) { g.fillStyle = '#ff6a06'; g.beginPath(); g.roundRect(P, y, w, 78, 12); g.fill(); tx(o.code, P + 24, y + 53, g.font, '#17120e'); } y += 78 + 26; }
      for (const l of wrap(o.title, J(o.code ? 58 : 66, 330), I)) { y += 62; if (paint) tx(l, P, y, J(o.code ? 58 : 66, 330), T.fg, 'left', -1.5); } y += 20;
      if (o.about?.length) { for (const l of wrap(o.about.join('  ·  '), K(33), I)) { y += 40; if (paint) tx(l, P, y, K(33), T.mut); } y += 22; }
      if (o.art) { let w = I, h = w / o.art.ar; if (h > 430) { h = 430; w = h * o.art.ar; } const x = P + (o.art.ar > 1.2 ? 0 : (I - w) / 2); y += 26; if (paint) { g.drawImage(o.art.im, x, y, w, h); for (const t of o.art.text) tx(t.s, x + t.x * w, y + t.y * h, K(Math.max(24, t.z * w), t.w), t.c, { middle: 'center', end: 'right' }[t.a] || 'left'); } y += h + 26; }
      if (o.big) { y += 168; if (paint) { let z = 210; g.font = J(56, 350); const u = g.measureText(o.big[1]).width + 34; do { z -= 6; g.font = J(z, 220); } while (z > 70 && g.measureText(o.big[0]).width * .97 > I - u); const w = tx(o.big[0], P - z * .04, y, J(z, 220), T.fg, 'left', -z * .045); tx(o.big[1], P + w + 16, y, J(56, 350)); } y += 14; if (o.big[2]) for (const l of wrap(o.big[2], K(36), I)) { y += 44; if (paint) tx(l, P, y, K(36), T.mut); } y += 34; }
      if (o.head) { y += 52; if (paint) tx(o.head, P, y, J(46, 380)); y += 24; }
      for (const [a, b, s] of o.rows || []) { if (paint) { g.fillStyle = T.line; g.fillRect(P, y, I, 2); } const wb = (g.font = K(39, 600), g.measureText(b).width), la = wrap(a, K(36), Math.max(260, I - wb - 40)), h = Math.max(la.length * 44, 46 + (s ? 42 : 0)) + 42; if (paint) { la.forEach((l, i) => tx(l, P, y + 56 + i * 44, K(36), T.mut)); tx(b, W - P, y + 56, K(39, 600), T.fg, 'right'); if (s) tx(s, W - P, y + 98, K(32), T.mut, 'right'); } y += h; }
      if (o.note) { const l = wrap(o.note, K(31), I - 56); y += 20; if (paint) { g.fillStyle = 'rgba(255,106,6,.17)'; g.strokeStyle = 'rgba(255,140,60,.6)'; g.lineWidth = 2; g.beginPath(); g.roundRect(P, y, I, l.length * 42 + 44, 14); g.fill(); g.stroke(); l.forEach((q, i) => tx(q, P + 28, y + 54 + i * 42, K(31))); } y += l.length * 42 + 60; }
      y += 34; if (paint) { g.fillStyle = '#ff6a06'; g.fillRect(0, y, W, 128); if (o.photo) RE.drawLogo(g, P, y + 38, 200, '#17120e'); else tx('Rishiraj Enterprises', P, y + 76, K(33, 600), '#17120e'); tx('rishiraj.co.in', W - P, y + 76, K(33, 600), '#17120e', 'right'); } return y + 128;
    };
    c.width = W; c.height = 10; const h = Math.ceil(run(false)); c.height = h; run(true); return { canvas: c, name: o.name, text: o.text };
  };

  const blobOf = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('picture')), 'image/jpeg', .93));
  /* make() returns { canvas, name, text }. mode 'save' skips the share sheet */
  RE.sharePicture = async (make, btn, mode) => {
    if (btn?.disabled) return; const lab = btn && (btn.querySelector('span') || btn), was = lab?.textContent; if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); lab.textContent = 'Drawing the picture…'; }
    try {
      const { canvas, name, text } = await make(), blob = await blobOf(canvas), file = new File([blob], name + '.jpg', { type: 'image/jpeg' }), touch = matchMedia('(pointer: coarse)').matches; let can = false; try { can = !!navigator.canShare?.({ files: [file] }); } catch { }
      if (touch && can && mode !== 'save') { try { await navigator.share({ files: [file], text }); return; } catch (e) { if (e.name === 'AbortError') return; can = false; } }
      if (mode === 'save' && !hosted) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); return RE.toast('Picture saved'); }
      RE.showPicture({ blob, file, name, text, can });
    } catch (e) { console.error('[Rishiraj] picture', e); RE.toast('The picture could not be drawn. Try once more.'); } finally { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); lab.textContent = was; } }
  };

  /* inside a hosted preview, saving goes through the viewer. on your own site the picture simply downloads */
  let hosted = null; try { window.claude?.use?.('downloads').then(d => { hosted = d; }).catch(() => { }); } catch { }
  RE.showPicture = ({ blob, file, name, text, can }) => {
    const b = $('#lightbox'), url = URL.createObjectURL(blob), n = name + '.jpg', back = document.activeElement, clip = !!(navigator.clipboard?.write && window.ClipboardItem);
    RE.fade(b, true); b.innerHTML = `<button class="sh-x" type="button">Close<b></b></button><div class="ss-paper"><img src="${url}" alt="${esc(name.replace(/-/g, ' '))}"></div><div class="acts ss-save">${can ? '<button class="btn btn-hot" type="button" data-p="share">Share</button>' : ''}<a class="btn ${can ? 'btn-line' : 'btn-hot'}" href="${url}" download="${n}">Save picture</a>${clip && !can ? '<button class="btn btn-line" type="button" data-p="copy">Copy picture</button>' : ''}<a class="btn btn-line" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">WhatsApp, text only</a></div>`; RE.lock();
    const shut = () => { RE.fade(b, false, () => { b.replaceChildren(); RE.unlock(); setTimeout(() => URL.revokeObjectURL(url), 5000); }); back?.focus?.({ preventScroll: true }); }; $('.sh-x', b).addEventListener('click', shut); $('.sh-x', b).focus();
    $('a[download]', b).addEventListener('click', e => { if (!hosted) return; e.preventDefault(); hosted.save({ filename: n, data: blob }).catch(() => RE.toast('Not saved. Press and hold the picture to keep it.')); });
    b.querySelector('[data-p="share"]')?.addEventListener('click', () => navigator.share({ files: [file], text }).catch(() => { }));
    b.querySelector('[data-p="copy"]')?.addEventListener('click', async () => { try { const im = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); const png = await new Promise(r => c.toBlob(r, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); RE.toast('Picture copied. Paste it into WhatsApp.'); } catch { RE.toast('Could not copy. Use Save picture.'); } });
  };
})();
