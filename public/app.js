/* إدارة الصفحة: رفع، قراءة، تأكيد، حل، تحقق، حفظ */
const $ = i => document.getElementById(i);
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('khatwa.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('khatwa.' + k, JSON.stringify(v)); } catch {} } };
const A = { view: 'home', pics: [], read: null, L: null, C: null, over: null, player: null, ctl: null, saved: [], pane: 'ask', text: '' };
let sample = null, db = null, uid = null, samplePending = true;

const ERR = { not_granted: 'الذكاء الاصطناعي غير متاح الآن. مكتبة القوانين تشتغل عادي.', sampling_disabled: 'الذكاء الاصطناعي غير متاح الآن.', rate_limited: 'وصلت حد الاستخدام الآن. انتظر شوي وجرب مرة ثانية.', session_expired: 'انتهت جلستك. سجل دخولك من جديد.', image_rejected: 'الصورة ما انقبلت. جرب صورة JPG أو PNG أوضح أو أقل.', images_unavailable: 'رفع الصور غير متاح هنا. اكتب السؤال نصاً، أو افتح الموقع من المتصفح.', refused: 'ما قدرنا نتعامل مع هذا المحتوى. جرب صورة ثانية.', invalid_json: 'الرد طلع ناقص. جرب مرة ثانية.', empty_completion: 'ما وصل رد. جرب مرة ثانية.', prompt_too_large: 'السؤال أطول من اللازم. قصّه على الجزء المطلوب.' };
ERR.no_credit = 'رصيد الذكاء الاصطناعي للموقع خلص. مكتبة القوانين تشتغل عادي.';
ERR.bad_code = 'رمز الدخول غلط. جرب مرة ثانية.';
const errText = e => ERR[e?.code] || 'انقطع الاتصال. تأكد من الإنترنت وجرّب مرة ثانية.';

/* كل شاشة لها رابط، فزر الرجوع يرجع خطوة والتحديث ما يضيّع مكانك */
const VIEWS = { home: 'حل سؤال', laws: 'القوانين', lessons: 'دروسي', lawform: '', wait: '', confirm: 'راجع الأرقام', lesson: '' };
const hashOf = v => ({ home: '#home', laws: '#laws', lessons: '#lessons', confirm: '#check', wait: '#reading', lawform: '#law-' + A.form?.id, lesson: A.L?.demo ? '#demo-' + DEMOS.findIndex(d => d.id === A.L.id) : '#lesson' })[v];
A.sc = {};
function show(v, keep) {
  const from = A.view, moved = from !== v; if (moved) A.sc[from] = scrollY; A.view = v; document.body.dataset.v = v; if (v !== 'lesson') A.player?.pause();
  for (const x in VIEWS) $(x).hidden = x !== v; const n = { lawform: 'laws', confirm: 'home', wait: 'home' }[v] || v; document.querySelectorAll('nav [data-n]').forEach(a => a.dataset.n === n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const h = hashOf(v); if (h && (location.hash || '#home') !== h) history[A.pop || from === 'wait' ? 'replaceState' : 'pushState'](null, '', h);
  document.title = [v === 'lesson' ? A.L?.title : v === 'lawform' ? Lib.by[A.form?.id]?.title : VIEWS[v], 'خطوة'].filter(Boolean).join(' | ');
  if (!keep) { scrollTo({ top: A.pop && A.sc[v] || 0, behavior: 'instant' }); if (moved && A.up) focusTitle(); }
}
function focusTitle() { const t = $(A.view).querySelector('h1'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } }
addEventListener('popstate', route);
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^(law|demo|laws)[-?](.+)$/); A.pop = true; A.left = A.view === 'wait'; A.ctl?.abort();
  try {
    if (m?.[1] === 'law' && Lib.by[m[2]]) { let f = A.form; if (!f) try { f = JSON.parse(sessionStorage.getItem('khatwa.form')); } catch {} lawForm(f?.id === m[2] ? f : { id: m[2] }); }
    else if (h === 'laws' || m?.[1] === 'laws') { if (m) { if (COURSES.some(c => c[0] === m[2])) { A.course = m[2]; $('lawQ').value = ''; } else $('lawQ').value = m[2]; } show('laws'); lawsView(); scrollTo({ top: A.sc.laws || 0, behavior: 'instant' }); }
    else if (h === 'lessons') show('lessons');
    else if (m?.[1] === 'demo' && DEMOS[m[2]]) openLesson(DEMOS[m[2]]);
    else if (h === 'check' && A.read) confirmView();
    else if (h === 'lesson') { let l = null; if (A.L && !A.L.demo && A.player) show('lesson'); else { try { l = JSON.parse(sessionStorage.getItem('khatwa.last')); } catch {} if (l?.L) openLesson(l.L, l.over, l.s); else show('home'); } }
    else show('home');
  } finally { A.pop = false; A.up = true; }
}

