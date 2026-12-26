/* Enquiry form, contact details, opening hours */
(() => {
  'use strict';
  const { $, $$, esc } = RE;
  RE.enquire = ({ service, message }) => { RE.closeSheet?.(true); const s = $('#f-service'), m = $('#f-message'); if (service && [...s.options].some(o => o.value === service)) s.value = service; if (message) m.value = message; RE.scrollTo('#form', { offset: -90 }); RE.toast('Added to your message below'); setTimeout(() => $('#f-name').focus({ preventScroll: true }), RE.reduced ? 0 : 1500); };

  RE.initContact = () => {
    const S = RE.site, f = $('#form'), say = $('.form-say'); $('#f-service').innerHTML = `<option value="" disabled selected>Select a service</option>${RE.services.map(s => `<option>${esc(s.name)}</option>`).join('')}<option>General consultation</option>`;
    const rule = { name: v => v.trim().length >= 2, email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), service: v => !!v, message: v => v.trim().length >= 10 }, box = n => { const e = f.elements[n]; return e.closest('.two') ? e.parentNode : e.closest('.f'); };
    const check = n => { const e = f.elements[n], ok = rule[n](e.value); box(n).classList.toggle('bad', !ok); ok ? e.removeAttribute('aria-invalid') : e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', 'e-' + n); return ok; };
    Object.keys(rule).forEach(n => { f.elements[n].addEventListener('input', () => { if (box(n).classList.contains('bad')) check(n); }); f.elements[n].addEventListener('blur', () => { if (f.elements[n].value) check(n); }); });
    f.addEventListener('submit', async e => {
      e.preventDefault(); const bad = Object.keys(rule).filter(n => !check(n)); if (bad.length) { say.textContent = 'Please check the highlighted fields.'; f.elements[bad[0]].focus(); return; } if (f.elements._honey.value) { f.reset(); return; }
      const b = $('button[type=submit]', f); b.disabled = true; b.textContent = 'Sending…'; say.textContent = '';
      try { const data = Object.fromEntries(new FormData(f)); delete data._honey; const r = await fetch(f.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json', Accept: 'application/json' } }), out = await r.json(); if (!r.ok || String(out.success) !== 'true') throw 0; say.textContent = 'Thank you. We’ve received your message and will be in touch within one business day.'; f.reset(); tiles(); }
      catch { const d = f.elements, body = `Name: ${d.name.value}\nPhone: ${d.phone.value}\nService: ${d.service.value}\n\n${d.message.value}`; say.innerHTML = `The message could not be sent from here. <a style="text-decoration:underline" href="mailto:${S.emails[0]}?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(body)}">Send it by email instead</a>, or call ${S.phones[0].show}.`; }
      b.disabled = false; b.textContent = 'Send message';
    });
    /* small stone chips instead of paper confetti */
    function tiles() { if (RE.reduced) return; const c = ['#17120e', '#eeedea', '#b9ab93', '#ffd9bf']; for (let i = 0; i < 46; i++) { const s = document.createElement('i'), z = 7 + Math.random() * 13; s.style.cssText = `position:fixed;z-index:330;pointer-events:none;left:${Math.random() * 100}vw;top:-24px;width:${z}px;height:${z}px;background:${c[i % 4]}`; document.body.append(s); s.animate([{ transform: 'none' }, { transform: `translate(${Math.random() * 160 - 80}px,${innerHeight + 60}px) rotate(${Math.random() * 720 - 360}deg)` }], { duration: 1700 + Math.random() * 1500, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = () => s.remove(); } }

    $('.con-info').innerHTML = `<div class="ci"><h3>Call</h3>${S.phones.map(p => `<div><a href="tel:${p.tel}">${p.show}</a></div>`).join('')}</div><div class="ci"><h3>Write</h3>${S.emails.map(m => `<div><a href="mailto:${m}">${m}</a><button class="copy" type="button" data-copy="${m}">Copy</button></div>`).join('')}</div><div class="ci"><h3>Visit</h3><p class="h-s" style="font-family:var(--display)">Head office, Guwahati, Assam</p><a href="${S.map}" target="_blank" rel="noopener" class="link" style="font:550 1rem var(--text)">Get directions</a></div><div class="ci"><h3>Studio hours</h3><p class="h-s" style="font-family:var(--display)">${S.hours.text}</p></div>`;
    document.addEventListener('click', e => { const c = e.target.closest('[data-copy]'); if (c) RE.copy(c.dataset.copy, 'Email address copied'); });
    const now = () => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), g = k => p.find(x => x.type === k).value, d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), h = +g('hour') + g('minute') / 60, H = S.hours, open = H.days.includes(d) && h >= H.open && h < H.close, el = $('.open-now'), next = h < H.open && H.days.includes(d) ? 'today' : H.days.includes((d + 1) % 7) ? 'tomorrow' : 'on Monday'; el.style.setProperty('--c', open ? '#7ddc8a' : '#ffb27d'); el.textContent = open ? 'The studio is open now, until 6:30 PM' : `The studio opens ${next} at 10:00 AM`; }; now(); setInterval(now, 60000);
  };
})();
