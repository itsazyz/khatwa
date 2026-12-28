/* مكتبة القوانين: كل قانون قالب يولّد درساً كاملاً بدون ذكاء اصطناعي.
   law(معرّف، مواد، قسم، اسم عربي، اسم إنجليزي، متى نستخدمه، القانون، معطيات، خطوات، نواتج، خيارات) */
const Lib = (() => {
  const all = [], by = Object.create(null), r = String.raw;
  const g = (id, sym, name, value, unit = '', keep) => ({ id, sym, name, value, unit, keep });
  const c = (id, sym, title, why, expr, o = {}) => ({ kind: 'calc', id, sym, title, why, expr, ...o });
  const f = (title, why, latex, terms = []) => ({ kind: 'formula', title, why, latex, terms: terms.map(([tex, text]) => ({ tex, text })) });
  const t = (table, title, why, fills) => ({ kind: 'table', table, title, why, fills });
  const d = (title, why, expr, yes, no) => ({ kind: 'decision', title, why, expr, yes, no });
  const ch = (title, why, x, y, series, marks = []) => ({ kind: 'chart', title, why, x: { label: x }, y: { label: y }, series, marks });
  const AL = g('al', r`\alpha`, 'مستوى الدلالة (ثقة 95% تعني 0.05)', .05, '', 1);
  const ALT = { id: 'alt', label: 'نوع الاختبار', items: [['two', 'طرفين (لا يساوي)'], ['right', 'طرف أيمن (أكبر من)'], ['left', 'طرف أيسر (أقل من)']] };
  const first = k => ({ ...ALT, items: [...ALT.items].sort((a, b) => (b[0] === k) - (a[0] === k)) });
  const L = i => String.fromCharCode(65 + i);

  function law(id, courses, cat, title, en, when, latex, givens, sol, answers, x = {}) {
    if (by[id]) throw Error('مكرر ' + id);
    const l = { id, courses, cat, title, en, when, latex, givens, sol, answers, opts: [], tables: [], ...x }; all.push(l); by[id] = l;
  }
  /* يبني الدرس من القالب بالقيم الجديدة، ويرفض القيم الناقصة أو غير المنطقية */
  function make(id, vals = {}, opts = {}, tables, question) {
    const l = by[id]; if (!l) throw Error('القانون غير موجود');
    const o = {}; for (const q of l.opts) o[q.id] = q.items.some(i => i[0] === opts[q.id]) ? opts[q.id] : q.items[0][0];
    const gs = l.givens.map(q => { const v = Compile.num(q.id in vals ? vals[q.id] : q.value); if (v == null) throw Error(`اكتب قيمة ${q.name}`); return { ...q, value: v }; });
    const al = gs.find(q => q.id === 'al'); if (al && !(al.value > 0 && al.value < .5)) throw Error('α لازم تكون بين 0 و0.5. ثقة 95% تعني 0.05');
    const tb = l.tables.map((q, k) => {
      let s = tables?.[k] || q; if (q.free) s = { ...s, rows: s.rows.filter(w => w.some(x => String(x ?? '').trim() !== '')) }; if (!s.rows.length) throw Error('الجدول فاضي');
      return { id: 'T' + (k + 1), title: q.title, cols: [...s.cols], rows: s.rows.map((w, i) => s.cols.map((_, j) => { const n = Compile.num(w[j]); if (n == null && !(q.text || [0]).includes(j)) throw Error(`كمّل الجدول: صف ${i + 1}، عمود ${s.cols[j]}`); return n ?? String(w[j] ?? ''); })) };
    });
    const T = tb[0], X = { v: Object.fromEntries(gs.map(q => [q.id, q.value])), o, T, n: T?.rows.length, m: T?.cols.length, R: k => `T1.${k}1:${k}${T.rows.length}` };
    l.check?.(X);
    const s = typeof l.sol === 'function' ? l.sol(X) : l.sol, S = Array.isArray(s) ? { steps: s } : s;
    const an = (S.answers || l.answers).map(a => { const q = S.steps.find(z => z.id === a); return { id: a, label: q?.title || a, book: null }; });
    if (!S.steps.some(z => z.kind === 'formula') && l.latex) S.steps = [f('القانون', l.when, l.latex), ...S.steps];
    return { id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), lib: id, libo: o, title: l.title, topic: l.en, calls: 0,
      read: { title: l.title, topic: l.en, question: question || `نطبّق: ${l.title}\n${gs.map(q => `${q.name}: ${q.value}${q.unit ? ' ' + q.unit : ''}`).join('\n')}`, givens: gs.map(({ keep, ...q }) => ({ ...q, from: question ? '' : `${q.name}: ${q.value}` })), tables: tb, required: an.map(a => a.label), method: l.en, book_answer: '' },
      sol: { ...S, answers: an, vary: l.novary ? [] : gs.filter(q => !q.keep || q.keep === 'near').map(q => q.id), near: gs.filter(q => q.keep === 'near').map(q => q.id), varyTables: l.varyT || [] } };
  }
  /* اختبار z أو t: القيمة الحرجة، الرسم، القيمة الاحتمالية، القرار */
  function tail(st, alt, df, about) {
    const z = !df, I = p => z ? `normInv(${p})` : `tInv(${p},${df})`, P = q => z ? `normCdf(${q})` : `tCdf(${q},${df})`, n = z ? 'z' : 't', two = alt === 'two', lf = alt === 'left', rng = `max(4,abs(${st})+0.6,cv+0.6)`;
    const no = `ما عندنا دليل كافي، فما نرفض $H_0$. يعني ما نقدر نقول إن ${about}.`, yes = `نرفض $H_0$. عندنا دليل إن ${about}.`, cmp = two ? `abs(${st}) > cv` : lf ? `${st} < -cv` : `${st} > cv`;
    return { finals: [{ expr: cmp, yes, no }], steps: [
      c('cv', `${n}_{${two ? r`\alpha/2` : r`\alpha`}${z ? '' : r`,\,df`}}`, 'القيمة الحرجة', `هذا الحد اللي بعده نعتبر النتيجة متطرفة. ${two ? 'الاختبار طرفين، فنقسم $\\alpha$ على 2.' : 'الاختبار طرف واحد، فكل $\\alpha$ في جهة وحدة.'}`, I(two ? '1-al/2' : '1-al'), { round: 3 }),
      ch('نشوفها على المنحنى', 'المنطقة المظللة منطقة الرفض. إذا وقعت قيمة الاختبار داخلها، نرفض الفرضية.', n, 'الكثافة', [{ name: n, fn: z ? 'normPdf(x)' : `tPdf(x,${df})`, from: `-${rng}`, to: rng, how: `نرسم توزيع ${n} لو كانت $H_0$ صحيحة.` }], [...(alt !== 'right' ? [{ type: 'shade', from: `-${rng}`, to: '-cv', label: '', how: 'منطقة الرفض من اليسار، قبل $-[[cv]]$.' }] : []), ...(!lf ? [{ type: 'shade', from: 'cv', to: rng, label: '', how: 'منطقة الرفض من اليمين، بعد $[[cv]]$.' }] : []), { type: 'v', x: st, label: `${n}₀`, how: `وقيمتنا هنا عند $[[${st}]]$.` }]),
      c('pv', 'P', 'القيمة الاحتمالية (P-value)', 'احتمال نحصل على نتيجة بهذا التطرف أو أكثر لو كانت $H_0$ صحيحة. إذا كانت أصغر من $\\alpha$ نرفض.', two ? `2*(1-${P(`abs(${st})`)})` : lf ? P(st) : `1-${P(st)}`, { round: 4 }),
      d('القرار', two ? 'نقارن قيمة الاختبار بدون إشارتها مع القيمة الحرجة.' : 'نقارن قيمة الاختبار بالقيمة الحرجة.', cmp, yes, no)] };
  }
  /* اختبار F من اليمين */
  const ftail = (st, d1, d2, yes, no) => ({ finals: [{ expr: `${st} > cv`, yes, no }], steps: [
    c('cv', r`F_{\alpha}`, 'القيمة الحرجة من جدول F', 'نحتاج درجتي حرية: الأولى للبسط والثانية للمقام.', `fInv(1-al,${d1},${d2})`, { round: 3 }),
    c('pv', 'P', 'القيمة الاحتمالية (P-value)', 'المساحة على يمين قيمة F المحسوبة.', `1-fCdf(${st},${d1},${d2})`, { round: 4 }),
    d('القرار', 'إذا كانت F المحسوبة أكبر من الجدولية، فالفرق أكبر من اللي تسويه الصدفة.', `${st} > cv`, yes, no)] });
  const than = (a, p, q) => ({ two: `${p} يختلف عن ${q}`, right: `${p} أكبر من ${q}`, left: `${p} أقل من ${q}` })[a];
  const hyp = (p, q, a, why = 'نكتب الفرضيتين أول شي. $H_0$ دايم فيها المساواة، و$H_1$ هي اللي نبحث عن دليل لها.') => f('الفرضيات', why, `H_0: ${p} = ${q} \\qquad H_1: ${p} ${{ two: r`\ne`, right: '>', left: '<' }[a]} ${q}`);
  /* فهرس مختصر يرسل مع قراءة الصورة، عشان نعرف إذا السؤال ينحل من المكتبة */
  const plain = s => s.replace(/\\(bar|hat|text|sigma|mu|alpha|beta|lambda|delta|eta)/g, '$1').replace(/[\\{}]/g, '');
  const index = () => all.map(l => `${l.id}|${l.en}|${l.givens.map(q => plain(q.sym) === q.id ? q.id : `${q.id}=${plain(q.sym)}`).join(',')}${l.tables.length ? `|table: ${l.tables[0].cols.join('/')}` : ''}${l.opts.length ? `|${l.opts.map(q => q.id + ':' + q.items.map(i => i[0]).join('/')).join(' ')}` : ''}`).join('\n');
  return { all, by, law, make, index, h: { r, g, c, f, t, d, ch, AL, ALT, first, L, tail, ftail, than, hyp } };
})();
if (typeof module !== 'undefined') { global.Engine = require('./engine.js'); global.Compile = require('./compile.js'); global.Lib = Lib; }
