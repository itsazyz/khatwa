/* صفحة القوانين ونموذج تعبئة الأرقام. كله يشتغل بدون ذكاء اصطناعي. */
const COURSES = [['325', 'الإحصاء الهندسي', 'ISE 325'], ['429', 'تخطيط الصيانة', 'ISE 429'], ['421', 'بحوث العمليات 2', 'ISE 421'], ['gen', 'قوانين عامة', 'General']];
const norm = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064b-\u0652]/g, '').replace(/²/g, '2').replace(/³/g, '3').replace(/\bال/g, '').replace(/(^|\s)ال/g, '$1');
A.course = LS.get('course', '325'); A.form = null;

const findLaws = t => { const q = norm(t.trim()).split(/\s+/).filter(Boolean); return Lib.all.filter(l => q.every(w => norm([l.title, l.en, l.when, l.cat, l.id].join(' ')).includes(w))); };
function lawsView() {
  const q = $('lawQ').value.trim(), list = q ? findLaws(q) : Lib.all.filter(l => l.courses.includes(A.course));
  $('lawTabs').hidden = !!q; $('lawTabs').innerHTML = COURSES.map(([k, n, c]) => `<button data-k="${k}" aria-pressed="${k === A.course}" class="${k === A.course ? 'on' : ''}">${n}<small dir="ltr">${c}</small></button>`).join('');
  $('lawN').hidden = !q; $('lawN').textContent = !q ? '' : list.length ? `${cnt(list.length, 'نتيجة وحدة', 'نتيجتين', 'نتايج', 'نتيجة')} في كل الأقسام` : 'ما لقينا قانون بهذا الاسم. جرّب كلمة ثانية، أو الاسم بالإنجليزي.';
  const cats = [...new Set(list.map(l => l.cat))]; $('lawCats').hidden = !!q; $('lawCats').innerHTML = cats.map((k, i) => `<button data-c="${i}">${esc(k)}</button>`).join('');
  $('lawList').innerHTML = cats.map((k, i) => `<section class="cat" id="cat${i}"><h2>${esc(k)}</h2>${list.filter(l => l.cat === k).map(l => `<button class="law" data-law="${l.id}"><b>${esc(l.title)}</b><span class="e" dir="ltr">${esc(l.en)}</span><small>${rich(l.when)}</small><span class="f">${K(l.latex)}</span></button>`).join('')}</section>`).join(''); fitLaws(); document.fonts?.ready.then(fitLaws);
}
$('lawCats').onclick = e => { const c = e.target.dataset.c; if (c) $('cat' + c).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
const fitLaws = () => document.querySelectorAll('.law .f,.lx').forEach(f => { f.style.fontSize = ''; const lx = f.matches('.lx'), r = lx ? (f.clientWidth - 32) / (f.scrollWidth - 16) : f.clientWidth / f.scrollWidth; if (f.scrollWidth > f.clientWidth) f.style.fontSize = Math.max(.5, r * .97) * parseFloat(getComputedStyle(f).fontSize) + 'px'; });
let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; fitLaws(); } });
$('lawQ').oninput = lawsView;
$('lawTabs').onclick = e => { const k = e.target.closest('[data-k]')?.dataset.k; if (k) { A.course = k; LS.set('course', k); $('lawQ').value = ''; lawsView(); } };
$('lawList').onclick = e => { const b = e.target.closest('[data-law]'); if (b) lawForm({ id: b.dataset.law }); };

