/* صفحة القوانين ونموذج تعبئة الأرقام. كله يشتغل بدون ذكاء اصطناعي. */
const COURSES = [['325', 'ISE 325 الإحصاء الهندسي'], ['429', 'ISE 429 تخطيط الصيانة'], ['gen', 'قوانين عامة']];
const STOCK = { 325: 'blue', 429: 'green', gen: 'yellow' }, SPINE = { 325: ['الإحصاء الهندسي', 'ISE 325'], 429: ['تخطيط الصيانة', 'ISE 429'], gen: ['قوانين عامة', ''] };
const norm = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064b-\u0652]/g, '').replace(/²/g, '2').replace(/³/g, '3').replace(/\bال/g, '').replace(/(^|\s)ال/g, '$1');
A.course = LS.get('course', '325'); A.form = null;

function lawsView() {
  const q = norm($('lawQ').value.trim()).split(/\s+/).filter(Boolean), hit = l => q.every(w => norm([l.title, l.en, l.when, l.cat, l.id].join(' ')).includes(w)), list = Lib.all.filter(l => q.length ? hit(l) : l.courses.includes(A.course));
  $('lawTabs').innerHTML = COURSES.map(([k, n]) => `<button data-k="${k}" style="--c:var(--${STOCK[k]})" class="${!q.length && k === A.course ? 'on' : ''}">${n}</button>`).join(''); document.body.dataset.c = q.length ? '' : A.course;
  const cats = [...new Set(list.map(l => l.cat))];
  $('lawList').innerHTML = cats.map(k => `<section class="cat"><h2>${esc(k)}</h2>${list.filter(l => l.cat === k).map(l => `<button class="law" data-law="${l.id}"><b>${esc(l.title)}</b><span class="e" dir="ltr">${esc(l.en)}</span><small>${rich(l.when)}</small><span class="f">${K(l.latex)}</span></button>`).join('')}</section>`).join('') || '<p>ما لقينا قانون بهذا الاسم. جرب كلمة ثانية بالعربي أو الإنجليزي، أو صوّر السؤال من الصفحة الرئيسية.</p>'; fitLaws();
}
const fitLaws = () => document.querySelectorAll('.law .f,.lx').forEach(f => { f.style.fontSize = ''; const r = f.clientWidth / f.scrollWidth; if (r < 1) f.style.fontSize = Math.max(.5, r * .98) * parseFloat(getComputedStyle(f).fontSize) + 'px'; });
let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; fitLaws(); } });
/* رف الملازم في الصفحة الأولى */
function shelfView() {
  $('shelf').innerHTML = COURSES.map(([k]) => { const L = Lib.all.filter(l => l.courses.includes(k)); return `<button class="spine" data-k="${k}" style="--c:var(--${STOCK[k]})"><b>${SPINE[k][0]}</b><span>${SPINE[k][1] ? `<bdi>${SPINE[k][1]}</bdi>، ` : ''}${L.length} قانون</span><small>${esc([...new Set(L.map(l => l.cat))].join('، '))}</small></button>`; }).join('');
}
$('shelf').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; A.course = b.dataset.k; LS.set('course', A.course); $('lawQ').value = ''; show('laws'); lawsView(); };
$('lawQ').oninput = lawsView;
$('lawTabs').onclick = e => { const k = e.target.dataset.k; if (k) { A.course = k; LS.set('course', k); $('lawQ').value = ''; lawsView(); } };
$('lawList').onclick = e => { const b = e.target.closest('[data-law]'); if (b) lawForm({ id: b.dataset.law }); };

