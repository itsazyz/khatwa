/* واجهة الحاسبة، واقتراح الحل المجاني على النص المكتوب، وعدّاد الاستهلاك */
const EQX = [['مجهول واحد', 'F = P*(1+i)^n', { F: 2000, P: 1000, i: .08 }], ['معادلة تربيعية', 'x^2 - 5x + 6 = 0'], ['درجة ثالثة', 'x^3 - 6x^2 + 11x - 6 = 0'], ['نظام معادلات', '2x + 3y = 12\nx - y = 1'], ['متباينة', 'x^2 - 5x + 6 <= 0'], ['Simplex', 'Max 7x1 + 5x2\n2x1 + x2 <= 100\n4x1 + 3x2 <= 240'], ['Integer', 'Max 7x1 + 6x2\n2x1 + 3x2 <= 12\n6x1 + 5x2 <= 30\nx1, x2 integer']];
A.eq = { text: '', vals: {}, opts: {} };
$('eqX').innerHTML = EQX.map(([n], i) => `<button type="button" data-x="${i}">${n}</button>`).join('');
const eqMsg = t => $('eqMsg').textContent = t || '';
function eqView() {
  const t = A.eq.text, V = $('eqV'); eqMsg(''); let h = '';
  if (t.trim()) try {
    if (Solve.isModel(t)) { let m = null; try { m = Solve.model(t); } catch {} if (m?.isInt.some(Boolean)) h = `<div class="fopt"><label for="eqM">طريقة الحل</label><select id="eqM"><option value="bb">Branch and Bound</option><option value="cut" ${A.eq.opts.method === 'cut' ? 'selected' : ''}>Cutting Plane (Gomory)</option></select></div>`; }
    else { const n = Solve.names(t), one = n.length === 1 || t.trim().split('\n').length > 1 && n.length <= t.trim().split('\n').filter(l => l.includes('=')).length; if (n.length && n.length <= 16) h = `<p class="fl eqh">${one ? 'إذا عندك قيمة لواحد منها اكتبها، وإلا اتركها فاضية' : 'اكتب القيم اللي عندك، واترك المجهول فاضي'}</p><div class="eqv">${n.map(x => `<label><bdi class="m">${K(Solve.symOf(x))}</bdi><input inputmode="decimal" autocomplete="off" data-n="${esc(x)}" placeholder="؟" value="${esc(A.eq.vals[x] ?? '')}"></label>`).join('')}</div>`; for (const g of Solve.glued(t).slice(0, 2)) h += `<button type="button" class="glue" data-glue="${esc(g)}">نحسب <bdi>${esc(g)}</bdi> كمتغير واحد. تقصد <bdi>${esc([...g].join(' × '))}</bdi>؟</button>`; }
  } catch {}
  if (V.dataset.h !== h) { V.dataset.h = h; V.innerHTML = h; }
}
let eqTm; $('eqT').oninput = () => { A.eq.text = $('eqT').value; clearTimeout(eqTm); eqTm = setTimeout(eqView, 180); };
$('eqV').oninput = e => { if (e.target.dataset.n) { A.eq.vals[e.target.dataset.n] = e.target.value; eqMsg(''); } if (e.target.id === 'eqM') A.eq.opts.method = e.target.value; };
function setEq(text, vals = {}, opts = {}) { A.eq = { text, vals: { ...vals }, opts: { ...opts } }; $('eqT').value = text; $('eqT').rows = Math.min(10, Math.max(4, text.split('\n').length + 1)); $('eqV').dataset.h = ''; $('eqV').innerHTML = ''; eqView(); }
$('eqV').onclick = e => { const g = e.target.closest('[data-glue]')?.dataset.glue; if (g) setEq(Solve.unglue(A.eq.text, g), A.eq.vals, A.eq.opts); };
$('eqX').onclick = e => { const x = EQX[e.target.dataset.x]; if (x) setEq(x[1], x[2]); };
$('eqGo').onclick = () => { clearTimeout(eqTm); A.eq.text = $('eqT').value; eqView(); if (!A.eq.text.trim()) { eqMsg('اكتب المعادلة أول.'); return $('eqT').focus(); } try { const names = Solve.isModel(A.eq.text) ? [] : Solve.names(A.eq.text), L = Solve.build(A.eq.text, Object.fromEntries(names.map(n => [n, A.eq.vals[n]])), A.eq.opts), C = Compile.compile(L); if (C.errs.length) throw Error(C.errs[0].replace(/^[^:]*: /, '')); openLesson(L); save(L); } catch (x) { eqMsg(/^[\u0600-\u06ff«]/.test(x.message) ? x.message : 'ما قدرنا نفهم المعادلة. راجع كتابتها.'); $('eqMsg').scrollIntoView({ block: 'center' }); } };
function openCalc(t, v, o) { show('home'); mode('eq'); setEq(t, v, o); $('eqT').scrollIntoView({ block: 'center' }); }