/* s: {id, vals, opts, tables, question, from} — from = 'photo' إذا جت القيم من صورة */
function lawForm(s, keep) {
  const l = Lib.by[s.id]; if (!l) return; A.form = s; const ex = s.blank && l.givens.every(g => g.id === 'al' || s.vals[g.id] === ''); const fresh = !s.vals && !s.tables; s.vals ||= {}; s.opts ||= {}; if (fresh) { s.blank = true; for (const g of l.givens) if (g.id !== 'al') s.vals[g.id] = ''; s.tables = l.tables.map(q => ({ cols: [...q.cols], rows: q.rows.map(r => r.map((c, j) => j || q.free ? '' : c)) })); }
  s.tables = l.tables.map((q, k) => { const x = s.tables?.[k]; return x && Array.isArray(x.rows) && x.rows.length && Array.isArray(x.cols) && (q.addCol || x.cols.length === q.cols.length) ? { cols: x.cols.map(String), rows: x.rows.map(r => x.cols.map((_, j) => r?.[j] ?? '')) } : s.from ? { cols: [...q.cols], rows: q.rows.map(r => r.map(() => '')) } : { cols: [...q.cols], rows: q.rows.map(r => [...r]) }; });
  const val = g => g.id in s.vals ? s.vals[g.id] : s.from && g.id !== 'al' ? '' : g.value;
  show('lawform', keep);
  $('lfBody').innerHTML = `<button class="back" id="lfBack"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>كل القوانين</button><h1>${esc(l.title)}</h1><p dir="ltr" class="en">${esc(l.en)}</p>${s.from === 'photo' && A.pics.length ? `<div class="pics">${A.pics.map(p => `<img src="${p.url}" alt="">`).join('')}</div>` : ''}
  <div class="lx">${K(l.latex, 1)}</div><p><b>متى تستخدمه؟</b> ${rich(l.when)}</p>${s.from === 'text' && s.question ? `<p class="qq" dir="auto">${esc(s.question)}</p>` : ''}${s.from ? `<p class="note">${ico('warn')}<span>قارن الأرقام ${s.from === 'text' ? 'بنص السؤال' : 'بالصورة'}. الخانات الملوّنة ما لقينا قيمتها، اكتبها أنت.</span></p>` : s.ex ? `<p class="note">${ico('warn')}<span>هذي أرقام مثال. إذا بتحل سؤالك، غيّرها كلها.</span></p>` : s.blank ? `<div class="exs"><p>اكتب أرقام سؤالك، أو شوف الشرح على مثال جاهز.</p><button class="q2" id="lfEx">جرّب بأرقام مثال</button></div>` : ''}
  ${l.opts.map(q => `<div class="fopt"><label for="o_${q.id}">${esc(q.label)}</label><select id="o_${q.id}" data-o="${q.id}">${q.items.map(([v, n]) => `<option value="${v}" ${s.opts[q.id] === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`).join('')}
  ${l.givens.map(g => `<div class="fg"><label for="f_${g.id}"><bdi class="m">${K(g.sym)}</bdi> ${esc(g.name)}${g.unit ? ` <small>(${esc(g.unit)})</small>` : ''}</label><input id="f_${g.id}" data-v="${g.id}" inputmode="decimal" autocomplete="off" placeholder="${s.blank ? 'مثلاً ' + esc(g.value) : 'ناقص'}" value="${esc(val(g))}" class="${val(g) === '' && !s.blank ? 'miss' : ''}"></div>`).join('')}
  ${s.tables.map((t, k) => `<div class="ed"><h2>${esc(l.tables[k].title)}</h2><div class="wide"><table dir="ltr"><tr>${t.cols.map((c, j) => `<td>${l.tables[k].addCol && j ? `<input class="wh" id="h_${k}_${j}" data-c="${k}.h.${j}" value="${esc(c)}" aria-label="اسم العمود">` : `<div class="wh">${esc(c)}</div>`}</td>`).join('')}</tr>${t.rows.map((r, i) => `<tr>${r.map((c, j) => `<td><input id="c_${k}_${i}_${j}" data-c="${k}.${i}.${j}" value="${esc(c)}" inputmode="${(l.tables[k].text || [0]).includes(j) ? 'text' : 'decimal'}" class="${c === '' && !s.blank ? 'miss' : ''}" aria-label="${esc(t.cols[j])}، صف ${i + 1}"></td>`).join('')}</tr>`).join('')}</table></div><div class="row"><button class="q2" data-x="${k}.r+">أضف صف</button><button class="q2" data-x="${k}.r-">احذف صف</button>${l.tables[k].addCol ? `<button class="q2" data-x="${k}.c+">أضف عمود</button><button class="q2" data-x="${k}.c-">احذف عمود</button>` : ''}<button class="lk" data-x="${k}.0">فضّي الجدول</button></div></div>`).join('')}
  <p id="lfMsg" class="msg" role="status"></p><div class="row"><button class="go2" id="lfGo">حلها خطوة خطوة</button></div>`; fitLaws(); if (!keep && A.up) focusTitle(); keepForm();
}
function keepForm() { try { sessionStorage.setItem('khatwa.form', JSON.stringify({ ...A.form, from: undefined })); } catch {} }
$('lfBody').oninput = e => { const s = A.form, d = e.target.dataset; e.target.classList.toggle('miss', e.target.value === '' && !s.blank); if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); $(e.target.id + 'e')?.remove(); } if (d.v) s.vals[d.v] = e.target.value; else if (d.c) { const [k, i, j] = d.c.split('.'); if (i === 'h') s.tables[k].cols[j] = e.target.value; else s.tables[k].rows[i][j] = e.target.value; } };
$('lfBody').onchange = e => { keepForm(); if (e.target.dataset.o) A.form.opts[e.target.dataset.o] = e.target.value; };
$('lfBody').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const s = A.form;
  if (b.id === 'lfBack') { show('laws'); return lawsView(); }
  if (b.id === 'lfEx') { const l = Lib.by[s.id]; lawForm({ id: s.id, opts: s.opts, ex: true, vals: Object.fromEntries(l.givens.map(g => [g.id, g.value])), tables: l.tables.map(q => ({ cols: [...q.cols], rows: q.rows.map(r => [...r]) })) }, true); $('lfGo').scrollIntoView({ block: 'nearest' }); return; }
  if (b.id === 'lfGo') {
    try { const l = Lib.by[s.id], vals = { ...s.vals }; if (s.from) for (const g of l.givens) if (!(g.id in vals) && g.id !== 'al') vals[g.id] = ''; const L = Lib.make(s.id, vals, s.opts, s.blank ? s.tables.map(t => { const rows = t.rows.filter(w => w.some((c, j) => j && String(c).trim() !== '')); return rows.length ? { ...t, rows } : t; }) : s.tables, s.question), C = Compile.compile(L); if (C.errs.length) throw Error(C.errs[0].replace(/^[^:]*: /, '')); L.calls = s.from === 'photo' ? 1 : 0; openLesson(L); }
    catch (x) { $('lfMsg').textContent = x.message; cellErr(); fieldErr() || $('lfMsg').scrollIntoView({ block: 'center' }); } return;
  }
  if (b.dataset.x) { const [k, a] = b.dataset.x.split('.'), t = s.tables[k], q = Lib.by[s.id].tables[k]; if (a === 'r+') t.rows.push(t.cols.map((_, j) => j === 0 && !q.free && t.rows.length && Compile.num(t.rows.at(-1)[0]) != null ? Compile.num(t.rows.at(-1)[0]) + 1 : '')); else if (a === 'r-') { if (t.rows.length > 1) t.rows.pop(); } else if (a === 'c+') { t.cols.push(q.addCol.length > 1 ? `${q.addCol} ${t.cols.length}` : q.addCol + t.cols.length); t.rows.forEach(r => r.push('')); } else if (a === 'c-') { if (t.cols.length > 2) { t.cols.pop(); t.rows.forEach(r => r.pop()); } } else t.rows = t.rows.map(r => r.map((c, j) => j || q.free ? '' : c)); lawForm(s, true); }
};
/* الخانات الناقصة في الجدول تتلوّن، إلا الصف الفاضي كله */
function cellErr() { const l = Lib.by[A.form.id]; $('lfBody').querySelectorAll('.ed').forEach((t, k) => t.querySelectorAll('tr').forEach((tr, i) => { if (!i) return; const c = [...tr.querySelectorAll('input')], any = c.some((x, j) => j && x.value.trim()); c.forEach((x, j) => { if (!(l.tables[k].text || [0]).includes(j) && (any || i === 1) && Compile.num(x.value) == null) x.classList.add('miss'); }); })); }
/* الخطأ يطلع تحت الخانة نفسها */
function fieldErr() {
  let first = null; for (const f of $('lfBody').querySelectorAll('[data-v]')) { const bad = f.value.trim() === '' ? 'اكتب القيمة.' : Compile.num(f.value) == null ? 'اكتب رقم، مثل 12.5' : ''; $(f.id + 'e')?.remove(); if (!bad) continue; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', f.id + 'e'); f.insertAdjacentHTML('afterend', `<span class="fe" id="${f.id}e">${bad}</span>`); first ||= f; }
  first?.focus(); return !!first;
}
/* هل سؤال الصورة يطابق قانون في المكتبة، أو درس محفوظ بنفس الطريقة؟ */
function matchLaw(r) {
  const m = r.lib; if (!m || !Lib.by[m.id]) return null; const l = Lib.by[m.id], vals = {}; for (const g of l.givens) if (m.vals && Compile.num(m.vals[g.id]) != null) vals[g.id] = Compile.num(m.vals[g.id]);
  return { id: m.id, vals, opts: m.opts || {}, tables: Array.isArray(m.tables) ? m.tables : [], question: r.question, from: 'photo' };
}
function matchSaved(r) {
  const key = x => norm(x.method || '').replace(/\W/g, '') + '|' + (x.givens || []).map(g => g.id).sort().join() + '|' + (x.tables || []).map(t => t.cols.length + 'x' + t.rows.length).join(); if (!r.method) return null;
  for (const s of A.saved) { try { const L = JSON.parse(s.json); if (!L.lib && L.sol && key(L.read) === key(r)) return L; } catch {} } return null;
}