/* s: {id, vals, opts, tables, question, from} — from = 'photo' إذا جت القيم من صورة */
function lawForm(s, keep) {
  const l = Lib.by[s.id]; if (!l) return; A.form = s; s.vals ||= {}; s.opts ||= {};
  s.tables = l.tables.map((q, k) => { const x = s.tables?.[k]; return x && Array.isArray(x.rows) && x.rows.length && Array.isArray(x.cols) && (q.addCol || x.cols.length === q.cols.length) ? { cols: x.cols.map(String), rows: x.rows.map(r => x.cols.map((_, j) => r?.[j] ?? '')) } : s.from === 'photo' ? { cols: [...q.cols], rows: q.rows.map(r => r.map(() => '')) } : { cols: [...q.cols], rows: q.rows.map(r => [...r]) }; });
  const val = g => g.id in s.vals ? s.vals[g.id] : s.from === 'photo' && g.id !== 'al' ? '' : g.value;
  show('lawform', keep);
  $('lfBody').innerHTML = `<button class="lk" id="lfBack">كل القوانين</button><h1>${esc(l.title)}</h1><p dir="ltr" class="en">${esc(l.en)}</p>${s.from === 'photo' && A.pics.length ? `<div class="pics">${A.pics.map(p => `<img src="${p.url}" alt="">`).join('')}</div>` : ''}
  <div class="lx">${K(l.latex, 1)}</div><p><b>متى تستخدمه؟</b> ${rich(l.when)}</p>${s.from === 'photo' ? '<p class="note">قارن الأرقام بالصورة. الخانات الصفراء ما لقينا قيمتها.</p>' : '<p class="mut">الأرقام الموجودة مثال، اكتب أرقامك مكانها.</p>'}
  ${l.opts.map(q => `<div class="fopt"><label for="o_${q.id}">${esc(q.label)}</label><select id="o_${q.id}" data-o="${q.id}">${q.items.map(([v, n]) => `<option value="${v}" ${s.opts[q.id] === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`).join('')}
  ${l.givens.map(g => `<div class="fg"><label for="f_${g.id}"><bdi class="m">${K(g.sym)}</bdi> ${esc(g.name)}${g.unit ? ` <small>(${esc(g.unit)})</small>` : ''}</label><input id="f_${g.id}" data-v="${g.id}" inputmode="decimal" autocomplete="off" value="${esc(val(g))}" class="${val(g) === '' ? 'miss' : ''}"></div>`).join('')}
  ${s.tables.map((t, k) => `<div class="ed"><h2>${esc(l.tables[k].title)}</h2><div class="wide"><table dir="ltr"><tr>${t.cols.map((c, j) => `<td>${l.tables[k].addCol && j ? `<input class="wh" id="h_${k}_${j}" data-c="${k}.h.${j}" value="${esc(c)}" aria-label="اسم العمود">` : `<div class="wh">${esc(c)}</div>`}</td>`).join('')}</tr>${t.rows.map((r, i) => `<tr>${r.map((c, j) => `<td><input id="c_${k}_${i}_${j}" data-c="${k}.${i}.${j}" value="${esc(c)}" class="${c === '' ? 'miss' : ''}" aria-label="${esc(t.cols[j])}، صف ${i + 1}"></td>`).join('')}</tr>`).join('')}</table></div><div class="row"><button class="q2" data-x="${k}.r+">أضف صف</button><button class="q2" data-x="${k}.r-">احذف صف</button>${l.tables[k].addCol ? `<button class="q2" data-x="${k}.c+">أضف عمود</button><button class="q2" data-x="${k}.c-">احذف عمود</button>` : ''}<button class="lk" data-x="${k}.0">فضّي الجدول</button></div></div>`).join('')}
  <p id="lfMsg" class="msg" role="status"></p><div class="row sticky"><button class="go2" id="lfGo">اشرح الحل</button></div>`; fitLaws();
}
$('lfBody').oninput = e => { const s = A.form, d = e.target.dataset; e.target.classList.toggle('miss', e.target.value === ''); if (d.v) s.vals[d.v] = e.target.value; else if (d.c) { const [k, i, j] = d.c.split('.'); if (i === 'h') s.tables[k].cols[j] = e.target.value; else s.tables[k].rows[i][j] = e.target.value; } };
$('lfBody').onchange = e => { if (e.target.dataset.o) A.form.opts[e.target.dataset.o] = e.target.value; };
$('lfBody').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const s = A.form;
  if (b.id === 'lfBack') { show('laws'); return lawsView(); }
  if (b.id === 'lfGo') {
    try { const l = Lib.by[s.id], vals = { ...s.vals }; if (s.from === 'photo') for (const g of l.givens) if (!(g.id in vals) && g.id !== 'al') vals[g.id] = ''; const L = Lib.make(s.id, vals, s.opts, s.tables, s.question), C = Compile.compile(L); if (C.errs.length) throw Error(C.errs[0].replace(/^[^:]*: /, '')); L.calls = s.from === 'photo' ? 1 : 0; openLesson(L); }
    catch (x) { $('lfMsg').textContent = x.message; $('lfMsg').scrollIntoView({ block: 'center' }); } return;
  }
  if (b.dataset.x) { const [k, a] = b.dataset.x.split('.'), t = s.tables[k], q = Lib.by[s.id].tables[k]; if (a === 'r+') t.rows.push(t.cols.map((_, j) => j === 0 && t.rows.length && Compile.num(t.rows.at(-1)[0]) != null ? Compile.num(t.rows.at(-1)[0]) + 1 : '')); else if (a === 'r-') { if (t.rows.length > 1) t.rows.pop(); } else if (a === 'c+') { t.cols.push(q.addCol.length > 1 ? `${q.addCol} ${t.cols.length}` : q.addCol + t.cols.length); t.rows.forEach(r => r.push('')); } else if (a === 'c-') { if (t.cols.length > 2) { t.cols.pop(); t.rows.forEach(r => r.pop()); } } else t.rows = t.rows.map(r => r.map((c, j) => j ? '' : c)); lawForm(s, true); }
};
/* هل سؤال الصورة يطابق قانون في المكتبة، أو درس محفوظ بنفس الطريقة؟ */
function matchLaw(r) {
  const m = r.lib; if (!m || !Lib.by[m.id]) return null; const l = Lib.by[m.id], vals = {}; for (const g of l.givens) if (m.vals && Compile.num(m.vals[g.id]) != null) vals[g.id] = Compile.num(m.vals[g.id]);
  return { id: m.id, vals, opts: m.opts || {}, tables: Array.isArray(m.tables) ? m.tables : [], question: r.question, from: 'photo' };
}
function matchSaved(r) {
  const key = x => norm(x.method || '').replace(/\W/g, '') + '|' + (x.givens || []).map(g => g.id).sort().join() + '|' + (x.tables || []).map(t => t.cols.length + 'x' + t.rows.length).join(); if (!r.method) return null;
  for (const s of A.saved) { try { const L = JSON.parse(s.json); if (!L.lib && L.sol && key(L.read) === key(r)) return L; } catch {} } return null;
}