/* ---------- الصور ---------- */
const load = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image; i.onload = () => ok(i); i.onerror = () => no(Error('img')); i.src = u; });
async function addPics(files, kind) {
  $('homeMsg').textContent = ''; const list = [...files].filter(f => /^image\//.test(f.type) || !f.type); if (!list.length) return;
  for (const f of list) { if (A.pics.length >= 6) { $('homeMsg').textContent = 'الحد 6 صور للسؤال الواحد.'; break; } try { const img = await load(f), p = { kind, img, id: Math.random().toString(36).slice(2) }; await setPic(p, img, null, 0); A.pics.push(p); } catch { $('homeMsg').textContent = 'هذي الصورة ما انفتحت. احفظها بصيغة JPG وارفعها من جديد.'; } }
  thumbs(); toast(list.length > 1 ? 'انضافت الصور' : 'انضافت الصورة'); const last = A.pics.at(-1); if (last && list.length === 1) crop(last);
}
async function setPic(p, img, r, rot) {
  const src = rotated(img, rot), w = src.width, h = src.height, R = r || { x: 0, y: 0, w, h }, k = Math.min(1, Math.sqrt(2.4e6 / (R.w * R.h)), 4000 / Math.max(R.w, R.h)), c = document.createElement('canvas'); c.width = Math.max(1, R.w * k); c.height = Math.max(1, R.h * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, R.x, R.y, R.w, R.h, 0, 0, c.width, c.height);
  p.blob = await new Promise(o => c.toBlob(o, 'image/jpeg', .92)); p.rot = rot; if (p.url) URL.revokeObjectURL(p.url); p.url = URL.createObjectURL(p.blob);
}
function rotated(img, q) { const w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, 4000 / Math.max(w, h)), c = document.createElement('canvas'), a = w * s, b = h * s; c.width = q % 2 ? b : a; c.height = q % 2 ? a : b; const g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.rotate(q * Math.PI / 2); g.drawImage(img, -a / 2, -b / 2, a, b); return c; }
function thumbs() { const has = A.pics.some(p => p.kind === 'q'); $('slotQ').classList.toggle('has', has); $('slotQ').querySelector('b').textContent = has ? 'أضف صورة ثانية للسؤال' : 'صورة السؤال'; $('thumbs').innerHTML = A.pics.map(p => `<div class="th"><img src="${p.url}" alt="${p.kind === 'q' ? 'السؤال' : 'المثال'}"><small>${p.kind === 'q' ? 'صورة السؤال' : 'المثال المحلول'}</small><div><button type="button" data-crop="${p.id}">قص</button><button type="button" data-del="${p.id}" aria-label="حذف الصورة">حذف</button></div></div>`).join(''); }
$('thumbs').onclick = e => { const c = e.target.dataset.crop, d = e.target.dataset.del; if (c) crop(A.pics.find(p => p.id === c)); if (d) { A.pics = A.pics.filter(p => p.id !== d); thumbs(); } };
for (const [s, f, k] of [['slotQ', 'fQ', 'q'], ['slotX', 'fX', 'x']]) { $(f).onchange = e => { addPics(e.target.files, k); e.target.value = ''; }; const el = $(s); el.ondragover = e => { e.preventDefault(); el.classList.add('over'); }; el.ondragleave = () => el.classList.remove('over'); el.ondrop = e => { e.preventDefault(); el.classList.remove('over'); addPics(e.dataTransfer.files, k); }; }
addEventListener('paste', e => { if (A.view === 'home' && e.clipboardData?.files.length) { e.preventDefault(); addPics(e.clipboardData.files, A.pics.some(p => p.kind === 'q') ? 'x' : 'q'); } });

const CR = {};
function crop(p) { Object.assign(CR, { p, rot: p.rot || 0, r: null }); $('crop').showModal(); drawCrop(true); }
function drawCrop(re) { const c = $('cropC'); if (re) { CR.src = rotated(CR.p.img, CR.rot); const k = Math.min(1, 1100 / Math.max(CR.src.width, CR.src.height)); CR.k = k; c.width = CR.src.width * k; c.height = CR.src.height * k; CR.r = { x: 0, y: 0, w: c.width, h: c.height }; } const g = c.getContext('2d'); g.drawImage(CR.src, 0, 0, c.width, c.height); if (CR.r) { const { x, y, w, h } = CR.r; g.fillStyle = '#0008'; g.beginPath(); g.rect(0, 0, c.width, c.height); g.rect(x, y, w, h); g.fill('evenodd'); const u = c.width / (c.clientWidth || c.width); g.strokeStyle = '#fff'; g.lineWidth = 5 * u; g.strokeRect(x, y, w, h); g.strokeStyle = '#087E78'; g.lineWidth = 2.5 * u; g.strokeRect(x, y, w, h); g.fillStyle = '#087E78'; g.strokeStyle = '#fff'; g.lineWidth = 2 * u; for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { g.beginPath(); g.arc(a, b, 9 * u, 0, 7); g.fill(); g.stroke(); } } }
{ const c = $('cropC'), at = e => { const b = c.getBoundingClientRect(); return [Math.max(0, Math.min(c.width, (e.clientX - b.x) * c.width / b.width)), Math.max(0, Math.min(c.height, (e.clientY - b.y) * c.height / b.height))]; }; let s = null; /* الزاوية تغيّر المقاس، والداخل ينقل الإطار، والخارج يرسم إطار جديد */
  const full = () => CR.r && CR.r.w > c.width - 2 && CR.r.h > c.height - 2;
  c.onpointerdown = e => { const p = at(e), r = CR.r, near = 30 * c.width / c.clientWidth; c.setPointerCapture(e.pointerId); const k = r && [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], i = k ? k.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < near) : -1; s = i >= 0 ? { a: k[(i + 2) % 4], d: [k[i][0] - p[0], k[i][1] - p[1]] } : r && !full() && p[0] > r.x && p[0] < r.x + r.w && p[1] > r.y && p[1] < r.y + r.h ? { m: [p[0] - r.x, p[1] - r.y] } : { a: p, d: [0, 0] }; };
  c.onpointermove = e => { if (!s) return; const q = at(e); if (s.m) { CR.r.x = Math.max(0, Math.min(c.width - CR.r.w, q[0] - s.m[0])); CR.r.y = Math.max(0, Math.min(c.height - CR.r.h, q[1] - s.m[1])); } else { const x = Math.max(0, Math.min(c.width, q[0] + s.d[0])), y = Math.max(0, Math.min(c.height, q[1] + s.d[1])); CR.r = { x: Math.min(s.a[0], x), y: Math.min(s.a[1], y), w: Math.abs(x - s.a[0]), h: Math.abs(y - s.a[1]) }; } drawCrop(); };
  c.onpointerup = c.onpointercancel = () => { s = null; if (CR.r && (CR.r.w < 24 || CR.r.h < 24)) drawCrop(true); }; }
$('cropRot').onclick = () => { CR.rot = (CR.rot + 1) % 4; CR.r = null; drawCrop(true); }; $('cropAll').onclick = () => drawCrop(true);
$('cropOk').onclick = async () => { const r = CR.r && { x: CR.r.x / CR.k, y: CR.r.y / CR.k, w: CR.r.w / CR.k, h: CR.r.h / CR.k }; await setPic(CR.p, CR.p.img, r, CR.rot); $('crop').close(); thumbs(); };

/* ---------- الذكاء الاصطناعي ---------- */
const imgs = () => [...A.pics.filter(p => p.kind === 'q'), ...A.pics.filter(p => p.kind === 'x')].map(p => p.blob);
async function ask(prompt, o = {}) { if (!sample) throw { code: 'not_granted' }; A.ctl = new AbortController; return sample.json(prompt, { signal: A.ctl.signal, ...o }); }
function waiting(t, p, h) { $('wT').textContent = t; $('wP').textContent = p; $('wL').innerHTML = $('wR').innerHTML = ''; $('wR').hidden = !A.reading; $('wH').textContent = h || ''; show('wait'); }
$('stopBtn').onclick = () => A.ctl?.abort();
const ready = async () => { if (sample || !samplePending) return !!sample; $('homeMsg').textContent = 'نجهز الاتصال...'; await boot; $('homeMsg').textContent = ''; return !!sample; };

