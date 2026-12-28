/* صفحة التعريف: نفس مشغل الدروس الحقيقي، ومسار يتبع أرقام مسألة وحدة */
(() => {
  const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* يشتغل لما يظهر، ويوقف لما يختفي */
  const live = (el, make) => { let p = null, user = false; el.addEventListener('click', () => user = true); new IntersectionObserver(x => { const on = x[0].isIntersecting; if (on && !p) p = make(); if (!p?.cur) return; if (on && !user) p.cur.play(); else if (!on) p.cur.pause(); }, { threshold: .35 }).observe(el); };
  live($('heroBoard'), () => ({ cur: new Player($('heroBoard'), Compile.compile(DEMOS[0]), { s: 2, b: 0 }) }));
  const box = { cur: null }, tab = (i, play) => { $('dTabs').innerHTML = [1, 2].map(k => `<button role="tab" data-d="${k}" aria-selected="${k === i}" class="${k === i ? 'on' : ''}">${esc(DEMOS[k].title)}<small>${esc(DEMOS[k].sort)}</small></button>`).join(''); $('dFull').href = 'app#demo-' + i; box.cur?.destroy(); box.cur = new Player($('demoBoard'), Compile.compile(DEMOS[i]), { s: 1, b: 0 }); if (play) box.cur.play(); };
  tab(1); $('dTabs').onclick = e => { const b = e.target.closest('[data-d]'); if (b) tab(+b.dataset.d, true); }; live($('demoBoard'), () => box);
  $('eq').innerHTML = K('Q^* = \\sqrt{\\dfrac{2 \\times \\htmlClass{tD}{1{,}200} \\times \\htmlClass{tS}{50}}{\\htmlClass{tH}{3}}}', 1); $('res').innerHTML = K('\\htmlClass{tQ}{Q^* = 200}') + ' <span dir="rtl">وحدة</span>';
  for (const k of 'DSH') $('eq').querySelector('.t' + k).dataset.t = k;
  $('lq').onsubmit = e => { e.preventDefault(); location.href = 'app#laws?' + encodeURIComponent(e.target.q.value.trim()); };
  /* المسار: خط لكل رقم، من مكانه في مرحلة إلى مكانه في اللي بعدها */
  const W = $('walk'), S = W.querySelector('svg'), st = [...W.querySelectorAll('.st')]; let segs = [], seen = 0;
  const draw = () => {
    const o = W.getBoundingClientRect(), box = i => st[i].lastElementChild.getBoundingClientRect(), at = (i, k) => st[i].querySelector(`[data-t="${k}"]`).getBoundingClientRect(); segs = [];
    for (let i = 0; i < 2; i++) 'DSH'.split('').forEach((k, n) => { const a = at(i, k), b = at(i + 1, k), y0 = box(i).bottom, y1 = box(i + 1).top, low = i === 1 && k === 'H', lane = y1 - 8 - n * 6, ax = a.x + a.width / 2, bx = b.x + b.width / 2, R = $('eq').querySelector('.base:last-child').getBoundingClientRect().right + 14; segs.push([i, low ? [[ax, a.bottom], [ax, lane], [R, lane], [R, b.y + b.height / 2], [b.right + 6, b.y + b.height / 2]] : i === 0 && a.bottom < y0 ? [[ax, y0], [ax, lane - 4], [bx, lane - 4], [bx, b.top]] : [[ax, a.bottom], [ax, lane], [bx, lane], [bx, b.top - (i ? 5 : 0)]]]); });
    if (innerWidth < 760) { const L = box(0).left; segs = segs.map(([i, p], n) => { const g = L - 5 - (n % 3) * 4, y0 = box(i).bottom, y1 = box(i + 1).top, k = n % 3, low = i === 1 && k === 2, hb = low && at(2, 'H'), d = y0 + 7 + k * 5, u = y1 - 8 - (2 - k) * 6, a = [p[0][0], y0], e = p.at(-1); return [i, low ? [a, [a[0], d], [g, d], [g, hb.bottom + 10], [hb.x + hb.width / 2, hb.bottom + 10], [hb.x + hb.width / 2, hb.bottom + 2]] : [a, [a[0], d], [g, d], [g, u], [e[0], u], e]]; }); }
    const e = $('eq').getBoundingClientRect(), r = box(3), q = $('res').querySelector('.tQ').getBoundingClientRect(), x = $('eq').querySelector('.base').getBoundingClientRect().x + 14, qx = q.x + q.width / 2; const gl = box(0).left - 7; segs.push([2, innerWidth < 760 ? [[x, e.bottom], [x, e.bottom + 10], [gl, e.bottom + 10], [gl, r.top - 12], [qx, r.top - 12], [qx, r.top]] : [[x, e.bottom], [x, r.top - 14], [qx, r.top - 14], [qx, r.top]]]);
    S.innerHTML = segs.map(([i, p]) => { const z = p.map(c => [(c[0] - o.x).toFixed(1), (c[1] - o.y).toFixed(1)]), [x, y] = z.at(-1).map(Number), side = p.at(-1)[1] === p.at(-2)[1], up = p.at(-1)[1] < p.at(-2)[1]; return `<g data-i="${i}" class="${i < seen ? 'on' : ''}"><path pathLength="1" d="M${z.map(c => c.join(' ')).join('L')}"/><circle cx="${z[0][0]}" cy="${z[0][1]}" r="3.5"/><path class="hd" d="${side ? `M${x + 6} ${y - 4}v8l-7 -4z` : up ? `M${x - 4} ${y + 6}h8l-4 -7z` : `M${x - 4} ${y - 6}h8l-4 7z`}"/></g>`; }).join('');
  };
  if (calm) seen = 9; else st.slice(1).forEach((s, i) => new IntersectionObserver((x, me) => { if (!x[0].isIntersecting) return; seen = Math.max(seen, i + 1); S.querySelectorAll('g').forEach(g => g.classList.toggle('on', +g.dataset.i < seen)); me.disconnect(); }, { threshold: .4 }).observe(s));
  new ResizeObserver(draw).observe(W); document.fonts?.ready.then(draw);
})();
