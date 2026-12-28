/* بداية الحل: صورة أو قانون، وآخر الدروس، والرموز */
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
const Code = window.KhatwaCode || { has: () => true, ensure: async () => true, ask: async () => true };
A.ai = false;
function mode(m, keep) {
  if (!A.ai && m === 'photo') m = 'law'; A.mode = m; $('tPhoto').hidden = !A.ai; for (const b of $('mode').children) { const on = b.dataset.m === m; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
  $('mPhoto').hidden = m !== 'photo'; $('mLaw').hidden = m !== 'law'; $('mEq').hidden = m !== 'eq'; $('lock').hidden = Code.has(); if (keep) LS.set('mode', m);
}
$('mode').onclick = e => { const b = e.target.closest('[data-m]'); if (b) mode(b.dataset.m, true); };
$('mode').onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const o = ['photo', 'law', 'eq'].filter(m => A.ai || m !== 'photo'), i = o.indexOf(A.mode) + (e.key === 'ArrowLeft' ? 1 : -1); mode(o[(i + o.length) % o.length], true); $('mode').querySelector('[aria-selected=true]').focus(); } };
$('lockBtn').onclick = async () => { if (await Code.ask()) { mode('photo', true); toast('انحفظ الرمز. ارفع سؤالك.'); } };

/* البحث يعطي نتايج مباشرة بدون انتقال لصفحة ثانية */
function pick() {
  const q = $('nq').value.trim(), L = q ? findLaws(q) : ['t1', 'slr', 'anova1', 'mtbf', 'cpm', 'eoq'].map(i => Lib.by[i]);
  $('nh').textContent = !q ? 'أو ابدأ بواحد من هذي:' : L.length ? cnt(L.length, 'نتيجة وحدة', 'نتيجتين', 'نتايج', 'نتيجة') : 'ما لقينا قانون بهذا الاسم. جرّب كلمة ثانية، أو الاسم بالإنجليزي.';
  $('nres').innerHTML = L.slice(0, 6).map(l => `<button type="button" data-law="${l.id}"><b>${esc(l.title)}</b><small>${rich(l.when)}</small></button>`).join('') + (L.length > 6 ? `<button type="button" data-all>${cnt(L.length - 6, 'نتيجة ثانية', 'نتيجتين ثانية', 'نتايج ثانية', 'نتيجة ثانية')}</button>` : '');
}
$('nq').oninput = pick; $('nq').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { const b = $('nq').value.trim() && $('nres').querySelector('[data-law]'); if (b) b.click(); } };
$('nres').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('all' in b.dataset) { $('lawQ').value = $('nq').value; show('laws'); lawsView(); } else lawForm({ id: b.dataset.law }); };

function againView() {
  const S = A.saved.slice(0, 3); $('again').innerHTML = S.length ? `<h2>كمّل من آخر دروسك</h2>${S.map(s => `<button class="rw" data-o="${esc(s.id)}"><b>${esc(s.title)}</b><small dir="auto">${esc(s.topic)}</small></button>`).join('')}${A.saved.length > 3 ? '<a class="lk" href="#lessons">كل دروسي</a>' : ''}` : `<h2>أول مرة هنا؟</h2><p class="sub">شوف درس جاهز وتعرف كيف يكون الشرح.</p>${DEMOS.map((d, i) => `<button class="rw" data-demo="${i}"><b>${esc(d.title)}</b><small>${esc(d.sort)}</small></button>`).join('')}`;
}
$('again').onclick = e => { const b = e.target.closest('button'); if (b?.dataset.o) openSaved(b.dataset.o); else if (b?.dataset.demo) openLesson(DEMOS[b.dataset.demo]); };

let toastT; function toast(t) { const e = $('toast'); e.innerHTML = `${ico('ok', 20)}<span>${esc(t)}</span>`; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

/* لوحة المفاتيح في الدرس: المسافة للتشغيل، والأسهم للتنقل */
addEventListener('keydown', e => { if (A.view !== 'lesson' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,button,a,summary,dialog,.board')) return; const f = { ' ': 'pl', ArrowLeft: 'nb', ArrowRight: 'pb' }[e.key]; if (f) { e.preventDefault(); A.player[f](); } });
$('skip').onclick = e => { e.preventDefault(); const h = $(A.view).querySelector('h1'); h.tabIndex = -1; h.focus(); };

const startMode = () => mode(LS.get('mode', Code.has() ? 'photo' : 'law'));
if (window.WEB_AI) { A.ai = !document.body.classList.contains('noai'); WEB_AI.then(on => { if (on !== A.ai) { A.ai = on; startMode(); if (!on && A.pane === 'ask') A.pane = 'nums'; } }); if (!A.ai) A.pane = 'nums'; } else A.ai = true;
startMode(); pick(); start();