$('compose').onsubmit = e => { e.preventDefault(); readIt(); };
async function readIt(only, strong) {
  A.reading = true; A.text = $('qtext').value.trim(); const nQ = A.pics.filter(p => p.kind === 'q').length, nX = A.pics.length - nQ;
  if (!nQ && !A.text && !nX) { $('homeMsg').textContent = 'ارفع صورة السؤال أو اكتبه أول.'; (A.pics.length ? $('fQ') : $('qtext')).focus(); return; }
  if (!await Code.ensure()) return; $('lock').hidden = true;
  if (!await ready()) { $('homeMsg').textContent = 'قراءة الأسئلة متوقفة الآن. تقدر تحل من «قانون جاهز».'; return; }
  A.left = false; waiting('نقرأ سؤالك', nQ + nX ? 'نطلّع النص والأرقام من الصورة، وبعدها تراجعها أنت.' : 'نطلّع الأرقام والمطلوب من النص، وبعدها تراجعها أنت.', 'الأرقام');
  try {
    const im = imgs(); if (im.length) { const l = await sample.limits().catch(() => null); if (!l?.images) throw { code: 'images_unavailable' }; if (im.length > l.images.maxCount) { throw { code: 'image_rejected' }; } }
    const r = await ask(PROMPT.read(nQ, nX, A.text, only), { ...(im.length ? { images: im } : {}), modelTier: strong ? 'strong' : 'read', onText: ({ text }) => readLive(text) });
    if (!r || typeof r !== 'object' || (r.readable === false && !r.question)) { show('home'); $('homeMsg').textContent = r?.problem || 'الصورة مو واضحة. صوّرها من قريب وبإضاءة أحسن.'; return; }
    A.read = clean(r); A.read.strong = !!strong; A.only = only; A.L = null; confirmView();
  } catch (e) { if (A.left) return; show('home'); if (e?.code === 'bad_code') { if (await Code.ask('الرمز غير صحيح. تأكد منه وجرّب مرة ثانية.')) readIt(only); return; } if (e?.code !== 'cancelled') $('homeMsg').textContent = ['invalid_json', 'empty_completion'].includes(e?.code) ? 'ما اكتملت قراءة السؤال. جرّب مرة ثانية، أو اكتبه نصاً.' : errText(e); }
}
/* نعرض اللي انقرأ أول بأول بدل شاشة انتظار فاضية */
function readLive(t) {
  const un = s => { try { return JSON.parse(`"${s}"`); } catch { return ''; } }, out = [], one = k => un(t.match(new RegExp(`"${k}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`))?.[1] || '');
  const ti = one('title'), q = one('question'); const R = $('wR'), h = (ti ? `<b>${esc(ti)}</b>` : '') + (q ? `<p>${esc(q)}</p>` : ''); if (h && R.dataset.h !== h) { R.dataset.h = h; R.innerHTML = h; }
  for (const m of t.matchAll(/"sym"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"name"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"value"\s*:\s*(-?[\d.]+)\s*,([^{}]*)/g)) out.push(`${rich(`$${un(m[1])} = ${m[3]}$`)} <span>${esc(un(m[2]))}</span>${/"sure"\s*:\s*false/.test(m[4]) ? '<span class="q">مو واضح، راجعه</span>' : ''}`);
  if (out.length) $('wH').textContent = `لقينا ${cnt(out.length, 'رقم واحد', 'رقمين', 'أرقام', 'رقم')}`; const l = $('wL'); for (let i = 0; i < out.length; i++) { if (!l.children[i]) l.append(document.createElement('li')); if (l.children[i].dataset.h !== out[i]) { l.children[i].dataset.h = out[i]; l.children[i].innerHTML = out[i]; } }
}
function clean(r) {
  const used = new Set(['x']), arr = v => Array.isArray(v) ? v : [], id = (s, d) => { let i = String(s || d).replace(/[^A-Za-z0-9_]/g, '').replace(/^\d+/, '') || d; if (Engine.F[i] || ['sum', 'avg', 'mean', 'sumprod', 'pi'].includes(i)) i += '_'; let b = i, k = 2; while (used.has(i)) i = b + k++; used.add(i); return i; };
  return { ...r, title: String(r.title || 'سؤال'), topic: String(r.topic || ''), question: String(r.question || ''), choices: arr(r.choices).map(String), givens: arr(r.givens).map((g, i) => ({ ...g, id: id(g.id, 'g' + (i + 1)), sym: String(g.sym || g.id || 'g'), name: String(g.name || ''), unit: String(g.unit || ''), from: String(g.from || '') })), tables: arr(r.tables).filter(t => arr(t.cols).length).map((t, i) => ({ id: 'T' + (i + 1), title: String(t.title || ''), cols: t.cols.map(String), rows: arr(t.rows).map(q => t.cols.map((_, j) => arr(q)[j] ?? '')) })), required: arr(r.required).map(String), method: String(r.method || ''), book_answer: String(r.book_answer || '') };
}

