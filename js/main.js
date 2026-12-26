/* Start-up. Each feature is isolated so one failure cannot take the page down. */
(() => {
  'use strict';
  const run = (n, f) => { try { f(); } catch (e) { console.error('[Rishiraj] ' + n, e); } }, { $, reduced } = RE;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  run('core', RE.initCore); run('sheets', RE.initSheets);
  const load = $('#loader'), pct = $('.pct', load); let shown = 0, goal = 0, open = false; const deep = location.hash.slice(1);
  const tick = () => { if (open) return; shown += (goal - shown) * .14; if (goal - shown < .6) shown = goal; pct.textContent = Math.round(shown); requestAnimationFrame(tick); }; tick();
  const enter = () => { if (open) return; open = true; pct.textContent = 100; load.classList.add('full'); setTimeout(() => { load.classList.add('done'); RE.film.play = true; }, reduced ? 0 : 420); };
  $('button', load).addEventListener('click', enter);
  RE.film.preload(p => { goal = p * 100; }).then(() => setTimeout(enter, reduced ? 0 : Math.max(0, 1900 - performance.now()))); setTimeout(enter, 9000);
  run('film', RE.film.init); run('home', RE.initHome); run('stone', RE.initStone); run('plan', RE.initPlan); run('works', RE.initWorks); run('samples', RE.initSamples); run('tools', RE.initTools); run('contact', RE.initContact); run('dusk', RE.film.dusk); run('cinema', RE.film.cinema); run('explorer', RE.initExplorer); run('reveal', () => RE.reveal());
  if (deep) { if (RE.route(deep)) RE.boot(); else { const e = document.getElementById(deep); if (e && deep !== 'home') { enter(); setTimeout(() => RE.scrollTo(e, { d: .01 }), 60); } } }
  console.log('%cRishiraj Enterprises', 'font:300 26px Jost;color:#ff6a06'); console.log('We draw our code with the same care as our plans. Try the Konami code, or tap the wordmark three times.');
})();
