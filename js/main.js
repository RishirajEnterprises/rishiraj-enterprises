/* Start-up. Each feature is isolated so one failure cannot take the page down. */
(() => {
  'use strict';
  const run = (n, f) => { try { f(); } catch (e) { console.error('[Rishiraj] ' + n, e); } }, { $, reduced } = RE;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  run('core', RE.initCore); run('sheets', RE.initSheets);
  const load = $('#loader'), pct = $('.pct', load); let shown = 0, goal = 0, open = false; const deep = location.hash.slice(1);
  /* the drawing of the wordmark plays on the first visit. coming back to the page in the same sitting goes straight in */
  let back = false; try { back = sessionStorage.getItem('re-in') === '1'; sessionStorage.setItem('re-in', '1'); } catch { }
  const tick = () => { if (open) return; shown += (goal - shown) * .14; if (goal - shown < .6) shown = goal; pct.textContent = Math.round(shown); requestAnimationFrame(tick); }; tick();
  const enter = () => { if (open) return; open = true; pct.textContent = 100; load.classList.add('full'); setTimeout(() => { load.classList.add('done'); RE.film.play = true; }, reduced ? 0 : 260); };
  $('button', load).addEventListener('click', enter);
  /* the sections are set up one at a time with a breath between them, so the opening drawing never stutters on a slow phone */
  const film = RE.film.preload(p => { goal = p * 100; }), rest = () => new Promise(r => setTimeout(r));
  const JOBS = [['film', RE.film.init], ['home', RE.initHome], ['stone', RE.initStone], ['plan', RE.initPlan], ['works', RE.initWorks], ['samples', RE.initSamples], ['tools', RE.initTools], ['contact', RE.initContact], ['dusk', RE.film.dusk], ['cinema', RE.film.cinema], ['explorer', RE.initExplorer], ['reveal', () => RE.reveal()]];
  const built = (async () => { let t = performance.now(); for (const [n, f] of JOBS) { run(n, f); if (performance.now() - t > 12) { await rest(); t = performance.now(); } } })();
  built.then(() => {
    /* a visitor who pressed Start a project on one of the stand-alone pages arrives with the form already begun */
    try { const a = JSON.parse(sessionStorage.getItem('re-ask') || 'null'); sessionStorage.removeItem('re-ask'); if (a) { const s = $('#f-service'), m = $('#f-message'); if ([...s.options].some(o => o.value === a.service)) s.value = a.service; if (a.message) m.value = a.message; } } catch { }
    if (deep) { if (RE.route(deep)) { enter(); RE.boot(); } else { const e = document.getElementById(deep), tidy = () => { if (RE.clean) try { history.replaceState(null, '', '/' + location.search); } catch { } }; if (e && deep !== 'home') { enter(); setTimeout(() => { RE.jump(e); tidy(); }, 60); } else tidy(); } }
  });
  Promise.all([film, built]).then(() => setTimeout(enter, reduced || back ? 0 : Math.max(0, 1150 - performance.now()))); setTimeout(enter, 9000);
  /* when everything has settled, and only on a good connection, the 3D library is fetched quietly so the house and the sample studio open without a wait */
  const net = navigator.connection; if (!net?.saveData && (!net?.effectiveType || net.effectiveType === '4g')) addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { if (window.THREE) return; const l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = 'js/vendor/three.min.js'; document.head.append(l); }), 5000));
  RE.keepClose?.();
  console.log('%cRishiraj Enterprises', 'font:300 26px Jost;color:#ff6a06'); console.log('We draw our code with the same care as our plans. Try the Konami code, or tap the wordmark three times.');
})();