/* ---------- التأكيد ---------- */
function confirmView(keep) {
  const r = A.read; r.off ||= []; show('confirm', keep); const ml = matchLaw(r), ms = ml ? null : matchSaved(r), cq = !ml && calcOk(r.calc); A.ms = ms;
  const un = r.givens.filter(g => g.sure === false).length; $('cBody').innerHTML = `${un ? `<p class="note">${ico('warn')}<span>${cnt(un, 'فيه رقم واحد مو واضح', 'فيه رقمين مو واضحين', 'أرقام مو واضحة', 'رقم مو واضح')} في الصورة. راجعها أول.</span></p>` : ''}${A.pics.length ? `<div class="pics">${A.pics.map((p, i) => `<a href="${p.url}" target="_blank" rel="noopener" aria-label="كبّر الصورة ${i + 1}"><img src="${p.url}" alt="${p.kind === 'q' ? 'صورة السؤال' : 'المثال المحلول'}"></a>`).join('')}</div>` : ''}${r.problem ? `<p class="msg">${esc(r.problem)}</p>` : ''}
  ${r.choices.length > 1 ? `<div class="sec"><h2>لقينا أكثر من سؤال</h2><p>قرينا الأول. إذا تبي غيره اضغطه.</p><div class="row">${r.choices.map((c, i) => `<button class="q2" data-ch="${i}">${esc(c)}</button>`).join('')}</div></div>` : ''}
  ${cq ? `<div class="hit"><h2>هذا السؤال تحله الحاسبة</h2><p dir="ltr" class="qq">${esc(r.calc)}</p><p>ينحل فوراً وما يسحب من الرصيد. تأكد إنه مطابق للسؤال.</p><button class="go2" id="useCalc">افتحه في الحاسبة</button></div>` : ''}${ml ? `<div class="hit"><h2>هذا القانون موجود في المكتبة</h2><p><b>${esc(Lib.by[ml.id].title)}</b>. ينحل فوراً، ويعطيك: ${esc(Lib.make(ml.id).read.required.join('، '))}.</p><button class="go2" id="useLib">حلها من المكتبة</button></div>` : ''}${ms ? `<div class="hit"><h2>عندك درس محفوظ بنفس الطريقة</h2><p><b>${esc(ms.title)}</b>. نعيد نفس الخطوات بأرقامك الجديدة فوراً. ويعطيك: ${esc(ms.read.required.join('، '))}.</p><button class="go2" id="useSaved">استخدم نفس الخطوات</button></div>` : ''}
  <div class="cf"><div><div class="sec o1"><h2><label for="cQ">نص السؤال</label></h2><textarea id="cQ" rows="5" dir="auto">${esc(r.question)}</textarea></div>
  ${r.tables.map((t, k) => `<div class="sec ed o3"><h2>${esc(t.title || 'جدول البيانات')}</h2><div class="wide"><table dir="${/[\u0600-\u06ff]/.test(t.cols.join('')) ? 'rtl' : 'ltr'}"><tr>${t.cols.map((c, j) => `<td><input class="wh" data-t="${k}.h.${j}" value="${esc(c)}" aria-label="عنوان العمود"></td>`).join('')}</tr>${t.rows.map((q, i) => `<tr>${q.map((c, j) => `<td><input data-t="${k}.${i}.${j}" value="${esc(c)}" aria-label="صف ${i + 1} عمود ${j + 1}"></td>`).join('')}</tr>`).join('')}</table></div><button class="lk" data-row="${k}">أضف صف</button><button class="lk" data-unrow="${k}">احذف آخر صف</button></div>`).join('')}
  ${r.figure ? `<div class="sec o4"><h2><label for="cF">الرسم في السؤال</label></h2><textarea id="cF" rows="3">${esc(r.figure)}</textarea></div>` : ''}
  </div><div><div class="sec o2"><h2>الأرقام</h2>${r.givens.map((g, i) => { const op = g.open || !g.name && !g.sym; return `<div class="g ${g.sure === false ? 'unsure' : ''}"><label for="v_${i}">${g.sym ? rich(`$${g.sym}$`) : ''} ${esc(g.name || (g.sym ? '' : 'رقم جديد'))}${g.unit ? ` <small>(${esc(g.unit)})</small>` : ''}</label><input class="va" id="v_${i}" inputmode="decimal" data-g="${i}.value" value="${esc(g.value)}"><button class="lk" data-ed="${i}" aria-expanded="${!!op}">${op ? 'تم' : 'تعديل'}</button>${g.sure === false ? `<small class="w">${ico('warn')}مو واضح في الصورة، تأكد منه.</small>` : ''}${g.from ? `<small class="fr">من السؤال: <bdi>${esc(g.from)}</bdi></small>` : ''}${op ? `<div class="gx"><label>المعنى<input data-g="${i}.name" value="${esc(g.name)}"></label><label>الرمز<input class="sy" dir="ltr" data-g="${i}.sym" value="${esc(g.sym)}"></label><label>الوحدة<input data-g="${i}.unit" value="${esc(g.unit)}"></label><button class="lk del" data-rm="${i}">احذف هذا الرقم</button></div>` : ''}</div>`; }).join('') || '<p class="mut">ما لقينا أرقام منفصلة في السؤال.</p>'}<button class="lk" id="addG">أضف رقم</button></div>
  <div class="sec o5"><h2>المطلوب</h2>${r.required.map((q, i) => `<label class="ck"><input type="checkbox" id="rq${i}" data-r="${i}" ${r.off.includes(i) ? '' : 'checked'}><span>${rich(q)}</span></label>`).join('')}</div>
  <details class="sec o5"><summary>الطريقة وجواب الكتاب <small>اختياري</small></summary><label class="fl" for="cM">الطريقة${A.pics.some(p => p.kind === 'x') ? ' (من مثال كتابك)' : ''}</label><input id="cM" dir="auto" value="${esc(r.method)}"><label class="fl" for="cA">جواب الكتاب إذا تعرفه، نقارن فيه حلنا</label><input id="cA" dir="auto" value="${esc(r.book_answer)}"></details></div></div>
  <p id="cMsg" class="msg" role="status"></p><label class="sw" for="eco"><span><b>حل سريع</b><small>مناسب للأسئلة القصيرة. الأسئلة الطويلة أدق بدونه.</small></span><input type="checkbox" role="switch" id="eco" ${LS.get('eco', false) ? 'checked' : ''}></label><div class="row"><button id="solveBtn" class="${ml || ms || cq ? 'q2' : 'go2'}">${ml || ms || cq ? 'حل جديد بطريقة كتابي' : 'الأرقام صحيحة، حلها'}</button><button id="backBtn" class="q2">ارجع للسؤال</button></div>${window.WEB_AI && !r.strong && A.pics.length ? '<button class="lk" id="reRead">القراءة فيها أغلاط كثيرة؟ أعد القراءة بدقة أعلى (تسحب أكثر)</button>' : ''}`;
}
$('cBody').oninput = e => { const r = A.read, d = e.target.dataset; if (d.g) { const [i, k] = d.g.split('.'); r.givens[i][k] = e.target.value; if (k === 'value') r.givens[i].sure = true; } else if (d.t) { const [k, i, j] = d.t.split('.'); if (i === 'h') r.tables[k].cols[j] = e.target.value; else r.tables[k].rows[i][j] = e.target.value; } else if (d.r) r.off = e.target.checked ? r.off.filter(x => x != d.r) : [...r.off, +d.r]; else if (e.target.id === 'cQ') r.question = e.target.value; else if (e.target.id === 'cM') r.method = e.target.value; else if (e.target.id === 'cA') r.book_answer = e.target.value; else if (e.target.id === 'cF') r.figure = e.target.value; };
$('cBody').onchange = e => { if (e.target.id === 'eco') LS.set('eco', e.target.checked); };
$('cBody').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = A.read, d = b.dataset; if (d.ch) return readIt(r.choices[d.ch]); if (b.id === 'useLib') return lawForm(matchLaw(r)); if (b.id === 'useCalc') return openCalc(r.calc); if (b.id === 'reRead') return readIt(A.only, true); if (b.id === 'useSaved') { const vars = {}, tables = {}; for (const g of r.givens) { vars[g.id] = Compile.num(g.value); if (vars[g.id] == null) { $('cMsg').textContent = `قيمة ${g.name || g.sym} لازم تكون رقم.`; return; } } r.tables.forEach(t => tables[t.id] = t.rows); const c = Compile.compile(A.ms, { vars, tables }); if (c.errs.length) { $('cMsg').textContent = 'خطوات الدرس المحفوظ ما تناسب هذي الأرقام. اختر حل جديد.'; return; } const L = { ...A.ms, id: 'l' + Date.now().toString(36), calls: 1, read: { ...A.ms.read, question: r.question, givens: A.ms.read.givens.map(g => ({ ...g, value: vars[g.id], from: r.givens.find(q => q.id === g.id)?.from || '' })), tables: r.tables.map((t, i) => ({ ...A.ms.read.tables[i], rows: t.rows })), book_answer: '' }, sol: { ...A.ms.sol, example: null, answers: A.ms.sol.answers.map(a => ({ ...a, book: null })) } }; openLesson(L); return save(L); } if (d.ed) r.givens[d.ed].open = b.getAttribute('aria-expanded') !== 'true'; else if (d.rm) r.givens.splice(d.rm, 1); else if (b.id === 'addG') { let k = r.givens.length + 1; while (r.givens.some(g => g.id === 'g' + k)) k++; r.givens.push({ id: 'g' + k, sym: '', name: '', value: '', unit: '', from: '', open: true }); } else if (d.row) r.tables[d.row].rows.push(r.tables[d.row].cols.map(() => '')); else if (d.unrow) r.tables[d.unrow].rows.pop(); else if (b.id === 'backBtn') return show('home'); else if (b.id === 'solveBtn') return solveIt(); else return; confirmView(true); };