/* قبل ما يدفع: هل النص المكتوب ينحل من المكتبة أو الحاسبة؟ */
let frTm; $('qtext').addEventListener('input', () => { clearTimeout(frTm); frTm = setTimeout(freeView, 300); });
function freeView() {
  const t = $('qtext').value.trim(), B = $('free'); A.free = []; if (t.length < 5) { B.innerHTML = ''; return; }
  if (Solve.looks(t)) A.free.push({ calc: t }); else for (const m of Match.find(t)) A.free.push(m);
  B.innerHTML = A.free.length ? `<div class="hit"><h2>ينحل بدون رصيد</h2>${A.free.map((m, i) => `<button type="button" class="rw" data-f="${i}"><b>${m.calc ? 'حلها بالحاسبة' : esc(Lib.by[m.id].title)}</b><small>${m.calc ? 'هذي معادلة أو نموذج جاهز' : m.of && m.n === m.of ? 'لقينا كل الأرقام، راجعها وحل' : m.n ? `لقينا ${cnt(m.n, 'رقم واحد', 'رقمين', 'أرقام', 'رقم')} من ${m.of}، تكمّل الباقي` : 'تكتب أرقامك في النموذج'}</small></button>`).join('')}</div>` : '';
}
$('free').onclick = e => { const m = A.free?.[e.target.closest('[data-f]')?.dataset.f]; if (!m) return; const q = $('qtext').value.trim(); m.calc ? openCalc(q) : lawForm({ id: m.id, vals: { ...m.vals }, opts: {}, question: q, from: 'text' }); };

/* عدّاد الاستهلاك: من أرقام المزود نفسها، ومحفوظ على هذا الجهاز */
const HL = 3.75, sar = d => d * HL >= 1 ? `${(d * HL).toFixed(2)} ريال` : `${Math.max(d ? 1 : 0, Math.round(d * HL * 100))} هللة`;
function useView() {
  const u = LS.get('use', { usd: 0, n: 0, hit: 0, by: {} }), bal = LS.get('bal', null), left = bal == null ? null : Math.max(0, bal.v - (u.usd - bal.at)), nm = { read: 'قراءة', strong: 'قراءة بدقة أعلى', complex: 'حل', default: 'حل سريع', ask: 'شرح أبسط' };
  $('useS').textContent = left != null ? `باقي تقريباً ${left.toFixed(2)}$` : u.n ? `صرفت ${sar(u.usd)}` : ''; $('use').hidden = !Code.has() || !window.WEB_AI;
  $('useB').innerHTML = `<p>${u.n ? `صرفت من هذا الجهاز <b dir="ltr">$${u.usd.toFixed(3)}</b> (${sar(u.usd)}) في ${cnt(u.n, 'طلب واحد', 'طلبين', 'طلبات', 'طلب')}.${u.hit ? ` ووفّرت ${cnt(u.hit, 'طلب مكرر', 'طلبين مكررين', 'طلبات مكررة', 'طلب مكرر')}.` : ''}` : 'ما فيه استهلاك من هذا الجهاز إلى الآن.'}</p>${Object.entries(u.by).map(([k, [n, d]]) => `<div class="ub"><span>${nm[k] || esc(k)} (${n})</span><span>المتوسط ${sar(d / n)}</span></div>`).join('')}<label class="fl" for="balI">رصيدك الآن بالدولار، ونحسب لك الباقي</label><input id="balI" inputmode="decimal" dir="ltr" placeholder="7.31" value="${left != null ? left.toFixed(2) : ''}">`;
}
$('useB').onchange = e => { if (e.target.id !== 'balI') return; const v = Compile.num(e.target.value); LS.set('bal', v == null ? null : { v, at: LS.get('use', { usd: 0 }).usd }); useView(); };
addEventListener('khatwa:use', useView); window.WEB_AI?.then?.(useView); useView();
