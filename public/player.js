/* السبورة: تعرض الخطوات لقطة لقطة. تقدر توقف، ترجع، وتضغط أي رقم وتعرف من وين جا. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const K = (t, d) => { try { return katex.renderToString(String(t), { displayMode: !!d, throwOnError: false, strict: false, trust: c => c.command === '\\htmlClass', output: 'html' }); } catch { return `<code>${esc(t)}</code>`; } };
/* نص فيه $رياضيات$ و**غامق** و[[قيمة محسوبة]] */
function rich(s, C) {
  s = String(s ?? '').replace(/\[!([\s\S]*?)!\]/g, (_, x) => x);
  return s.split(/(\$[^$\n]+\$)/).map(p => {
    const m = p.length > 2 && p[0] === '$' && p.at(-1) === '$';
    const val = (x, math) => { const v = C && Compile.look(C, x.trim()); return v ? math ? (typeof v.v === 'number' ? Engine.ntex(v.v, v.d) : `\\text{${v.v}}`) : `\u0001${typeof v.v === 'number' ? Engine.fmt(v.v, v.d) : v.v}\u0002` : '؟'; };
    if (m) return `<bdi class="m">${K(p.slice(1, -1).replace(/\[\[([^\[\]]+)\]\]/g, (_, x) => val(x, 1)))}</bdi>`;
    return esc(p.replace(/\[\[([^\[\]]+)\]\]/g, (_, x) => val(x))).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\u0001/g, '<bdi class="n">').replace(/\u0002/g, '</bdi>').replace(/\n/g, '<br>');
  }).join('');
}
const IC = { play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>', next: '<path d="M15 5l-7 7 7 7" class="s"/>', prev: '<path d="M9 5l7 7-7 7" class="s"/>', nx: '<path d="M17 5l-7 7 7 7M6 5v14" class="s"/>', pv: '<path d="M7 5l7 7-7 7M18 5v14" class="s"/>', re: '<path d="M5 12a7 7 0 1 0 2.3-5.2M5 4v4h4" class="s"/>' };
const ic = k => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${IC[k]}</svg>`;

function chartSVG(c, W, H) {
  const P = c.series.flatMap(s => s.pts), xs = P.map(p => p[0]).concat(c.marks.filter(m => m.x != null).map(m => m.x)), ys = P.map(p => p[1]).concat(c.marks.filter(m => m.y != null).map(m => m.y)), bar = c.series.some(s => s.type === 'bar');
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (bar || y0 >= 0 && y0 < y1 * .35) y0 = Math.min(0, y0); else y0 -= (y1 - y0) * .12 || 1; y1 += (y1 - y0) * .14 || 1;
  if (bar || c.cats) { x0 -= .6; x1 += .6; } if (x0 === x1) { x0--; x1++; }
  const st = (a, b, n) => { const r = (b - a) / n, m = 10 ** Math.floor(Math.log10(r)), f = r / m; return (f > 5 ? 10 : f > 2 ? 5 : f > 1 ? 2 : 1) * m; }, tk = (a, b, n) => { const s = st(a, b, n), o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) o.push(+v.toFixed(10)); return o; };
  const yt = tk(y0, y1, 5), L = 18 + Math.max(...yt.map(v => Engine.fmt(v).length)) * 8, R = 14, Tp = 26, Bt = 44, X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - Bt - (v - y0) / (y1 - y0) * (H - Bt - Tp), F = n => n.toFixed(1);
  let xt = c.cats ? c.cats.map((_, i) => i + 1) : tk(x0, x1, W < 480 ? 4 : 7); if (!c.cats && P.every(p => Number.isInteger(p[0])) && x1 - x0 < 12) xt = xt.filter(Number.isInteger);
  if (c.cats && c.cats.length > W / 60) xt = xt.filter((_, i) => i % Math.ceil(c.cats.length / (W / 60)) === 0);
  const col = i => `var(--s${i % 4})`, tx = (x, y, s, a = 'middle', cl = '') => `<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" class="${cl}">${esc(s)}</text>`;
  let o = `<g data-g="axes">${yt.map(v => `<line x1="${L}" x2="${W - R}" y1="${F(Y(v))}" y2="${F(Y(v))}" class="gr"/>${tx(L - 7, Y(v) + 4, Engine.fmt(v), 'end')}`).join('')}${xt.map(v => tx(X(v), H - Bt + 18, c.cats ? c.cats[v - 1] : Engine.fmt(v))).join('')}<path d="M${L} ${Tp - 8}V${H - Bt}H${W - R}" class="ax"/>${tx((L + W - R) / 2, H - 6, c.x.label || '', 'middle', 'lb')}${tx(L, 13, c.y.label || '', 'start', 'lb')}</g>`;
  c.series.forEach((s, i) => {
    const bw = Math.min(46, (W - L - R) / Math.max(2, s.pts.length) * .6);
    const pa = s.pts.map((p, j) => (j ? 'L' : 'M') + F(X(p[0])) + ' ' + F(Y(p[1]))).join('');
    o += `<g data-g="s${i}" style="--c:${col(i)}">` + (s.type === 'bar' ? s.pts.map((p, j) => `<rect x="${F(X(p[0]) - bw / 2)}" width="${F(bw)}" y="${F(Math.min(Y(p[1]), Y(Math.max(0, y0))))}" height="${F(Math.abs(Y(p[1]) - Y(Math.max(0, y0))))}" class="pt br" style="--d:${j}"/>`).join('') : (s.type !== 'points' ? `<path d="${pa}" pathLength="1" class="ln"/>` : '') + (s.type !== 'curve' ? s.pts.map((p, j) => `<circle cx="${F(X(p[0]))}" cy="${F(Y(p[1]))}" r="5" class="pt" style="--d:${j}"/>`).join('') : '')) + (s.name && c.series.length > 1 ? tx(X(s.pts.at(-1)[0]) - 4, Y(s.pts.at(-1)[1]) + (c.series.some((z, k) => k !== i && z.pts.at(-1)[1] > s.pts.at(-1)[1]) ? 22 : -9), s.name, 'end', 'nm') : '') + '</g>';
  });
  c.marks.forEach((m, i) => {
    let g = ''; if (m.type === 'h') g = `<line x1="${L}" x2="${W - R}" y1="${F(Y(m.y))}" y2="${F(Y(m.y))}" pathLength="1" class="mk"/>${tx(W - R - 2, Y(m.y) - 6, m.label, 'end', 'ml')}`;
    else if (m.type === 'v') g = `<line x1="${F(X(m.x))}" x2="${F(X(m.x))}" y1="${Tp}" y2="${H - Bt}" pathLength="1" class="mk"/>${tx(Math.min(W - R - 24, Math.max(L + 24, X(m.x))), Tp - 6, m.label, 'middle', 'ml')}`;
    else if (m.type === 'point' && m.y != null) g = `<path d="M${F(X(m.x))} ${H - Bt}V${F(Y(m.y))}H${L}" class="gd"/><circle cx="${F(X(m.x))}" cy="${F(Y(m.y))}" r="8" class="mp"/>${tx(X(m.x) - 12, Y(m.y) - 12, m.label, 'end', 'ml')}`;
    else if (m.type === 'shade' && c.series[m.series]) { const q = c.series[m.series].pts, a = m.from ?? x0, b = m.to ?? x1, p = q.filter(z => z[0] >= a - 1e-9 && z[0] <= b + 1e-9); if (p.length > 1) g = `<path d="M${F(X(p[0][0]))} ${F(Y(Math.max(0, y0)))}${p.map(z => `L${F(X(z[0]))} ${F(Y(z[1]))}`).join('')}L${F(X(p.at(-1)[0]))} ${F(Y(Math.max(0, y0)))}Z" class="sh"/>${tx(X((p[0][0] + p.at(-1)[0]) / 2), Y(y0 + (y1 - y0) * .5), m.label, 'middle', 'ml')}`; }
    o += `<g data-g="m${i}">${g}</g>`;
  });
  return `<svg class="viz" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${o}</svg>`;
}
function graphSVG(g, C) {
  const W = g.wide * 160 + 20, H = g.tall * 86 + 80, N = Object.fromEntries(g.nodes.map(n => [n.id, n])), plain = s => String(s || '').replace(/\[\[([^\[\]]+)\]\]/g, (_, x) => { const v = Compile.look(C, x); return v ? Engine.fmt(v.v, v.d) : '؟'; });
  return `<div class="wide"><svg class="viz net" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>${g.edges.map(e => { const a = N[e.from], b = N[e.to]; return `<g data-e="${esc(e.from)}|${esc(e.to)}" data-g="n${b.l}"><line x1="${a.cx + 52}" y1="${a.cy}" x2="${b.cx - 54}" y2="${b.cy}" marker-end="url(#ah)" class="ed"/><text x="${(a.cx + b.cx) / 2}" y="${(a.cy + b.cy) / 2 - 7}" text-anchor="middle" class="nm2">${esc(plain(e.label))}</text></g>`; }).join('')}${g.nodes.map(n => `<g data-n="${esc(n.id)}" data-g="n${n.l}"><rect x="${n.cx - 52}" y="${n.cy - 27}" width="104" height="54" rx="8" class="nd"/><text x="${n.cx}" y="${n.cy + (n.sub ? -4 : 5)}" text-anchor="middle" class="nt">${esc(plain(n.label))}</text>${n.sub ? `<text x="${n.cx}" y="${n.cy + 16}" text-anchor="middle">${esc(plain(n.sub))}</text>` : ''}</g>`).join('')}</svg></div>`;
}
function drawSVG(sh, C) {
  const n = (v, d = 0) => { const x = Compile.num(v); return x == null ? d : x * 6; }, pl = s => String(s || '').replace(/\[\[([^\[\]]+)\]\]/g, (_, x) => { const v = Compile.look(C, x); return v ? Engine.fmt(v.v, v.d) : '؟'; });
  return `<svg class="viz fig" viewBox="0 0 600 360" style="width:100%;height:auto"><defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z"/></marker></defs>${sh.map((h, i) => { const c = 'k' + ({ red: 'r', blue: 'b', fill: 'f' }[h.color] || 'i'); let g = '';
    if (h.type === 'line' || h.type === 'arrow') g = `<line x1="${n(h.x1)}" y1="${n(h.y1)}" x2="${n(h.x2)}" y2="${n(h.y2)}" pathLength="1" class="ln2" ${h.type === 'arrow' ? 'marker-end="url(#ar)"' : ''}/>` + (h.label ? `<text x="${(n(h.x1) + n(h.x2)) / 2}" y="${(n(h.y1) + n(h.y2)) / 2 - 9}" text-anchor="middle">${esc(pl(h.label))}</text>` : '');
    else if (h.type === 'circle') g = `<circle cx="${n(h.x)}" cy="${n(h.y)}" r="${n(h.r, 12)}" class="ln2"/>` + (h.label ? `<text x="${n(h.x)}" y="${n(h.y) + 6}" text-anchor="middle">${esc(pl(h.label))}</text>` : '');
    else if (h.type === 'rect') g = `<rect x="${n(h.x)}" y="${n(h.y)}" width="${n(h.w)}" height="${n(h.h)}" class="ln2"/>` + (h.label ? `<text x="${n(h.x) + n(h.w) / 2}" y="${n(h.y) + n(h.h) / 2 + 6}" text-anchor="middle">${esc(pl(h.label))}</text>` : '');
    else if (h.type === 'poly' && Array.isArray(h.points)) g = `<polygon points="${h.points.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" class="ln2"/>`;
    else if (h.type === 'text') g = `<text x="${n(h.x)}" y="${n(h.y)}" text-anchor="middle">${esc(pl(h.text || h.label))}</text>`;
    return `<g data-g="d${i}" class="${c}">${g}</g>`; }).join('')}</svg>`;
}