/* ---------- الحل والتحقق ---------- */
async function solveIt(note) {
  const r = A.read, badG = r.givens.filter(g => g.value !== '' && Compile.num(g.value) == null); if (badG.length) { $('cMsg').textContent = `هذي القيم لازم تكون أرقام: ${badG.map(g => g.name || g.sym).join('، ')}`; return; }
  const req = r.required.filter((_, i) => !r.off.includes(i)); if (r.required.length && !req.length) { $('cMsg').textContent = 'اختر مطلوب واحد على الأقل.'; return; }
  if (!await ready()) { if ($('cMsg')) $('cMsg').textContent = ERR.not_granted; return; }
  r.givens.forEach(g => { if (!g.sym) g.sym = g.id.replace(/^g(\d+)$/, 'a_{$1}'); });
  if (!await Code.ensure()) return; const eco = LS.get('eco', false), { off, choices, readable, problem, lib, libq, ...rd } = r, read = { ...rd, required: req, givens: r.givens.filter(g => g.value !== '').map(({ sure, open, ...g }) => ({ ...g, value: Compile.num(g.value) })) };
  const prev = A.L; A.left = false; A.reading = false; waiting('نحل سؤالك', 'الخطوات تطلع هنا أول بأول. الأسئلة الطويلة تاخذ دقيقة أو دقيقتين.', 'خطوات الحل');
  const onText = ({ text }) => { const t = [...text.matchAll(/"title"\s*:\s*"((?:[^"\\]|\\.)+)"/g)].map(m => m[1]); const l = $('wL'); for (let i = l.children.length; i < t.length; i++) { const li = document.createElement('li'); li.textContent = t[i].replace(/\\(.)/g, '$1'); l.append(li); } };
  try {
    const im = imgs(), o = { modelTier: eco ? 'default' : 'complex', onText, cache: false }; if (r.figure && im.length && (await sample.limits().catch(() => null))?.images) o.images = im;
    let sol = await ask(PROMPT.solve(read, note, !!o.images), o); if (!Array.isArray(sol?.steps)) throw { code: 'invalid_json' };
    let L = { id: 'l' + Date.now().toString(36), title: read.title, topic: read.topic, read, sol }, C = Compile.compile(L); L.calls = (note == null ? 1 : 0) + 1; const issues = [...C.errs, ...C.warns], big = C.errs.length || C.warns.some(w => /^(BOOK|EXAMPLE)/.test(w));
    if (big) { /* مراجعة واحدة فقط */
      $('wT').textContent = 'نصحّح الحل'; $('wP').textContent = 'فحصنا الحل ولقينا خطأ، فنصلحه قبل ما نعرضه لك.';
      try { const p = await ask(PROMPT.repair(read, sol, issues), { modelTier: 'complex', cache: false }), s2 = patch(sol, p), _ = L.calls++, L2 = { ...L, sol: s2 }, C2 = Compile.compile(L2); if (C2.errs.length < C.errs.length || (C2.errs.length === C.errs.length && C2.warns.length <= C.warns.length)) { L = L2; C = C2; } } catch (e) { if (e?.code === 'cancelled') throw e; }
    }
    openLesson(L); save(L);
  } catch (e) { if (A.left) return; if (prev && note != null) openLesson(prev); else { confirmView(); if (e?.code !== 'cancelled') $('cMsg').textContent = errText(e); } if (prev && note != null && e?.code !== 'cancelled') say(errText(e)); }
}
function patch(sol, p) { const s = JSON.parse(JSON.stringify(sol)); if (!p || typeof p !== 'object') return s; for (const k of ['consts', 'tables', 'answers', 'conclusion', 'sanity', 'example']) if (p[k] !== undefined && !(Array.isArray(p[k]) && !p[k].length) && p[k] !== '') s[k] = p[k]; for (const i in p.steps || {}) if (s.steps[i] && p.steps[i]?.kind) s.steps[i] = p.steps[i]; for (const x of [...(p.insert || [])].sort((a, b) => b.before - a.before)) if (x.step?.kind) s.steps.splice(x.before, 0, x.step); return s; }

