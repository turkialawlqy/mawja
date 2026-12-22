'use strict';
{
const $ = (s) => document.querySelector(s), t = D.t;

// --- which system
const ua = navigator.userAgent, pf = (navigator.userAgentData && navigator.userAgentData.platform) || '';
const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const os = phone ? '' : /Win/i.test(pf + ua) ? 'win' : /Mac/i.test(pf + ua) ? 'mac' : /Linux|X11/i.test(pf + ua) ? 'linux' : '';
const big = $('#big'), set = (icon, a, b) => { big.innerHTML = D.icon[icon] + '<span><b></b><small></small></span>'; big.querySelector('b').textContent = a; big.querySelector('small').textContent = b; };
if (phone) {
  set('mac', t.phone, t.phone2);
  big.href = location.href;
  big.addEventListener('click', async (e) => {
    e.preventDefault();
    const url = location.href.split('#')[0];
    try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); big.querySelector('small').textContent = t.copied; } } catch { /* closed */ }
  });
} else if (os && D.ready[os]) {
  set(os, t.get[os], `${t.v} ${D.ver} · ${D.size[os]} · ${t.free}`);
  big.href = os === 'linux' && /Fedora|SUSE|Red Hat/i.test(ua) ? D.rpm : D.files[os];
  big.setAttribute('download', '');
} else if (os) set(os, t.soon, t.soon2);
if (os) { const c = $(`[data-os=${os}]`); c.classList.add('mine'); $('#os').prepend(c); }
for (const k of ['win', 'linux', 'mac']) if (k !== os && D.ready[k]) { const a = document.createElement('a'); a.href = '#download'; a.textContent = t[k]; $('#also').prepend(a); }

// --- one connection against many (an illustration with fixed numbers)
const MB = 100, EACH = 2.5, LINE = 40, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const one = $('.one i'), many = $('#many'), conn = $('#conn');
let start = 0, raf = 0;
function lanes() {
  const n = +conn.value;
  $('#cn').textContent = n;
  many.replaceChildren(...Array.from({ length: n }, () => document.createElement('i')));
}
function draw(s) {
  const n = +conn.value, v = Math.min(n * EACH, LINE), a = MB / EACH, b = MB / v;
  one.style.setProperty('--p', Math.min(1, s / a));
  // parts do not run level; the early ones hand over to the late ones
  [...many.children].forEach((c, i) => c.style.setProperty('--p', Math.min(1, s / b * (1 + .22 * Math.sin(i * 2.4) * Math.max(0, 1 - s / b)))));
  $('#t1').textContent = `${Math.min(a, s).toFixed(1)} ${t.sec}`;
  $('#t2').textContent = `${Math.min(b, s).toFixed(1)} ${t.sec}`;
  return s < a;
}
function run() {
  cancelAnimationFrame(raf); lanes();
  if (still) { draw(1e3); return; }
  start = performance.now();
  const f = (now) => { if (draw((now - start) / 1000 * 4)) raf = requestAnimationFrame(f); };
  raf = requestAnimationFrame(f);
}
lanes(); draw(1e3);
conn.addEventListener('input', () => { cancelAnimationFrame(raf); lanes(); draw(1e3); });
conn.addEventListener('change', run);
$('#again').addEventListener('click', run);
if (!still && 'IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .6 }); io.observe($('#race')); }

// --- looks
const tabs = [...document.querySelectorAll('.pick button')];
tabs.forEach((b, i) => {
  b.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', x === b));
    $('#lookImg').src = `${D.up}img/${b.dataset.k}-${D.lang}.webp`;
    $('#look').setAttribute('aria-labelledby', b.id);
  });
  b.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { const n = tabs[(i + (document.dir === 'rtl' ? -step : step) + 3) % 3]; n.focus(); n.click(); }
  });
});
}
