{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const PHONE = '862-385-6423';
const form = $('#form');

/* Damage picker: the drawing, the buttons beside it and the form checkboxes share one state. */
const boxes = $$('input[name=zone]');
function paint() {
  const on = boxes.filter(b => b.checked).map(b => b.value);
  $$('.zone').forEach(z => z.classList.toggle('on', on.includes(z.dataset.z)));
  $$('#zones button').forEach(b => b.setAttribute('aria-pressed', on.includes(b.textContent)));
  $('#picked').textContent = on.length ? on.join(', ') : 'Nothing marked yet';
}
function flip(name) { const b = boxes.find(b => b.value === name); b.checked = !b.checked; stale(); paint(); }
$$('.zone').forEach(z => z.addEventListener('click', () => flip(z.dataset.z)));
$$('#zones button').forEach(b => b.addEventListener('click', () => flip(b.textContent)));
boxes.forEach(b => b.addEventListener('change', paint));

$$('#asks a').forEach(a => a.addEventListener('click', () => {
  $$('input[name=service]').forEach(r => { r.checked = r.value === a.dataset.s; }); stale();
}));

/* Any edit after the message is written makes it out of date, so hide it. */
function stale() { $('#out').hidden = true; }
form.addEventListener('input', e => { stale(); e.target.removeAttribute('aria-invalid'); if (e.target.id !== 'vin') e.target.removeAttribute('aria-describedby'); else e.target.setAttribute('aria-describedby', 'vinh'); $('#err').textContent = ''; });

function message() {
  const v = id => $('#' + id).value.trim();
  const service = form.elements.service.value, zones = boxes.filter(b => b.checked).map(b => b.value).join(', ');
  return ['Hi, I\'d like a quote.', service && 'Need: ' + service, 'Car: ' + v('year') + ' ' + v('model'),
    'Location: ' + v('town'), zones && 'Damaged areas: ' + zones, v('story') && 'Details: ' + v('story'),
    v('vin') && 'VIN: ' + v('vin').toUpperCase()].filter(Boolean).join('\n');
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const vin = $('#vin').value.trim();
  const checks = [['#model', $('#model').value, 'Choose the model.'],
    ['#year', /^20\d\d$/.test($('#year').value.trim()), 'Enter the year with four digits, like 2022.'],
    ['#town', $('#town').value.trim(), 'Enter the town where the car is.'],
    ['#vin', !vin || /^[A-HJ-NPR-Z0-9]{17}$/i.test(vin), 'Check the VIN. It has 17 letters and numbers, and never I, O or Q. You can also leave it blank.'],
    ['#agree', $('#agree').checked, 'Tick the box to agree before you continue.']];
  $$('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
  const bad = checks.find(c => !c[1]);
  $('#err').textContent = bad ? bad[2] : '';
  if (bad) { $(bad[0]).setAttribute('aria-invalid', 'true'); $(bad[0]).setAttribute('aria-describedby', bad[0] === '#vin' ? 'err vinh' : 'err'); $(bad[0]).focus(); return; }
  const text = message();
  $('#msg').textContent = text;
  $('#sms').href = 'sms:+18623856423?&body=' + encodeURIComponent(text);
  $('#copied').textContent = 'Send it to ' + PHONE + ' and add your photos.';
  $('#out').hidden = false; $('#out').focus();
});
$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#msg').textContent); $('#copied').textContent = 'Copied. Paste it in a text to ' + PHONE + ' and add your photos.'; }
  catch { getSelection().selectAllChildren($('#msg')); $('#copied').textContent = 'The message is selected. Copy it and text it to ' + PHONE + '.'; }
});

/* Policy links open the policy they point at. */
function openPolicy() { const d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', () => { const d = $(a.getAttribute('href')); if (d && d.tagName === 'DETAILS') d.open = true; }));
addEventListener('hashchange', openPolicy); openPolicy();

/* Entrances. Without script or IntersectionObserver everything is simply visible. */
if ('IntersectionObserver' in self) {
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.pitch>*,main>section:not(.hero) h2,.trio>*,.jobs li,.jobs .in,.first p,.nest,.where .shell,.asks>*,.how li,.qside p,form,.faq details,.policies details,.close,.foot>*').forEach(el => {
    if (el.closest('.nest') && !el.matches('.nest')) return;
    if (el.closest('form') && !el.matches('form')) return;
    el.classList.add('rv'); el.style.setProperty('--d', Math.min([...el.parentNode.children].indexOf(el), 5) * 70 + 'ms'); seen.observe(el);
  });
}

paint();
}