/* ---------- الدرس ---------- */
function openLesson(L, over, at) {
  A.L = L; A.over = over || null; if (!L.demo) A.read = { off: [], choices: [], ...L.read }; const C = A.C = Compile.compile(L, over || {}); show('lesson'); $('after').hidden = true; const keepLast = n => { if (!L.demo) try { sessionStorage.setItem('khatwa.last', JSON.stringify({ L, over: A.over, s: n })); } catch {} }; keepLast(at || 0);
  $('lT').textContent = L.title; $('lS').textContent = L.topic || ''; $('lS').dir = 'auto'; $('saveBtn').hidden = !!L.demo; saveState();
  const T = [], bad = C.steps.filter(s => s.ok === false).length, un = C.steps.filter(s => s.ok === null && ['derive', 'note', 'graph', 'draw'].includes(s.kind)).length;
  T.push(bad ? [1, 'الحساب', `${bad} خطوة ما قدرنا نتحقق منها، لا تعتمد عليها`] : [0, 'الحساب', 'كل النواتج محسوبة ومفحوصة آلياً']);
  if (over) T.push([0, 'الأرقام', 'حل بأرقام جديدة، غير أرقام السؤال']);
  if (C.example) T.push(C.example.ok ? [0, 'مثال الكتاب', 'نفس الخطوات أعطت جواب المثال'] : [1, 'مثال الكتاب', 'خطواتنا ما أعطت جواب المثال، راجع الطريقة']);
  for (const a of C.answers) if (a.match) T.push(a.match === 'off' ? [1, 'جواب الكتاب', `${a.label}: عندنا ${Engine.fmt(a.v.v, a.v.d)} وعند الكتاب ${Engine.fmt(a.book)}`] : [0, 'جواب الكتاب', `${a.label}: ${a.match === 'ok' ? 'مطابق' : `قريب، الفرق من التقريب (${Engine.fmt(a.book)})`}`]);
  if (C.warns.some(w => /بدون مصدر/.test(w))) T.push([1, 'للتأكد', 'فيه رقم داخل العمليات ما هو من السؤال، راجعه مع كتابك']);
  if (L.lib || L.calc) T.push([0, 'المصدر', L.lib ? 'مكتبة القوانين' : 'الحاسبة، بدون ذكاء اصطناعي']); const md = !L.calc && calcOk(L.sol.model);
  for (const c of L.sol.consts || []) if (/افتراض/.test(c.source || '')) T.push([1, 'افتراض', `${c.name || c.sym} = ${c.value}`]);
  if (un) T.push([0, 'للمراجعة', `${un} خطوة شرح أو رسم ما ينطبق عليها تحقق بالحساب`]);
  const li = T.filter(t => !t[0]).map(([, k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('');
  $('trust').innerHTML = T.filter(t => t[0]).map(([, k, v]) => `<div class="bad">${ico('warn')}<b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('') + (over ? '<div class="alt"><span>هذا الحل بأرقامك الجديدة.</span><button class="lk" id="orig">ارجع لأرقام السؤال</button></div>' : '') + (md ? '<div class="alt"><span>النموذج جاهز. الحاسبة تحله لك مجاناً.</span><button class="lk" id="toCalc">حل النموذج</button></div>' : '') + `<details><summary>${ico(bad ? 'warn' : 'ok')}${bad ? 'فيه خطوات ما تأكدنا منها' : 'النواتج مفحوصة'}</summary>${li}</details>`;
  if (md) $('toCalc').onclick = () => openCalc(L.sol.model); if (over) $('orig').onclick = () => openLesson(L);
  $('stepsN').textContent = cnt(C.steps.length, 'خطوة وحدة', 'خطوتين', 'خطوات', 'خطوة'); $('stepsBox').open = matchMedia('(min-width:1000px)').matches; $('steps').innerHTML = C.steps.map((s, i) => `<li><button data-i="${i}"><span>${i + 1}</span>${esc(s.title)}</button></li>`).join('');
  A.player?.destroy(); A.player = new Player($('board'), C, { speed: LS.get('speed', 1), onSpeed: v => LS.set('speed', v), s: at || 0, onStep: (s, b) => { keepLast(s); if (s === C.steps.length - 1 && b === C.steps[s].beats.length - 1) $('after').hidden = false; [...$('steps').querySelectorAll('button')].forEach((b, i) => { b.className = i === s ? 'cur' : i < s ? 'past' : ''; b.toggleAttribute('aria-current', i === s); if (i === s) { const l = $('steps'); if (l.scrollHeight > l.clientHeight) l.scrollTop = b.offsetTop - l.clientHeight / 2; } }); if (A.pane === 'ask' && $('askN')) $('askN').textContent = `الخطوة ${s + 1}: ${C.steps[s].title}`; } });
  pane(A.pane); A.player.play();
}
$('steps').onclick = e => { const b = e.target.closest('button'); if (b) { A.player.pause(); A.player.go(+b.dataset.i, 0); $('board').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
$('toolTabs').onclick = e => { const p = e.target.dataset.p; if (p) pane(p); };
$('after').onclick = e => { const p = e.target.dataset.p; if (p) { pane(p); $('work').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } };
const say = t => { const m = $('pMsg'); if (m) m.textContent = t; };
function pane(p) {
  A.pane = p; const L = A.L, C = A.C, P = $('panel'), R = L.read; $('toolTabs').querySelectorAll('button').forEach(b => { b.className = b.dataset.p === p ? 'on' : ''; b.setAttribute('aria-selected', b.dataset.p === p); });
  if (p === 'ask') {
    P.innerHTML = `<p id="askN">الخطوة ${A.player.s + 1}: ${esc(A.player.st.title)}</p><div class="row" style="margin-top:4px"><button class="go2" id="simple">اشرحها أبسط</button></div><label class="fl" for="askT">أو اسأل عنها</label><textarea id="askT" rows="2" placeholder="مثلاً: ليش قسمنا على 3؟"></textarea><div class="row"><button class="q2" id="askB">اسأل</button>${L.demo ? '' : `<button class="q2" id="redo">${L.lib || L.calc ? 'حلها بالذكاء الاصطناعي بملاحظتي' : 'أعد الحل بملاحظتي'}</button>`}</div><p id="pMsg" class="msg" role="status"></p><div id="askA" class="ans" aria-live="polite"></div>`;
    const go = async q => { const ck = !q && L.id + ':' + A.player.s, old = ck && (L.ex?.[A.player.s]); if (old && !A.over) { A.player.pause(); $('askA').innerHTML = rich(old, C); return; } if (!await ready()) return say('الشرح المبسط متوقف الآن.'); if (!await Code.ensure()) return; A.player.pause(); const o = $('askA'), i = A.player.s; say(''); o.textContent = 'نكتب لك شرح أبسط...'; $('simple').disabled = $('askB').disabled = true; A.ctl = new AbortController; try { const res = await sample(PROMPT.ask(L, C, i, q), { signal: A.ctl.signal, modelTier: 'ask', effort: 'low', onText: ({ text }) => o.innerHTML = rich(text, C) }); if (!q && !A.over && !res.truncated) { (L.ex ||= {})[i] = res.text; if (A.saved.some(x => x.id === L.id)) save(L); } } catch (e) { o.innerHTML = e?.text ? rich(e.text, C) : ''; if (e?.code === 'bad_code') await Code.ask('الرمز غير صحيح. تأكد منه وجرّب مرة ثانية.'); else if (e?.code !== 'cancelled') say(errText(e)); } if ($('simple')) $('simple').disabled = $('askB').disabled = false; };
    $('simple').onclick = () => go(); $('askB').onclick = () => { const q = $('askT').value.trim(); q ? go(q) : say('اكتب سؤالك أول.'); }; if ($('redo')) $('redo').onclick = () => { const q = $('askT').value.trim(); if (!q) return say('اكتب وش الغلط أو وش تبي يتغير، مثل: الكتاب يستخدم n-1.'); solveIt(q); };
  } else if (p === 'nums' && L.calc) {
    P.innerHTML = '<p>عدّل المعادلة أو الأرقام، والحل ينعاد فوراً.</p><button class="go2" id="toForm">افتحها في الحاسبة</button>'; $('toForm').onclick = () => openCalc(L.calc.text, L.calc.vals, L.calc.opts);
  } else if (p === 'nums' && L.lib) {
    P.innerHTML = '<p>غيّر الأرقام أو عدد الصفوف أو نوع الاختبار، والحل ينعاد فوراً.</p><button class="go2" id="toForm">عدّل الأرقام</button>'; $('toForm').onclick = () => lawForm({ id: L.lib, vals: Object.fromEntries(R.givens.map(g => [g.id, A.over?.vars?.[g.id] ?? g.value])), opts: { ...L.libo }, tables: R.tables.map(t => ({ cols: t.cols, rows: A.over?.tables?.[t.id] || t.rows })) });
  } else if (p === 'nums') {
    const v = i => A.over?.vars?.[i] ?? C.V[i]?.v, tb = (R.tables || []).map(t => ({ ...t, rows: A.over?.tables?.[t.id] || t.rows }));
    P.innerHTML = `<p>غيّر أي رقم، والحل كله ينعاد فوراً بنفس الخطوات.</p>${R.givens.filter(g => C.V[g.id]).map(g => `<div class="quiz"><label for="n_${g.id}">${rich(`$${g.sym}$`)} ${esc(g.name)}</label><input id="n_${g.id}" inputmode="decimal" value="${v(g.id)}"></div>`).join('')}${tb.map((t, k) => `<div class="ed"><p>${esc(t.title)}</p><div class="wide"><table><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${t.rows.map((r, i) => `<tr>${r.map((c, j) => `<td><input id="nt_${k}_${i}_${j}" value="${esc(c)}" aria-label="صف ${i + 1} عمود ${j + 1}"></td>`).join('')}</tr>`).join('')}</table></div></div>`).join('')}<div class="row"><button class="go2" id="reNum">احسب بالأرقام الجديدة</button></div><p id="pMsg" class="msg" role="status"></p>`;
    $('reNum').onclick = () => { const vars = {}, tables = {}; for (const g of R.givens) if (C.V[g.id]) { const x = Compile.num($('n_' + g.id).value); if (x == null) return say(`قيمة ${g.name} لازم تكون رقم.`); vars[g.id] = x; } tb.forEach((t, k) => tables[t.id] = t.rows.map((r, i) => r.map((_, j) => { const s = $(`nt_${k}_${i}_${j}`).value; return Compile.num(s) ?? s; }))); const c = Compile.compile(L, { vars, tables }); if (c.errs.length) return say('بهذي الأرقام الحل ما ينفع: ' + c.errs[0].replace(/^.*?: /, '')); openLesson(L, { vars, tables }); $('board').scrollIntoView({ block: 'center' }); };
  } else if (p === 'quiz') {
    const o = Compile.vary(L) || (A.quizBase = null); const c = Compile.compile(L, o || {}); const q = [...new Map([...Object.entries(c.V).filter(([k, v]) => v.step && !v.hide && !/^(chk[LR]\d|v[LR]$)/.test(k))]).entries()]; if (!q.length) { P.innerHTML = '<p>هذا الحل ما فيه نواتج رقمية نختبرك فيها. جرّب معادلة ثانية.</p><button class="go2" id="toForm">افتح الحاسبة</button>'; $('toForm').onclick = () => openCalc(L.calc?.text || '', L.calc?.vals, L.calc?.opts); return; }
    P.innerHTML = `<p>${o ? 'نفس السؤال بأرقام جديدة. حلّه بورقتك، ثم اكتب نواتجك.' : 'حل السؤال بنفسك بدون ما تشوف الشرح، ثم اكتب نواتجك.'}</p>${o ? `<div class="quiz">${R.givens.filter(g => c.V[g.id]).map(g => `<span>${rich(`$${g.sym}$`)} ${esc(g.name)}</span><b dir="ltr">${Engine.fmt(c.V[g.id].v)} ${esc(g.unit)}</b>`).join('')}</div>` : ''}${o && Object.keys(o.tables).length ? R.tables.map(t => `<div class="tb wide"><table dir="ltr"><tr>${t.cols.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${o.tables[t.id].map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`).join('') : ''}<div class="quiz">${q.map(([id, v]) => `<label for="z_${id}">${rich(`$${v.tex}$`)} ${esc(v.name)}</label><input id="z_${id}" inputmode="decimal" autocomplete="off"><p id="zr_${id}" hidden></p>`).join('')}</div><div class="row"><button class="go2" id="zc">صحح لي</button><button class="q2" id="zs">شوف الحل</button>${o ? '<button class="q2" id="zn">أرقام ثانية</button>' : ''}</div><p id="pMsg" class="msg" role="status"></p>`;
    $('zc').onclick = () => { let first = true, any = false; for (const [id, v] of q) { const s = $('z_' + id).value, x = Compile.num(s), e = $('zr_' + id); e.hidden = s === ''; if (s === '') continue; any = true; const ok = x != null && Math.abs(x - v.v) <= Math.max(.01 * Math.abs(v.v), 1e-9, v.d != null ? .6 * 10 ** -v.d : 0); e.className = ok ? 'right' : 'wrong'; e.textContent = ok ? 'صح' : x == null ? 'اكتب رقم' : first ? `مو صحيح، والغلط بدأ من هنا. راجع الخطوة ${v.step}.` : 'مو صحيح، وممكن يكون السبب الخطوة اللي قبلها.'; if (!ok) first = false; } say(any ? '' : 'اكتب ناتج واحد على الأقل.'); };
    $('zs').onclick = () => openLesson(L, o || undefined); if (o) $('zn').onclick = () => pane('quiz');
  } else {
    const t = [L.topic || L.title, R.method].filter(Boolean).join(' ').replace(/·/g, ' '), u = encodeURIComponent; const short = R.question.slice(0, 140);
    P.innerHTML = `<p>روابط بحث جاهزة باسم الطريقة، تفتح في صفحة ثانية.</p><div class="links">${[['يوتيوب: أمثلة محلولة بالإنجليزي', 'https://www.youtube.com/results?search_query=' + u(t + ' solved example')], ['يوتيوب: شرح بالعربي', 'https://www.youtube.com/results?search_query=' + u('شرح ' + L.title + ' ' + (R.method || ''))], ['قوقل: أمثلة محلولة', 'https://www.google.com/search?q=' + u(t + ' solved examples')], ['قوقل: نص السؤال نفسه', 'https://www.google.com/search?q=' + u(short)]].map(([a, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${a}</a>`).join('')}</div>`;
  }
}

/* ---------- الحفظ ---------- */
const col = () => db.collection('data/users/' + uid);
async function save(L) {
  if (L.demo) return; const d = { title: L.title, topic: L.topic || '', at: Date.now(), json: JSON.stringify(L) };
  try { if (db && uid) await col().doc(L.id).set(d); else { const a = LS.get('lessons', []).filter(x => x.id !== L.id); a.unshift({ id: L.id, ...d }); LS.set('lessons', a.slice(0, 40)); } A.saved = [{ id: L.id, ...d }, ...A.saved.filter(x => x.id !== L.id)]; if (A.L?.id === L.id) saveState(); savedView(); return true; } catch { toast('ما انحفظ الدرس. جرّب مرة ثانية.'); return false; }
}
const saveState = () => { const y = A.saved.some(x => x.id === A.L.id), b = $('saveBtn'); b.innerHTML = y ? `${ico('ok')}محفوظ` : 'احفظ الدرس'; b.classList.toggle('done', y); };
$('saveBtn').onclick = async () => { if (A.saved.some(x => x.id === A.L.id)) { location.hash = 'lessons'; return; } if (await save(A.L)) toast('انحفظ في دروسي'); };
function openSaved(id) { const s = A.saved.find(x => x.id === id); A.pics = []; thumbs(); try { openLesson(JSON.parse(s.json)); } catch { toast('ما قدرنا نفتح هذا الدرس.'); } }
function savedView() { $('saved').innerHTML = A.saved.map(s => `<div class="les"><button data-o="${esc(s.id)}">${esc(s.title)}<small><span dir="auto">${esc(s.topic)}</span><span>${new Date(s.at).toLocaleDateString('ar-SA-u-ca-gregory-nu-latn')}</span></small></button><button class="lk" data-x="${esc(s.id)}">حذف</button></div>`).join('') || '<div class="empty"><h2>ما عندك دروس محفوظة</h2><p>أي سؤال تصوّره وتحله ينحفظ هنا تلقائياً. ودروس القوانين تحفظها بزر «احفظ الدرس».</p><a class="go2" href="#home">حل سؤال</a></div>'; againView(); }
$('saved').onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) openSaved(b.dataset.o); else if (b.dataset.sure) { const id = b.dataset.x; try { if (db && uid) await col().doc(id).delete(); LS.set('lessons', LS.get('lessons', []).filter(x => x.id !== id)); A.saved = A.saved.filter(x => x.id !== id); savedView(); toast('انحذف الدرس'); } catch { b.textContent = 'ما انحذف'; } } else { b.dataset.sure = 1; b.textContent = 'أكّد الحذف'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'حذف'; } }, 4000); } };

/* ---------- البداية ---------- */
let boot = null, use = null;
function start() {
savedView(); route();
use = async n => { try { return await window.claude?.use?.(n) ?? null; } catch { return null; } };
boot = use('sample').then(s => { sample = s; samplePending = false; });
(async () => { const [d, u] = await Promise.all([use('db'), use('user')]); try { uid = u && await u.id(); } catch {} if (d && uid) db = d; try { if (db) A.saved = (await col().get()).docs.map(x => ({ id: x.id, ...x.data() })); else A.saved = LS.get('lessons', []); } catch { A.saved = LS.get('lessons', []); } A.saved.sort((a, b) => b.at - a.at); savedView(); })();
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ v: A.view, form: A.form, read: A.read, L: A.L, over: A.over, s: A.player?.s, text: $('qtext').value }));
const back = d => { if (!d) return; if (d.text) $('qtext').value = d.text; if (d.v === 'lesson' && d.L) openLesson(d.L, d.over, d.s); else if (d.v === 'confirm' && d.read) { A.read = d.read; confirmView(); } else if (d.v === 'lawform' && d.form) lawForm(d.form); else if (d.v === 'laws') { show('laws'); lawsView(); } }; hot?.ready ? hot.ready(back) : back(hot?.data);

}