class Player {
  constructor(root, C, o = {}) {
    this.r = root; this.C = C; this.o = o; this.s = -1; this.b = -1; this.speed = o.speed || 1; this.on = false;
    root.innerHTML = `<div class="board" tabindex="0" role="region" aria-label="سبورة الشرح"><header><span class="no"></span><h2></h2><span class="ok"></span></header><p class="why"></p><div class="known" aria-label="الأرقام اللي عندنا"></div><div class="tip" hidden></div><div class="stage"><div class="ink"></div><i class="pen" hidden></i></div><div class="cap" aria-live="polite"></div><div class="bar"></div><div class="ctl"><button data-a="ps" aria-label="الخطوة السابقة">${ic('pv')}<span>الخطوة السابقة</span></button><button data-a="pb" aria-label="اللقطة السابقة">${ic('prev')}</button><button data-a="pl" class="go" aria-label="تشغيل"></button><button data-a="nb" aria-label="اللقطة التالية">${ic('next')}</button><button data-a="ns" aria-label="الخطوة التالية"><span>الخطوة التالية</span>${ic('nx')}</button><button data-a="re" aria-label="أعد الخطوة">${ic('re')}</button><button data-a="sp" aria-label="السرعة" class="sp"></button></div></div>`;
    const q = x => root.querySelector(x); this.e = { b: q('.board'), no: q('.no'), h: q('h2'), ok: q('.ok'), why: q('.why'), kn: q('.known'), tip: q('.tip'), st: q('.stage'), ink: q('.ink'), pen: q('.pen'), cap: q('.cap'), bar: q('.bar'), pl: q('.go'), sp: q('.sp') };
    this.e.bar.innerHTML = C.steps.map((s, i) => `<button data-s="${i}" aria-label="خطوة ${i + 1}: ${esc(s.title)}"><i></i></button>`).join('');
    root.onclick = ev => { const a = ev.target.closest('[data-a]')?.dataset.a, s = ev.target.closest('[data-s]'), v = ev.target.closest('[data-v]'), g = ev.target.closest('[data-goto]'), td = ev.target.closest('td[data-k]'); if (a) this[a](); else if (s) { this.pause(); this.go(+s.dataset.s, 0); } else if (g) { this.pause(); this.go(+g.dataset.goto, 0); } else if (v) this.src(v.dataset.v); else if (td) this.cellTip(td); };
    this.e.b.onkeydown = ev => { if (ev.target.closest('button') && ev.key === ' ') return; const f = { ' ': 'pl', ArrowLeft: 'nb', ArrowRight: 'pb' }[ev.key]; if (f) { ev.preventDefault(); this[f](); } };
    this.sync(); this.go(o.s || 0, o.b || 0);
  }
  destroy() { clearTimeout(this.t); this.r.innerHTML = ''; this.r.onclick = null; }
  get st() { return this.C.steps[this.s]; }
  sync() { this.e.pl.innerHTML = ic(this.on ? 'pause' : 'play'); this.e.pl.setAttribute('aria-label', this.on ? 'إيقاف مؤقت' : 'تشغيل'); this.e.sp.textContent = '×' + this.speed; }
  pl() { if (this.on) return this.pause(); if (this.s === this.C.steps.length - 1 && this.b === this.st.beats.length - 1) this.go(0, 0); this.play(); }
  play() { this.on = true; this.sync(); this.wait(); }
  pause() { this.on = false; clearTimeout(this.t); this.sync(); }
  wait() { clearTimeout(this.t); const n = this.e.cap.textContent.length + (this.b === 0 ? this.e.why.textContent.length * .7 : 0); this.t = setTimeout(() => { if (!this.on) return; if (!this.fwd()) this.pause(); }, Math.min(11000, 1700 + n * 46) / this.speed); }
  fwd() { if (this.b < this.st.beats.length - 1) this.go(this.s, this.b + 1); else if (this.s < this.C.steps.length - 1) this.go(this.s + 1, 0); else return false; return true; }
  nb() { this.pause(); this.fwd(); } pb() { this.pause(); if (this.b > 0) this.go(this.s, this.b - 1); else if (this.s > 0) this.go(this.s - 1, this.C.steps[this.s - 1].beats.length - 1); }
  ns() { this.pause(); if (this.s < this.C.steps.length - 1) this.go(this.s + 1, 0); } ps() { this.pause(); this.go(Math.max(0, this.s - (this.b ? 0 : 1)), 0); }
  re() { this.go(this.s, 0); this.play(); } sp() { const a = [.5, 1, 1.5, 2]; this.speed = a[(a.indexOf(this.speed) + 1) % 4]; this.sync(); this.o.onSpeed?.(this.speed); if (this.on) this.wait(); }
  go(s, b) {
    const seq = s === this.s && b === this.b + 1, fresh = s !== this.s || !seq; this.s = s; const S = this.st, e = this.e; this.gen = (this.gen || 0) + 1; e.tip.hidden = true;
    if (fresh) {
      e.no.textContent = `${s + 1} من ${this.C.steps.length}`; e.h.textContent = S.title; e.why.innerHTML = rich(S.why, this.C); e.why.hidden = !S.why;
      e.ok.textContent = S.ok === true && S.kind !== 'given' ? 'محسوبة بالكود' : S.ok === false ? 'فيها خطأ' : ''; e.ok.className = 'ok' + (S.ok === false ? ' bad' : '');
      e.ink.innerHTML = ''; e.st.scrollTop = 0; this.log = {}; this.known(s, b); for (let i = 0; i < b; i++) this.draw(S.beats[i], false);
    }
    this.b = b; this.known(s, b); this.draw(S.beats[b], true); e.cap.innerHTML = rich(S.beats[b].cap, this.C);
    e.bar.querySelectorAll('button').forEach((x, i) => { x.className = i === s ? 'cur' : i < s ? 'past' : ''; x.firstChild.style.width = i < s ? '100%' : i === s ? (b + 1) / S.beats.length * 100 + '%' : '0'; });
    this.o.onStep?.(s, b); if (this.on) this.wait();
  }
  known(s, b) {
    const ids = []; this.C.steps.slice(0, s + 1).forEach((S, i) => S.beats.forEach((x, j) => { if (x.add && (i < s || j <= b) && !ids.includes(x.add)) ids.push(x.add); }));
    const V = this.C.V, need = new Set(this.st.beats.flatMap(x => x.fly || [])); for (const k in V) if (V[k].konst && !ids.includes(k) && (need.has(k) || ids.length > 0 && this.C.steps.slice(0, s).some(S => S.beats.some(x => x.fly?.includes(k))))) ids.push(k);
    const old = this.kn || []; if (ids.join() === old.join() && this.e.kn.children.length) return; const nw = ids.filter(i => !old.includes(i)); this.kn = ids;
    this.e.kn.innerHTML = ids.map(i => `<button data-v="${esc(i)}" class="${V[i].step ? 'res' : ''}${nw.length === 1 && nw[0] === i ? ' new' : ''}">${K(`${V[i].tex} = ${Engine.ntex(V[i].v, V[i].d)}`)}</button>`).join(''); this.e.kn.hidden = !ids.length; const l = this.e.kn.lastElementChild; if (l) this.e.kn.scrollLeft = -99999;
  }
  src(i) { const v = this.C.V[i], t = this.e.tip; t.innerHTML = `<b>${rich(`$${v.tex}$`)}</b> ${esc(v.name)}${v.unit ? ` (${esc(v.unit)})` : ''}: ${esc(v.src)}${v.step ? ` <button class="lk" data-goto="${v.step - 1}">ارجع لها</button>` : ''}`; t.hidden = false; }
  cellTip(td) { const x = this.log[td.dataset.k], t = this.e.tip; if (!x) return; t.innerHTML = `<div class="tipm">${K(x, 1)}</div>`; t.hidden = false; }
  add(h, cls, anim) { const d = document.createElement('div'); d.className = cls; d.innerHTML = h; this.e.ink.append(d); if (anim) { d.classList.add('in'); this.show(d); } return d; }
  show(d) { const s = this.e.st, a = d.offsetTop, b = a + d.offsetHeight; if (b > s.scrollTop + s.clientHeight - 8) s.scrollTo({ top: Math.min(a - 8, b - s.clientHeight + 16), behavior: this.calm ? 'auto' : 'smooth' }); }
  get calm() { return matchMedia('(prefers-reduced-motion:reduce)').matches; }
  fit(d) { const k = d.querySelector('.katex-html') || d.firstElementChild; if (!k) return; const w = this.e.ink.clientWidth - 8, r = d.scrollWidth; if (r > w) d.style.fontSize = Math.max(.58, w / r) + 'em'; }
  write(d) { if (this.calm) return; const p = this.e.pen, w = Math.min(d.scrollWidth, this.e.ink.clientWidth), ms = Math.min(1100, 350 + w * 1.6) / this.speed; d.animate([{ clipPath: 'inset(-10px 100% -10px 0)' }, { clipPath: 'inset(-10px 0 -10px 0)' }], { duration: ms }); p.hidden = false; p.style.top = d.offsetTop + d.offsetHeight * .62 + 'px'; const kw = d.querySelector('.katex-html,.base')?.getBoundingClientRect().width || w; const a = p.animate([{ left: d.offsetLeft + 'px' }, { left: d.offsetLeft + Math.min(kw, w) + 'px' }], { duration: ms }); a.onfinish = () => p.hidden = true; }
  draw(x, anim) {
    const C = this.C, S = this.st, ink = this.e.ink, q = s => ink.querySelector(s), gen = this.gen; if (!x) return;
    const later = (f, ms) => anim && !this.calm ? setTimeout(() => gen === this.gen && f(), ms / this.speed) : f();
    ink.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
    if (x.t === 'ask') { this.add(esc(C.L.read.question || ''), 'q', anim).dir = 'auto'; if (C.over.vars || C.over.tables) this.add('انتبه: هذا الحل بالأرقام الجديدة، لا بأرقام نص السؤال.', 'tx', false); }
    else if (x.t === 'pick') { const el = q('.q'); let done = false; if (el && x.from) { const w = document.createTreeWalker(el, 4); let n; while (n = w.nextNode()) { const i = n.data.indexOf(x.from); if (i >= 0 && n.parentNode.tagName !== 'MARK') { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + x.from.length); const m = document.createElement('mark'); r.surroundContents(m); m.className = 'now'; done = true; if (anim) { this.show(m); this.fly(m, [x.id], false); } break; } } } const v = C.V[x.id]; if (!done) this.add(`${K(`${v.tex} = ${Engine.ntex(v.v)}`)} <span dir="rtl">${esc(v.name)}</span>`, 'term', anim); }
    else if (x.t === 'want') this.add(`<b>المطلوب</b><ul>${x.items.map(i => `<li dir="auto">${rich(i, C)}</li>`).join('')}</ul>`, 'want', anim);
    else if (x.t === 'line') {
      const pr = ink.querySelector('.line:last-child'); if (x.mark && pr) pr.classList.add('on');
      later(() => { const d = this.add(K(x.tex, 1), 'line' + (x.big ? ' big' : '') + (pr && !x.big ? ' cont' : ''), anim); this.fit(d); if (anim) { this.show(d); this.write(d); if (x.fly?.length) this.fly(d, x.fly, true); } }, x.mark ? 750 : 0);
    }
    else if (x.t === 'term') this.add(`${K(x.tex)} <span dir="rtl">${rich(x.text, C)}</span>`, 'term', anim);
    else if (x.t === 'box') { const d = this.add(`${K(x.tex, 0)}${x.unit ? ` <span>${esc(x.unit)}</span>` : ''}`, 'box', anim); this.fit(d); }
    else if (x.t === 'text') this.add(rich(x.text, C), 'tx', anim);
    else if (x.t === 'verdict') this.add(`<b>${x.yes ? 'نعم' : 'لا'}</b> ${rich(x.text, C)}`, 'vd ' + (x.yes ? 'y' : 'no'), anim);
    else if (x.t === 'table') { const T = S.snap[x.id]; this.add(`${T.title ? `<p dir="rtl">${esc(T.title)}</p>` : ''}<div class="wide"><table data-t="${esc(x.id)}"><thead><tr>${T.cols.map((c, i) => `<th class="${x.cols?.includes(i) ? 'todo' : ''}">${rich(c, C)}</th>`).join('')}</tr></thead><tbody>${T.rows.map((r, i) => `<tr>${r.map((c, j) => `<td data-k="${x.id}.${i}.${j}" class="${typeof c.v === 'number' || c.v == null ? '' : 'w'}${x.cols?.includes(j) && c.v == null ? ' todo' : ''}">${c.v == null ? '' : typeof c.v === 'number' ? Engine.fmt(c.v, c.d) : rich(c.v, C)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, 'tb', anim); }
    else if (x.t === 'cells') { ink.querySelectorAll('.use').forEach(e => e.classList.remove('use')); x.cells.forEach((c, i) => { const td = q(`[data-k="${x.id}.${c.r}.${c.c}"]`); if (!td) return; this.log[td.dataset.k] = c.tex; if (anim && x.cells.length === 1) c.refs.forEach(p => q(`[data-k="${p.T}.${p.r}.${p.c}"]`)?.classList.add('use')); later(() => { td.innerHTML = typeof c.v === 'number' ? Engine.fmt(c.v, c.d) : rich(c.v, C); td.classList.add('got', 'now'); td.classList.remove('todo'); if (anim) { this.show(td.parentNode); const w = td.closest('.wide'); if (w.scrollWidth > w.clientWidth) w.scrollLeft = td.offsetLeft - w.clientWidth / 2; } }, x.cells.length > 1 ? 180 * i : 700); }); }
    else if (x.t === 'axes') { const W = Math.max(290, Math.min(760, ink.clientWidth - 4)); this.add(chartSVG(S.chart, W, Math.max(230, Math.min(360, this.e.st.clientHeight - 24))), 'ch', anim); this.vis('axes', anim); }
    else if (x.t === 'series') this.vis('s' + x.i, anim); else if (x.t === 'mark') this.vis('m' + x.i, anim);
    else if (x.t === 'nodes') { if (!q('.net')) this.add(graphSVG(S.graph, C), 'ch', false); this.vis('n' + x.l, anim); const w = q('.wide'); if (anim && w) w.scrollTo({ left: x.l * 160 - w.clientWidth / 2 + 90, behavior: 'smooth' }); }
    else if (x.t === 'path') { ink.querySelectorAll('.hot').forEach(e => e.classList.remove('hot')); x.ids.forEach((id, i) => { ink.querySelectorAll('[data-n]').forEach(e => e.dataset.n === id && e.classList.add('hot')); if (i) ink.querySelectorAll('[data-e]').forEach(e => e.dataset.e === x.ids[i - 1] + '|' + id && e.classList.add('hot')); }); }
    else if (x.t === 'shape') { if (!q('.fig')) this.add(drawSVG(S.draw, C), 'ch', false); x.ids.forEach(i => this.vis('d' + i, anim)); }
  }
  vis(g, anim) { this.e.ink.querySelectorAll(`[data-g="${g}"]`).forEach(e => { e.classList.add('v'); if (anim) e.classList.add('an'); }); }
  /* الأرقام تطير من مكانها إلى مكانها الجديد */
  fly(d, ids, toLine) {
    if (this.calm) return; const g = this.gen;
    ids.forEach((id, i) => { const chip = [...this.e.kn.children].find(c => c.dataset.v === id), T = toLine ? [...d.querySelectorAll('.sv-' + CSS.escape(id))] : chip ? [chip] : []; if (!chip) return;
      T.forEach(t => { const a = (toLine ? chip : d).getBoundingClientRect(), b = t.getBoundingClientRect(); if (!b.width) return; const c = document.createElement('div'); c.className = 'fly'; c.textContent = Engine.fmt(this.C.V[id].v, toLine ? null : this.C.V[id].d); document.body.append(c); const w = c.offsetWidth / 2; if (toLine) t.style.opacity = 0;
        const an = c.animate([{ transform: `translate(${a.x + a.width / 2 - w}px,${a.y}px)`, opacity: 1 }, { transform: `translate(${b.x + b.width / 2 - w}px,${b.y - 4}px)`, opacity: 1 }], { duration: 900 / this.speed, delay: i * 260 / this.speed, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }); const end = () => { c.remove(); t.style.opacity = ''; }; an.onfinish = end; an.oncancel = end; }); });
  }
}
