/* الحاسبة: أي معادلة أو نظام معادلات أو نموذج LP/IP يكتبه الطالب، تنحل بالكود خطوة خطوة بدون ذكاء اصطناعي. */
const Solve = (() => {
  const E = Engine, GK = { 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'Δ': 'Delta', 'ε': 'epsilon', 'η': 'eta', 'θ': 'theta', 'λ': 'lambda', 'μ': 'mu', 'µ': 'mu', 'ρ': 'rho', 'σ': 'sigma', 'Σ': 'Sigma', 'τ': 'tau', 'φ': 'phi', 'ω': 'omega' }, GW = new Set(Object.values(GK));
  const uid = () => 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const clean = t => String(t || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/٫/g, '.').replace(/،/g, ',').replace(/؛/g, ';').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, ' pi ').replace(/([A-Za-z0-9)])(?=[α-ωΔΣµ])/g, '$1*').replace(/([α-ωΔΣµ])(?=[A-Za-zα-ωΔΣµ])/g, '$1*').replace(/[α-ωΔΣµ]/g, c => GK[c] || c).replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([A-Za-z0-9_.]+)/g, 'sqrt($1)').replace(/[{[]/g, '(').replace(/[}\]]/g, ')').replace(/[×·∙⋅]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-').replace(/≤|=<|⩽/g, '<=').replace(/≥|=>|⩾/g, '>=').replace(/\blog\s*\(/gi, 'log10(').replace(/\be\s*\^\s*\(/g, 'exp(').replace(/\be\s*\^\s*(-?[A-Za-z0-9_.]+)/g, 'exp($1)').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const symOf = n => { const m = /^([A-Za-z]+?)_?(\d+)$/.exec(n) || /^([A-Za-z]+)_([A-Za-z0-9]+)$/.exec(n), b = s => GW.has(s) ? '\\' + s : s.length > 1 ? `\\mathit{${s}}` : s; return m ? `${b(m[1])}_{${m[2]}}` : b(n.replace(/_/g, '')); };
  const isModel = t => /^\s*(max|min)(imi[sz]e)?\b/i.test(clean(t));
  const ids = n => { const s = []; E.walk(n, x => { if (x.t === 's' && !s.includes(x.id)) s.push(x.id); }); return s; };
  const count = (n, u) => { let k = 0; E.walk(n, x => { if (x.t === 's' && x.id === u) k++; }); return k; };
  const lines = t => clean(t).split(/[;\n]|,(?=[^,()]*=)/).map(s => s.trim()).filter(Boolean);
  const say = (e, l) => Error(`ما فهمنا «${l}». ${e.message.replace(/^.*?:\s*/, '')}`);

  /* ---------- الشجرة إلى نص ---------- */
  const P = { cmp: 0, '+': 1, neg: 1, '*': 2, '/': 2, '^': 3 };
  function str(n, map = {}) {
    const w = (x, k) => { const s = str(x, map); return (P[x.t] ?? 9) < k || (x.t === 'n' && x.v < 0 && k > 1) ? `(${s})` : s; };
    if (n.t === 'n') return n.tex ? 'pi' : String(n.v).includes('e') ? `(${n.v.toFixed(20).replace(/0+$/, '')})` : String(n.v);
    if (n.t === 's') return map[n.id] ?? n.id;
    if (n.t === '+') return n.a.map((x, i) => (n.s[i] < 0 ? '-' : i ? '+' : '') + w(x, 2)).join('');
    if (n.t === '*') return n.a.map(x => w(x, x.t === '/' ? 3 : 2)).join('*');
    if (n.t === '/') return `${w(n.a[0], 3)}/${w(n.a[1], 3)}`;
    if (n.t === '^') return `${w(n.a[0], 4)}^${w(n.a[1], 4)}`;
    if (n.t === 'neg') return '-' + w(n.a[0], 2);
    if (n.t === 'f') return `${n.f}(${n.a.map(x => str(x, map)).join(',')})`;
    throw Error('صيغة غير مدعومة');
  }
  const N = v => ({ t: 'n', v }), tx = n => E.tex(n, { sym: symOf });
  const add = (R, x, s) => R.t === 'n' && R.v === 0 && s > 0 ? x : R.t === '+' ? { t: '+', a: [...R.a, x], s: [...R.s, s] } : { t: '+', a: [R, x], s: [1, s] };
  const div = (R, x) => x.t === 'n' && x.v === 1 ? R : R.t === '/' ? { t: '/', a: [R.a[0], mul(R.a[1], x)] } : { t: '/', a: [R, x] };
  const mul = (R, x) => R.t === 'n' && R.v === 1 ? x : { t: '*', a: [...(R.t === '*' ? R.a : [R]), ...(x.t === '*' ? x.a : [x])] };
  const INV = { sqrt: [R => ({ t: '^', a: [R, N(2)] }), 'نربّع الطرفين عشان يروح الجذر.'], exp: [R => ({ t: 'f', f: 'ln', a: [R] }), 'ناخذ ln للطرفين عشان ينزل الأس.'], ln: [R => ({ t: 'f', f: 'exp', a: [R] }), 'نرفع e للطرفين عشان يروح ln.'], log10: [R => ({ t: '^', a: [N(10), R] }), 'نرفع 10 للطرفين عشان يروح log.'], normCdf: [R => ({ t: 'f', f: 'normInv', a: [R] }), 'نبحث في جدول Z بالعكس: من الاحتمال إلى القيمة.'], normInv: [R => ({ t: 'f', f: 'normCdf', a: [R] }), 'نرجع من قيمة Z إلى الاحتمال.'] };

  /* نعزل المجهول إذا ظهر مرة وحدة: كل خطوة نعكس آخر عملية */
  function isolate(l, r, u) {
    let T = l, R = r; const out = []; if (count(r, u)) { T = r; R = l; }
    for (let k = 0; T.t !== 's'; k++) {
      if (k > 30) return null; const i = T.a.findIndex(x => count(x, u)), x = T.a[i]; let why;
      if (T.t === '+') { const pos = T.s[i] > 0, rest = T.a.map((a, j) => [a, T.s[j]]).filter((_, j) => j !== i); if (pos) for (const [a, s] of rest) R = add(R, a, -s); else { let Q = N(0); for (const [a, s] of rest) Q = s > 0 ? add(Q, a, 1) : Q.t === 'n' && Q.v === 0 ? { t: 'neg', a: [a] } : add(Q, a, -1); R = R.t === '+' ? { t: '+', a: [Q, { ...R }], s: [1, -1] } : add(Q, R, -1); } why = `ننقل $${rest.map(([a]) => tx(a)).join(',\\ ')}$ للطرف الثاني ونعكس الإشارة.`; }
      else if (T.t === '*') { const o = T.a.filter((_, j) => j !== i), q = o.length > 1 ? { t: '*', a: o } : o[0]; R = div(R, q); why = `نقسم الطرفين على $${tx(q)}$.`; }
      else if (T.t === '/') { if (i === 0) { R = mul(R, T.a[1]); why = `نضرب الطرفين في $${tx(T.a[1])}$.`; } else { R = div(T.a[0], R); why = 'المجهول في المقام، فنبدّل مكانه مع الطرف الثاني.'; } }
      else if (T.t === '^') { if (i === 0) { const e = T.a[1]; R = e.t === 'n' && e.v === 2 ? { t: 'f', f: 'sqrt', a: [R] } : { t: '^', a: [R, { t: '/', a: [N(1), e] }] }; why = e.t === 'n' && e.v === 2 ? 'ناخذ الجذر التربيعي للطرفين (القيمة الموجبة).' : `نرفع الطرفين للأس $1/${tx(e)}$.`; } else { R = { t: '/', a: [{ t: 'f', f: 'ln', a: [R] }, { t: 'f', f: 'ln', a: [T.a[0]] }] }; why = 'المجهول في الأس، فناخذ ln للطرفين ونقسم.'; } }
      else if (T.t === 'neg') { R = { t: 'neg', a: [R] }; why = 'نضرب الطرفين في -1.'; }
      else if (T.t === 'f' && INV[T.f]) { R = INV[T.f][0](R); why = INV[T.f][1]; }
      else return null;
      T = x; out.push({ latex: `${tx(T)} = ${tx(R)}`, why });
    }
    return { R, out };
  }
  const env = vals => ({ sym: id => { if (!(id in vals)) throw Error(id); return vals[id]; }, cell: () => { throw Error('x'); } });
  const evalAt = (n, vals) => E.run(n, env(vals));
  const num = v => { const s = +(+v).toPrecision(12); return s; };

  /* ---------- قراءة المعادلات ---------- */
  function parse(text) {
    const L = lines(text); if (!L.length) throw Error('اكتب معادلة أول');
    return L.map(l => { if (/[<>]/.test(l)) throw Error('فيه علامة أكبر أو أصغر. إذا هذا نموذج LP ابدأه بكلمة Max أو Min'); const p = l.split('='); if (p.length > 2) throw Error(`«${l}» فيه أكثر من علامة =`); try { return p.length === 2 ? { src: l, l: E.parse(p[0]), r: E.parse(p[1]) } : { src: l, r: E.parse(p[0]) }; } catch (e) { throw say(e, l); } });
  }
  function names(text) { if (isModel(text)) return []; const s = []; for (const q of parse(text)) for (const n of [q.l, q.r]) if (n) for (const i of ids(n)) if (!s.includes(i)) s.push(i); return s; }
  /* هل نقدر نقترح الحاسبة على نص كتبه الطالب؟ */
  function looks(t) { const c = clean(t).trim(); if (!c || /[\u0600-\u06ff]/.test(c)) return null; if (isModel(c)) { try { model(c); return 'model'; } catch { return null; } } if (!/[=+*/^]|sqrt/.test(c) || /[A-Za-z]{9,}|[?]|\b(the|and|is|of|find|what|how|with|for|a)\b/i.test(c)) return null; try { return names(c).length <= 14 ? 'eq' : null; } catch { return null; } }

  function build(text, vals = {}, opts = {}) {
    if (isModel(text)) return lpLesson(text, opts);
    const Q = parse(text), all = names(text), V = {}, given = []; for (const n of all) { const v = Compile.num(vals[n]); if (v != null) { V[n] = v; given.push(n); } else if (vals[n] != null && String(vals[n]).trim() !== '') throw Error(`قيمة ${n} لازم تكون رقم`); }
    const steps = [], consts = [], tables = [], answers = [], known = { ...V }; let todo = Q.map((q, i) => ({ ...q, i })), nAns = 0, single = Q.length === 1;
    const miss = q => [...new Set([q.l, q.r].filter(Boolean).flatMap(ids))].filter(n => !(n in known));
    const isId = n => /^[A-Za-z][A-Za-z0-9_]*$/.test(n);
    const check = (q, u) => { if (!q.l) return; const k = q.i + 1; steps.push({ kind: 'calc', id: 'chkL' + k + u, sym: '\\text{LHS}', title: `نتأكد: الطرف الأول`, why: 'نرجع القيمة للمعادلة الأصلية. لازم يطلع الطرفين نفس الرقم.', expr: str(q.l) }, { kind: 'calc', id: 'chkR' + k + u, sym: '\\text{RHS}', title: 'نتأكد: الطرف الثاني', why: 'نحسب الطرف الثاني بنفس الأرقام.', expr: str(q.r) }, { kind: 'decision', title: 'هل الطرفين متساويين؟', why: 'إذا تساووا فالحل صحيح.', expr: `abs(chkL${k + u}-chkR${k + u}) <= max(1,abs(chkL${k + u}))/1000`, yes: 'متساويين، فالحل صحيح.', no: 'ما تساووا، راجع المعادلة.' }); };
    while (todo.length) {
      const q = todo.find(q => miss(q).length <= 1); if (!q) break; todo = todo.filter(x => x !== q); const [u] = miss(q);
      if (!u) {
        if (!q.l) { nAns++; const id = 'R' + (nAns > 1 ? nAns : ''); let i2 = id; while (i2 in known) i2 += '_'; steps.push({ kind: 'calc', id: i2, sym: 'R' + (nAns > 1 ? `_{${nAns}}` : ''), title: 'نحسب المقدار', why: 'نبدأ بالأقواس، ثم الأسس، ثم الضرب والقسمة، ثم الجمع والطرح.', expr: str(q.r) }); answers.push(i2); }
        else check(q, ''); continue;
      }
      const f = x => { const m = { ...known, [u]: x }; return evalAt(q.l, m) - evalAt(q.r, m); };
      if (!q.l) throw Error(`اكتب قيمة ${u}، لأن هذا مقدار وما فيه علامة =`);
      const pl = q.l.t === 's' && q.l.id === u && !count(q.r, u), pr = q.r.t === 's' && q.r.id === u && !count(q.l, u), c = count(q.l, u) + count(q.r, u);
      if (pl || pr) { const ex = pl ? q.r : q.l; known[u] = evalAt(ex, known); steps.push({ kind: 'calc', id: u, sym: symOf(u), title: `نحسب ${u}`, why: 'المجهول لحاله في طرف، فنعوّض ونحسب مباشرة.', expr: str(ex) }); answers.push(u); continue; }
      const iso = c === 1 ? isolate(q.l, q.r, u) : null; let ok = false;
      if (iso) { try { const v = evalAt(iso.R, known); ok = Math.abs(f(v)) <= 1e-6 * Math.max(1, Math.abs(evalAt(q.l, { ...known, [u]: v }))); if (ok) known[u] = v; } catch {} }
      if (ok) { steps.push({ kind: 'derive', title: `نخلي ${u} لحاله`, why: 'نعكس العمليات وحدة وحدة. اللي نسويه في طرف نسويه في الثاني.', lines: [{ latex: `${tx(q.l)} = ${tx(q.r)}`, why: 'المعادلة الأصلية.' }, ...iso.out] }, { kind: 'calc', id: u, sym: symOf(u), title: `نحسب ${u}`, why: 'الآن نعوّض بالأرقام.', expr: str(iso.R) }); answers.push(u); check(q, u); continue; }
      /* خطي أو تربيعي: نطلع المعاملات من قيم الدالة */
      const po = poly(f), S = symOf(u);
      if (po && po.d === 0) throw Error(Math.abs(po.c) < 1e-9 ? `أي قيمة لـ ${u} تحقق المعادلة` : 'المعادلة ما لها حل');
      const orig = { latex: `${tx(q.l)} = ${tx(q.r)}`, why: 'المعادلة الأصلية.' }, sg = v => (v < 0 ? '-' : '+') + ' ' + E.ntex(Math.abs(v)), K = (id, sym, v, name) => { while (id in known || consts.some(c => c.id === id) || all.includes(id)) id += 'k'; consts.push({ id, sym, value: num(v), name, source: 'بعد التبسيط' }); return id; };
      if (po && po.d === 1) { steps.push({ kind: 'derive', title: 'نجمع الحدود المتشابهة', why: `نجمع كل حدود ${u} في طرف والأرقام في الطرف الثاني.`, lines: [orig, { latex: `${E.ntex(num(po.b))}\\,${S} ${sg(num(po.c))} = 0`, why: 'ننقل كل شي لطرف واحد ونجمع المتشابه.' }] }); const b = K('kb', 'b', po.b, `معامل ${u}`), c0 = K('kc', 'c', po.c, 'الثابت'); known[u] = -po.c / po.b; steps.push({ kind: 'calc', id: u, sym: S, title: `نحسب ${u}`, why: 'ننقل الثابت ونقسم على المعامل.', expr: `-${c0}/${b}` }); answers.push(u); check(q, u); continue; }
      if (po && po.d === 2) {
        steps.push({ kind: 'derive', title: 'نرتبها كمعادلة تربيعية', why: 'المجهول مرفوع للأس 2، فنخلي الطرف الثاني صفر ونستخدم القانون العام.', lines: [orig, { latex: `${E.ntex(num(po.a))}\\,${S}^2 ${sg(num(po.b))}\\,${S} ${sg(num(po.c))} = 0`, why: 'هذي الصورة القياسية.' }, { latex: `${S}=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}`, why: 'القانون العام.' }] });
        const a = K('ka', 'a', po.a, `معامل ${u}²`), b = K('kb', 'b', po.b, `معامل ${u}`), c0 = K('kc', 'c', po.c, 'الثابت'), dv = po.b ** 2 - 4 * po.a * po.c, D = 'disc' + u; steps.push({ kind: 'calc', id: D, sym: '\\Delta', title: 'المميز', why: 'يقول لنا كم حل: موجب حلين، صفر حل واحد، سالب ما فيه حل حقيقي.', expr: `${b}^2-4*${a}*${c0}` });
        const z = Math.abs(dv) < 1e-9 * Math.max(1, po.b ** 2); if (dv < 0 && !z) { steps.push({ kind: 'decision', title: 'هل فيه حل حقيقي؟', why: 'ما ناخذ جذر رقم سالب.', expr: `${D} >= 0`, yes: '', no: 'المميز سالب، فما فيه حل حقيقي.' }); answers.push(D); if (!single) throw Error(`المعادلة «${q.src}» ما لها حل حقيقي`); continue; }
        const r1 = (-po.b + Math.sqrt(z ? 0 : dv)) / (2 * po.a), r2 = (-po.b - Math.sqrt(z ? 0 : dv)) / (2 * po.a), sq = z ? '0' : `sqrt(${D})`;
        if (single && !z) { steps.push({ kind: 'calc', id: u + '1', sym: `${S}_1`.replace(/(_\{[^}]*\})_1/, '$1^{(1)}'), title: 'الحل الأول (مع +)', why: 'ناخذ إشارة الجمع.', expr: `(-${b}+${sq})/(2*${a})` }, { kind: 'calc', id: u + '2', sym: `${S}_2`.replace(/(_\{[^}]*\})_2/, '$1^{(2)}'), title: 'الحل الثاني (مع -)', why: 'ناخذ إشارة الطرح.', expr: `(-${b}-${sq})/(2*${a})` }); answers.push(u + '1', u + '2'); }
        else { const p = !z && Math.max(r1, r2) === r2 ? '-' : '+'; known[u] = Math.max(r1, r2); steps.push({ kind: 'calc', id: u, sym: S, title: `نحسب ${u}`, why: z ? 'المميز صفر، فالحل واحد.' : 'ناخذ الحل الأكبر، لأنه المنطقي للكميات الموجبة.', expr: z ? `-${b}/(2*${a})` : `(-${b}${p}${sq})/(2*${a})` }); answers.push(u); check(q, u); } continue;
      }
      /* غير ذلك: تنصيف الفترة */
      const rt = roots(f); if (!rt.length) throw Error(`ما لقينا قيمة لـ ${u} تحقق المعادلة. تأكد من الأرقام`);
      const [lo, hi, x0] = rt[0], id = 'Bis' + (nAns++ || ''), g = { t: '+', a: [q.l, q.r], s: [1, -1] }, at = c => str(g, { [u]: `${id}.${c}{r}` });
      steps.push({ kind: 'derive', title: 'نجهز المعادلة للحل العددي', why: `${u} ما ينعزل بخطوات عادية، فنستخدم طريقة التنصيف (Bisection).`, lines: [orig, { latex: `f(${S}) = ${tx(q.l)} - \\left(${tx(q.r)}\\right)`, why: 'نبي القيمة اللي تخلي الفرق صفر.' }] });
      tables.push({ id, title: 'Bisection', cols: ['n', 'a', 'b', 'm', 'f(a)', 'f(m)'], rows: Array.from({ length: 8 }, (_, i) => [String(i + 1), i ? '' : num(lo), i ? '' : num(hi), '', '', '']) });
      steps.push({ kind: 'table', table: id, title: 'ننصّف الفترة', why: `f تغيّر إشارتها بين ${E.fmt(lo)} و${E.fmt(hi)}، فالحل بينهم. كل مرة ناخذ النص ونترك الجهة اللي ما فيها تغيّر.`, fills: Array.from({ length: 8 }, (_, i) => i + 1).flatMap(k => [...(k > 1 ? [{ cell: `B${k}`, expr: `if(${id}.E${k - 1}*${id}.F${k - 1}<=0,${id}.B${k - 1},${id}.D${k - 1})`, round: 5 }, { cell: `C${k}`, expr: `if(${id}.E${k - 1}*${id}.F${k - 1}<=0,${id}.D${k - 1},${id}.C${k - 1})`, round: 5 }] : []), { cell: `D${k}`, expr: `(${id}.B${k}+${id}.C${k})/2`, round: 5, ...(k === 1 ? { how: 'نص الفترة.' } : {}) }, { cell: `E${k}`, expr: at('B').replace(/\{r\}/g, k), round: 5 }, { cell: `F${k}`, expr: at('D').replace(/\{r\}/g, k), round: 5 }]) });
      known[u] = x0; consts.push({ id: u, sym: S, value: num(x0), name: u, source: 'من تكرار التنصيف 60 مرة' }); answers.push(u); check(q, u); if (rt.length > 1) steps.push({ kind: 'note', title: 'فيه حلول ثانية', why: '', text: `لقينا كمان قيم ثانية تحقق المعادلة: ${rt.slice(1, 4).map(r => E.fmt(num(r[2]))).join('، ')}` });
    }
    if (todo.length) system(todo, known, { steps, tables, answers, miss });
    if (!answers.length) { const all0 = Q.filter(q => q.l); if (!all0.length) throw Error('ما فيه شي نحسبه'); answers.push('chkL1', 'chkR1'); }
    const sol = { steps, consts, tables, vary: [], answers: [...new Set(answers)].map(a => ({ id: a, label: all.includes(a) ? a : steps.find(s => s.id === a)?.title || a, book: null })) };
    const gv = given.map(n => ({ id: n, sym: symOf(n), name: n, value: V[n], unit: '', from: '' }));
    sol.conclusion = 'الجواب: ' + sol.answers.map(a => a.id.startsWith('chk') ? '' : `${a.label} = [[${a.id}]]`).filter(Boolean).join('، ') + '.'; if (sol.conclusion === 'الجواب: .') sol.conclusion = 'فحصنا المعادلة بالأرقام اللي كتبتها.';
    return wrap({ title: Q.length > 1 ? 'حل المعادلات' : 'حل المعادلة', topic: 'Equation solver', q: lines(text).join('\n'), givens: gv, tables: [], req: sol.answers.map(a => a.label) }, sol, { text, vals, opts });
  }
  const wrap = (r, sol, calc) => ({ id: uid(), title: r.title, topic: r.topic, calls: 0, calc, read: { title: r.title, topic: r.topic, question: r.q, givens: r.givens, tables: r.tables, required: r.req, method: '', book_answer: '' }, sol });
  function poly(f) {
    try { const y = [-2, -1, 0, 1, 2, 3, 5].map(f), s = Math.max(1, ...y.map(Math.abs)), c = y[2], a = (y[3] + y[1]) / 2 - c, b = (y[3] - y[1]) / 2, g = x => a * x * x + b * x + c; if ([[-2, 0], [2, 4], [3, 5], [5, 6]].some(([x, i]) => Math.abs(g(x) - y[i]) > 1e-9 * s)) return null; const z = v => Math.abs(v) < 1e-11 * s ? 0 : num(v); return { a: z(a), b: z(b), c: z(c), d: z(a) ? 2 : z(b) ? 1 : 0 }; } catch { return null; }
  }
  function roots(f) {
    const g = x => { try { return f(x); } catch { return NaN; } }, X = []; for (let e = 6; e >= -6; e -= .05) X.push(-(10 ** e)); X.push(0); for (let e = -6; e <= 6; e += .05) X.push(10 ** e); const out = [];
    for (let i = 0; i < X.length - 1; i++) { let a = X[i], b = X[i + 1], A = g(a), B = g(b); if (A === 0) { if (!out.some(r => Math.abs(r[2] - a) < 1e-9)) out.push([a - .5, a + .7, a]); continue; } if (!(A * B < 0)) continue; const s = [a, b], top = Math.min(Math.abs(A), Math.abs(B)); for (let k = 0; k < 200; k++) { const m = (a + b) / 2, M = g(m); if (!isFinite(M)) break; if (A * M <= 0) { b = m; } else { a = m; A = M; } } const x = (a + b) / 2; if (Math.abs(g(x)) <= Math.max(1e-6, top * 1e-3)) out.push([...s, x]); }
    const nice = out.map(([a, b, x]) => { const p = Math.max(1, 10 ** Math.floor(Math.log10(Math.abs(x) || 1))); for (const w of [1, .1, .01, .001]) { const l = num(Math.floor(x / (p * w)) * p * w), h = num(l + p * w); if (g(l) * g(h) < 0) return [l, h, x]; } return [a, b, x]; });
    return nice.sort((p, q) => (q[2] > 0) - (p[2] > 0) || Math.abs(p[2]) - Math.abs(q[2]));
  }
  /* ---------- نظام معادلات خطية: حذف جاوس ---------- */
  function system(Q, known, o) {
    const U = [...new Set(Q.flatMap(o.miss))], n = U.length; if (Q.length < n) throw Error(`عندك ${n} مجاهيل (${U.join('، ')}) و${Q.length === 1 ? 'معادلة وحدة' : Q.length + ' معادلات'}. اكتب قيمة ${n - Q.length > 1 ? n - Q.length + ' منها' : 'واحد منها'} أو أضف معادلة`); if (n > 6) throw Error('الحد 6 مجاهيل'); if (Q.length > n) throw Error('المعادلات أكثر من المجاهيل. احذف الزايدة');
    if (Q.some(q => !q.l)) throw Error('كل سطر يحتاج علامة =');
    const M = Q.map(q => { const f = v => { const m = { ...known, ...v }; return evalAt(q.l, m) - evalAt(q.r, m); }, z = Object.fromEntries(U.map(u => [u, 0])); let c, a; try { c = f(z); a = U.map(u => num(f({ ...z, [u]: 1 }) - c)); const t = Object.fromEntries(U.map((u, i) => [u, 1.7 + i * .9])), t2 = Object.fromEntries(U.map((u, i) => [u, 3.1 - i * .7])); for (const p of [t, t2]) if (Math.abs(f(p) - (c + U.reduce((s, u, i) => s + a[i] * p[u], 0))) > 1e-7 * Math.max(1, Math.abs(f(p)))) throw 0; } catch { throw Error('المعادلات فيها ضرب أو أسس بين المجاهيل، والحاسبة تحل الأنظمة الخطية فقط'); } return [...a, num(-c)]; });
    const cols = ['المعادلة', ...U, 'الناتج'], C = E.colL, { steps, tables, answers } = o; tables.push({ id: 'M0', title: 'المصفوفة الموسعة', cols, rows: M.map((r, i) => [`(${i + 1})`, ...r]) });
    steps.push({ kind: 'derive', title: 'نرتب المعادلات', why: 'المجاهيل في طرف بنفس الترتيب، والأرقام في الطرف الثاني.', lines: M.map((r, i) => ({ latex: r.slice(0, n).map((a, j) => a ? `${a < 0 ? '-' : j && r.slice(0, j).some(Boolean) ? '+' : ''}${Math.abs(a) === 1 ? '' : E.ntex(Math.abs(a))}${symOf(U[j])}` : '').join(' ') + ` = ${E.ntex(r[n])}`, why: `المعادلة ${i + 1}: نحط معاملاتها في الصف ${i + 1} من الجدول.` })) });
    let A = M.map(r => [...r]), P = 'M0';
    for (let k = 0; k < n; k++) {
      let p = k; for (let i = k; i < n; i++) if (Math.abs(A[i][k]) > 1e-9) { p = i; break; } if (Math.abs(A[p][k]) < 1e-9) throw Error('النظام ما له حل وحيد: فيه معادلة تعتمد على الثانية'); if (k === n - 1) break;
      const perm = A.map((_, i) => i); [perm[k], perm[p]] = [perm[p], perm[k]]; const id = 'M' + (k + 1), B = perm.map(i => A[i]), nx = B.map((r, i) => i <= k ? [...r] : r.map((v, j) => { const w = v - r[k] / B[k][k] * B[k][j]; return Math.abs(w) < 1e-11 * Math.max(1, Math.abs(v)) ? 0 : w; }));
      tables.push({ id, title: `بعد حذف ${U[k]}`, cols, rows: B.map((_, i) => [`(${perm[i] + 1})`.replace(/\d+/, d => d) + (i > k ? "'".repeat(k + 1) : ''), ...cols.slice(1).map(() => '')]) });
      const K = C(k + 1), fl = []; B.forEach((_, i) => { const s = perm[i] + 1; for (let j = 0; j <= n; j++) { const c = C(j + 1); fl.push(i <= k ? { cell: c + (i + 1), expr: `${P}.${c}${s}` } : { cell: c + (i + 1), expr: `${P}.${c}${s}-${P}.${K}${s}/${P}.${K}${perm[k] + 1}*${P}.${c}${perm[k] + 1}`, how: i === k + 1 && j === 0 ? `الجديد = القديم ناقص (رقم ${U[k]} في صفه ÷ رقم ${U[k]} في الصف ${k + 1}) × الصف ${k + 1}.` : '' }); } });
      steps.push({ kind: 'table', table: id, title: `نحذف ${U[k]}`, why: `${p !== k ? 'نبدّل الصفوف أول لأن الرقم في مكان الحذف صفر. ' : ''}نبي ${U[k]} يصير صفر في كل المعادلات اللي تحت.`, fills: [...fl.filter(f => f.how), ...fl.filter(f => !f.how && +f.cell.slice(1) > k + 1), ...fl.filter(f => +f.cell.slice(1) <= k + 1)] }); A = nx; P = id;
    }
    for (let k = n - 1; k >= 0; k--) { const r = k + 1; steps.push({ kind: 'calc', id: U[k], sym: symOf(U[k]), title: `نحسب ${U[k]}`, why: k === n - 1 ? 'آخر معادلة بقى فيها مجهول واحد.' : 'نعوّض باللي عرفناه في المعادلة اللي فوق.', expr: `(${P}.${C(n + 1)}${r}${U.slice(k + 1).map((u, j) => `-${P}.${C(k + 2 + j)}${r}*${u}`).join('')})/${P}.${C(k + 1)}${r}`, formula: `\\dfrac{b${U.slice(k + 1).map((u, j) => ` - a_{${k + 2 + j}}\\,${symOf(u)}`).join('')}}{a_{${k + 1}}}` }); known[U[k]] = (A[k][n] - U.slice(k + 1).reduce((s, u, j) => s + A[k][k + 1 + j] * known[u], 0)) / A[k][k]; }
    answers.push(...U); const q = Q[Q.length - 1]; steps.push({ kind: 'calc', id: 'vL', sym: '\\text{LHS}', title: 'نتأكد من آخر معادلة', why: 'نعوّض القيم في المعادلة الأصلية.', expr: str(q.l) }, { kind: 'calc', id: 'vR', sym: '\\text{RHS}', title: 'الطرف الثاني', why: 'لازم يساوي الأول.', expr: str(q.r) }, { kind: 'decision', title: 'هل تساووا؟', why: 'إذا تساووا فالحل صحيح.', expr: 'abs(vL-vR) <= max(1,abs(vL))/1000', yes: 'متساويين، فالحل صحيح.', no: 'ما تساووا، راجع المعادلات.' });
  }

  /* ---------- كسور دقيقة ---------- */
  const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
  const fr = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  const F = { of: v => { v = +v.toPrecision(12); for (let d = 1; d <= 1000; d++) { const p = v * d; if (Math.abs(p - Math.round(p)) < 1e-9 * Math.max(1, Math.abs(p))) return fr(BigInt(Math.round(p)), BigInt(d)); } return fr(BigInt(Math.round(v * 1e6)), 1000000n); }, add: (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d), sub: (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d), mul: (a, b) => fr(a.n * b.n, a.d * b.d), div: (a, b) => fr(a.n * b.d, a.d * b.n), cmp: (a, b) => { const x = a.n * b.d - b.n * a.d; return x > 0n ? 1 : x < 0n ? -1 : 0; }, num: a => Number(a.n) / Number(a.d), floor: a => { const q = a.n / a.d; return a.n < 0n && a.n % a.d ? q - 1n : q; }, int: a => a.d === 1n, s: a => a.d === 1n ? String(a.n) : a.d > 9999n ? E.fmt(F.num(a), 4) : `${a.n}⁄${a.d}` };
  const Z0 = fr(0n), I1 = fr(1n), frac = a => F.sub(a, fr(F.floor(a))), sgn = a => a.n > 0n ? 1 : a.n < 0n ? -1 : 0;

  /* ---------- قراءة نموذج LP/IP ---------- */
  function model(text) {
    let t = clean(text).replace(/\b(subject\s*to|such\s*that|s\s*\.?\s*t\s*\.?)\s*:?/gi, '\n').replace(/\band\b/gi, ','); const first = /^\s*(max|min)(?:imi[sz]e)?\b\s*:?\s*/i.exec(t), max = /max/i.test(first[1]); t = t.slice(first[0].length);
    t = t.replace(/(^|[;\n,&])(\s*[A-Za-z]\w*\s*),(?=\s*[A-Za-z]\w*\s*(,|>|=\s*0\s*(or|\/|,|-)|int|bin|are\b|is\b))/gi, '$1$2&').replace(/(&\s*[A-Za-z]\w*\s*),(?=\s*[A-Za-z]\w*\s*(,|>|int|bin|are\b))/gi, '$1&'); const L = t.split(/[;\n,]/).map(s => s.trim().replace(/^\(?\d+\)\s*(?=[A-Za-z0-9-])/, '')).filter(Boolean); if (!L.length) throw Error('اكتب دالة الهدف بعد Max أو Min');
    const obj = L.shift().replace(/^[A-Za-z]{1,3}\s*=/, ''); let on; try { on = E.parse(obj); } catch (e) { throw say(e, obj); }
    const X = ids(on), rows = [], ints = new Set, bins = new Set; let allI = false, allB = false; const nm = s => (s.match(/[A-Za-z][A-Za-z_]*\d*/g) || []).filter(x => !/^(integers?|int|binary|bin|are|is|or|all|and|non|negative|nonnegative|for)$/i.test(x));
    for (const l of L) {
      const I = /\bint(eger)?s?\b|صحيح/i.test(l), B = /\bbin(ary)?\b|=\s*0\s*(or|,|-|\/)\s*1\b/i.test(l);
      if (I || B) { const v = nm(l.replace(/(\d)\s*(or)\s*(\d)/i, '')); if (v.length) v.forEach(x => (B ? bins : ints).add(x)); else B ? allB = true : allI = true; continue; }
      const m = /^(.*?)(<=|>=|<|>|=)(.*)$/.exec(l); if (!m) continue;
      if (/^\s*[A-Za-z][A-Za-z0-9_]*(\s*&\s*[A-Za-z][A-Za-z0-9_]*)*\s*$/.test(m[1]) && /^>/.test(m[2]) && +m[3] === 0) continue;
      let a, b; try { a = E.parse(m[1]); b = E.parse(m[3]); } catch (e) { throw say(e, l); } rows.push({ a, b, op: m[2][0] === '=' ? '=' : m[2][0] + '=', src: l });
    }
    for (const q of rows) for (const n of [q.a, q.b]) for (const i of ids(n)) if (!X.includes(i)) X.push(i); if (!X.length) throw Error('ما لقينا متغيرات في دالة الهدف'); if (!rows.length && !allB) throw Error('اكتب قيد واحد على الأقل، كل قيد في سطر'); if (X.length > 12 || rows.length > 14) throw Error('الحد 12 متغير و14 قيد');
    for (const x of [...ints, ...bins]) if (!X.includes(x)) throw Error(`المتغير ${x} ما له وجود في النموذج`);
    const lin = (n, w) => { const z = Object.fromEntries(X.map(x => [x, 0])); let c, a; try { c = evalAt(n, z); a = X.map(x => evalAt(n, { ...z, [x]: 1 }) - c); const p = Object.fromEntries(X.map((x, i) => [x, 1.3 + i * .7])); if (Math.abs(evalAt(n, p) - c - X.reduce((s, x, i) => s + a[i] * p[x], 0)) > 1e-7 * Math.max(1, Math.abs(c))) throw 0; } catch { throw Error(`«${w}» مو خطية. النموذج لازم يكون خطي`); } return { c, a }; };
    const o = lin(on, obj), R = rows.map(q => { const l = lin(q.a, q.src), r = lin(q.b, q.src); return { a: l.a.map((v, i) => F.of(v - r.a[i])), op: q.op, b: F.of(r.c - l.c) }; });
    return { max, X, c: o.a.map(F.of), c0: F.of(o.c), rows: R, isInt: X.map(x => allI || allB || ints.has(x) || bins.has(x)), isBin: X.map(x => allB || bins.has(x)) };
  }

  /* ---------- Simplex مع Big M بكسور دقيقة ---------- */
  function simplex(m, rows, keep) {
    const n = m.X.length, cols = [...m.X], cost = m.c.map(a => [a, Z0]), R = rows.map(q => sgn(q.b) < 0 ? { a: q.a.map(v => fr(-v.n, v.d)), op: { '<=': '>=', '>=': '<=', '=': '=' }[q.op], b: fr(-q.b.n, q.b.d) } : q), T = R.map(q => [...q.a]), b = R.map(q => q.b), B = Array(R.length), art = new Set;
    const push = (name, c, i, v) => { cols.push(name); cost.push(c); T.forEach((r, k) => r.push(k === i ? v : Z0)); return cols.length - 1; };
    R.forEach((q, i) => { if (q.op !== '=') { const j = push('S' + (i + 1), [Z0, Z0], i, fr(q.op === '<=' ? 1n : -1n)); if (q.op === '<=') B[i] = j; } }); R.forEach((q, i) => { if (q.op !== '<=') { const j = push('A' + (i + 1), [Z0, fr(m.max ? -1n : 1n)], i, I1); art.add(j); B[i] = j; } });
    const snaps = [], c2 = (x, y) => F.cmp(x[1], y[1]) || F.cmp(x[0], y[0]), sg = x => sgn(x[1]) || sgn(x[0]);
    const zrow = () => cols.map((_, j) => T.reduce((s, r, i) => [F.add(s[0], F.mul(cost[B[i]][0], r[j])), F.add(s[1], F.mul(cost[B[i]][1], r[j]))], [Z0, Z0])), zb = () => T.reduce((s, _, i) => [F.add(s[0], F.mul(cost[B[i]][0], b[i])), F.add(s[1], F.mul(cost[B[i]][1], b[i]))], [Z0, Z0]);
    const st = { cols, cost, T, b, B, art, zrow, zb, max: m.max };
    const snap = x => { if (keep) { const z = zrow(); snaps.push({ cols: [...cols], cost: [...cost], T: T.map(r => [...r]), b: [...b], B: [...B], z, cz: z.map((v, j) => [F.sub(cost[j][0], v[0]), F.sub(cost[j][1], v[1])]), zb: zb(), ...x }); } };
    st.pivot = (r, j) => { const p = T[r][j]; T[r] = T[r].map(v => F.div(v, p)); b[r] = F.div(b[r], p); T.forEach((q, i) => { if (i === r || !q[j].n) return; const k = q[j]; T[i] = q.map((v, c) => F.sub(v, F.mul(k, T[r][c]))); b[i] = F.sub(b[i], F.mul(k, b[r])); }); B[r] = j; }; st.snap = snap; st.snaps = snaps;
    for (let it = 0; it < 200; it++) {
      const z = zrow(), cz = z.map((v, j) => [F.sub(cost[j][0], v[0]), F.sub(cost[j][1], v[1])]); let e = -1; for (let j = 0; j < cols.length; j++) { if (B.includes(j)) continue; const s = sg(cz[j]) * (m.max ? 1 : -1); if (s > 0 && (e < 0 || (it < 60 && c2(cz[j], cz[e]) * (m.max ? 1 : -1) > 0))) e = j; }
      if (e < 0) { const bad = B.some((j, i) => art.has(j) && sgn(b[i]) > 0); snap({ done: 1 }); return { st, snaps, status: bad ? 'infeasible' : 'optimal', x: m.X.map((_, j) => { const i = B.indexOf(j); return i < 0 ? Z0 : b[i]; }), z: F.add(zb()[0], m.c0), alt: cz.some((v, j) => !B.includes(j) && !art.has(j) && sg(v) === 0) }; }
      let r = -1, rt = null; const ra = T.map((q, i) => sgn(q[e]) > 0 ? F.div(b[i], q[e]) : null); ra.forEach((v, i) => { if (v && (r < 0 || F.cmp(v, rt) < 0 || (F.cmp(v, rt) === 0 && (it < 60 ? art.has(B[i]) && !art.has(B[r]) : B[i] < B[r])))) { r = i; rt = v; } });
      snap({ e, r, ra }); if (r < 0) return { st, snaps, status: 'unbounded' }; st.pivot(r, e);
    }
    throw Error('النموذج كبير على الحل اليدوي');
  }
  /* عرض جدول السمبلكس */
  const cm = v => { const a = v[0], M = v[1]; if (!M.n) return F.s(a); const ms = M.d === 1n && (M.n === 1n || M.n === -1n) ? (M.n < 0n ? '-' : '') + 'M' : F.s(M) + 'M'; return a.n ? ms + (a.n < 0n ? ' - ' + F.s(fr(-a.n, a.d)) : ' + ' + F.s(a)) : ms; };
  function tableau(id, title, s) { const h = ['CB', 'Basic', ...s.cols, 'b', 'Ratio'], pad = r => [...r, '', '']; return { id, title, cols: h, rows: [['', 'Cj', ...pad(s.cost.map(cm))], ...s.T.map((r, i) => [cm(s.cost[s.B[i]]), s.cols[s.B[i]], ...r.map(F.s), F.s(s.b[i]), '']), ['', 'Zj', ...s.z.map(cm), cm(s.zb), ''], ['', 'Cj - Zj', ...s.cz.map(cm), '', '']].map(r => r.map(c => String(c).replace(/^-?\d+(\.\d+)?$/, x => x + '\u2060'))) }; }
  const C = i => E.colL(i);
  function simplexSteps(m, res, o, tag = 'S', from = 0) {
    const cap = 9; res.snaps.slice(from).forEach((s, i, all) => {
      if (i >= cap && i < all.length - 1) return; const id = tag + (i + 1), k = s.T.length, w = s.cols.length + 3; o.tables.push(tableau(id, s.dual ? `Dual Simplex ${i + 1}` : `جدول ${i + 1}`, s)); const fl = [], prev = all[i - 1], how = !prev ? '' : `دخل ${s.cols[prev.e]} بدل ${prev.cols[prev.B[prev.r]]}. صف الـ Pivot ÷ ${F.s(prev.T[prev.r][prev.e])}، وباقي الصفوف: القديم - (رقمه في عمود ${s.cols[prev.e]} × صف الـ Pivot الجديد). `;
      if (s.e != null) { s.T.forEach((r, j) => { const v = s.ra?.[j]; if (!s.dual) fl.push({ cell: C(w) + (j + 2), text: v ? F.s(v) + (j === s.r ? ' ◄' : '') : '–', how: v ? `${F.s(s.b[j])} ÷ ${F.s(r[s.e])}.` : 'الرقم مو موجب، فما ننظر له.' }); }); if (s.dual) fl.push({ cell: C(w) + (s.r + 2), text: '◄', how: `أكثر b سالبة في صف ${s.cols[s.B[s.r]]}، فهو اللي يخرج. النسب |(Cj - Zj) ÷ رقم الصف| للأرقام السالبة: ${s.dr}.` }); }
      else fl.push({ cell: C(w) + (k + 3), text: '✓', how: s.note || (m.max ? 'كل Cj - Zj صفر أو سالب، فوصلنا للأمثل.' : 'كل Cj - Zj صفر أو موجب، فوصلنا للأمثل.') });
      const why = how + (s.e == null ? 'هذا الجدول الأخير.' : s.dual ? `يخرج ${s.cols[s.B[s.r]]} ويدخل ${s.cols[s.e]} (أصغر نسبة).` : s.r < 0 ? `يدخل ${s.cols[s.e]}، بس ما فيه نسبة موجبة، فالحل Unbounded.` : `يدخل ${s.cols[s.e]} لأن Cj - Zj عنده ${cm(s.cz[s.e])} (${m.max ? 'الأكبر' : 'الأكثر سالبية'}). يخرج ${s.cols[s.B[s.r]]} لأن عنده أصغر Ratio.`);
      o.steps.push({ kind: 'table', table: id, title: s.dual ? `Dual Simplex: يدخل ${s.e != null ? s.cols[s.e] : '–'}` : s.e == null ? 'الجدول الأمثل' : `جدول ${i + 1}: يدخل ${s.cols[s.e]}${s.r >= 0 ? ` ويخرج ${s.cols[s.B[s.r]]}` : ''}`, why, fills: fl });
    });
  }
  /* ---------- Branch and Bound ---------- */
  function bnb(m, base) {
    const nodes = [], better = (a, b) => (m.max ? 1 : -1) * F.cmp(a, b) > 0; let inc = null, cut = false;
    const mk = (par, ext, lab) => { const r = simplex(m, [...base, ...ext]), nd = { id: nodes.length + 1, par, ext, lab, ...r, fx: null }; nodes.push(nd); if (r.status === 'unbounded') throw Error('النموذج Unbounded: الهدف يكبر بدون حد. ناقصك قيد'); if (r.status === 'optimal') { const w = m.X.map((_, i) => i).filter(i => m.isInt[i] && !F.int(r.x[i])); if (!w.length) { nd.whole = true; if (!inc || better(r.z, inc.z)) { inc = nd; nd.newInc = true; } } else nd.fx = w.reduce((a, i) => F.cmp(frac(r.x[i]), frac(r.x[a])) > 0 ? i : a); } return nd; };
    mk(null, [], '–'); let open = [nodes[0]].filter(q => q.fx != null);
    while (open.length) { open.sort((a, b) => (m.max ? 1 : -1) * F.cmp(b.z, a.z) || a.id - b.id); const q = open.shift(); if (inc && !better(q.z, inc.z)) { q.pruned = inc.id; continue; } if (nodes.length > 60) { cut = true; break; } q.split = true; const v = q.x[q.fx], fl = F.floor(v), u = m.X.map((_, i) => i === q.fx ? I1 : Z0); for (const [op, b] of [['<=', fl], ['>=', fl + 1n]]) { const c = mk(q, [...q.ext, { a: u, op, b: fr(b) }], `${m.X[q.fx]} ${op === '<=' ? '≤' : '≥'} ${b}`); if (c.fx != null) open.push(c); } }
    if (cut) throw Error('الشجرة طلعت أكبر من 60 عقدة، وهذا كبير على الحل اليدوي'); return { nodes, inc };
  }
  /* ---------- Gomory ---------- */
  function gomory(m, base) {
    if (!m.isInt.every(Boolean)) throw Error('الـ Cutting Plane هنا للنماذج اللي كل متغيراتها integer. اختر Branch and Bound'); if ([...base.flatMap(q => [...q.a, q.b])].some(a => !F.int(a))) throw Error('معاملات القيود فيها كسور. اضرب القيد في رقم يشيل الكسر، أو اختر Branch and Bound');
    const r = simplex(m, base, true); if (r.status !== 'optimal') return { r, cuts: [] }; const s = r.st, cuts = []; if (s.B.some(j => s.art.has(j))) throw Error('هذا النموذج أنسب له Branch and Bound');
    const live = s.cols.map((_, j) => j).filter(j => !s.art.has(j)), mp = new Map(live.map((j, i) => [j, i])); s.T.forEach((q, i) => s.T[i] = live.map(j => q[j])); const cs = live.map(j => s.cols[j]), co = live.map(j => s.cost[j]); s.cols.splice(0, s.cols.length, ...cs); s.cost.splice(0, s.cost.length, ...co); s.B.forEach((j, i) => s.B[i] = mp.get(j)); s.art.clear();
    for (let c = 1; ; c++) {
      const bad = s.b.map((v, i) => [frac(v), i]).filter(q => q[0].n); if (!bad.length) break; if (c > 12) throw Error('احتجنا أكثر من 12 قطع. اختر Branch and Bound، أسرع لهذا النموذج'); const [f0, i] = bad.reduce((a, q) => F.cmp(q[0], a[0]) > 0 ? q : a), row = s.T[i], f = row.map(frac), rec = { c, name: s.cols[s.B[i]], b: s.b[i], row: [...row], f, f0, cols: [...s.cols], from: s.snaps.length };
      s.cols.push('Sg' + c); s.cost.push([Z0, Z0]); s.T.forEach(q => q.push(Z0)); s.T.push([...f.map(v => fr(-v.n, v.d)), I1]); s.b.push(fr(-f0.n, f0.d)); s.B.push(s.cols.length - 1);
      for (let k = 0; k < 40; k++) { let rr = -1; s.b.forEach((v, j) => { if (sgn(v) < 0 && (rr < 0 || F.cmp(v, s.b[rr]) < 0)) rr = j; }); if (rr < 0) break; const z = s.zrow(), rt = s.T[rr].map((v, j) => sgn(v) < 0 && !s.B.includes(j) ? (q => sgn(q) < 0 ? fr(-q.n, q.d) : q)(F.div(F.sub(s.cost[j][0], z[j][0]), v)) : null); let e = -1; rt.forEach((v, j) => { if (v && (e < 0 || F.cmp(v, rt[e]) < 0)) e = j; }); if (e < 0) return { r: { ...r, status: 'infeasible' }, cuts }; s.snap({ e, r: rr, dual: 1, dr: rt.map((v, j) => v ? `${s.cols[j]} = ${F.s(v)}` : '').filter(Boolean).join('، ') }); s.pivot(rr, e); }
      s.snap({ dual: 1, note: s.b.every(F.int) ? 'كل b موجبة وصحيحة، فوصلنا للحل.' : 'كل b موجبة، بس باقي كسور، فنضيف قطع جديد.' }); rec.to = s.snaps.length; cuts.push(rec);
    }
    return { r: { ...r, x: m.X.map((_, j) => { const i = s.B.indexOf(j); return i < 0 ? Z0 : s.b[i]; }), z: F.add(s.zb()[0], m.c0) }, cuts, snaps: s.snaps };
  }

  function lpLesson(text, opts) {
    const m = model(text), n = m.X.length, anyI = m.isInt.some(Boolean), base = [...m.rows, ...m.X.flatMap((_, i) => m.isBin[i] ? [{ a: m.X.map((_, j) => i === j ? I1 : Z0), op: '<=', b: I1, bin: 1 }] : [])], method = !anyI ? 'simplex' : opts.method === 'cut' ? 'cut' : 'bb';
    const o = { steps: [], tables: [] }, term = (a, x, first) => !a.n ? '' : `${a.n < 0n ? '-' : first ? '' : '+'}${(q => F.int(q) ? (q.n === 1n ? '' : E.ntex(Number(q.n))) : E.exact(F.num(q)) ? E.ntex(F.num(q)) : `\\tfrac{${q.n}}{${q.d}}`)(fr(a.n < 0n ? -a.n : a.n, a.d))}${symOf(x)}`, expr = a => { let s = ''; a.forEach((v, i) => s += term(v, m.X[i], !s)); return s || '0'; }, fv = a => F.int(a) ? E.ntex(Number(a.n)) : E.exact(F.num(a)) ? E.ntex(F.num(a)) : `\\tfrac{${a.n}}{${a.d}}`;
    const dom = [!anyI && `${m.X.map(symOf).join(',')} \\ge 0`, anyI && m.X.some((_, i) => !m.isInt[i]) && `${m.X.filter((_, i) => !m.isInt[i]).map(symOf).join(',')} \\ge 0`, m.X.some((_, i) => m.isInt[i] && !m.isBin[i]) && `${m.X.filter((_, i) => m.isInt[i] && !m.isBin[i]).map(symOf).join(',')} \\ge 0\\ \\text{integer}`, m.X.some((_, i) => m.isBin[i]) && `${m.X.filter((_, i) => m.isBin[i]).map(symOf).join(',')} \\in \\{0,1\\}`].filter(Boolean);
    const LX = `\\begin{aligned}\\text{${m.max ? 'Max' : 'Min'}}\\ Z &= ${expr(m.c)}${m.c0.n ? (m.c0.n < 0n ? '' : '+') + fv(m.c0) : ''}\\\\ ${m.rows.map(q => `${expr(q.a)} &${{ '<=': '\\le', '>=': '\\ge', '=': '=' }[q.op]} ${fv(q.b)}`).join('\\\\ ')}\\\\ ${dom.map(d => '&' + d).join('\\\\ ')}\\end{aligned}`;
    o.steps.push({ kind: 'formula', title: 'النموذج', why: 'نرتبه أول: الهدف، ثم القيود، ثم شروط المتغيرات.', latex: LX });
    const lp = simplex(m, base, true), rel = lp; let x, z, extra = '';
    if (lp.status === 'unbounded') { simplexSteps(m, lp, o); return fin(null, 'النموذج **Unbounded**: الهدف يتحسن بدون حد. غالباً ناقصك قيد.'); }
    if (lp.status === 'infeasible') { simplexSteps(m, lp, o); return fin(null, 'النموذج **Infeasible**: ما فيه حل يحقق كل القيود. بقى متغير صناعي (A) موجب في آخر جدول.'); }
    if (method === 'simplex') { std(); simplexSteps(m, lp, o); x = lp.x; z = lp.z; if (lp.alt) extra = ' فيه متغير خارج الحل و Cj - Zj عنده صفر، فممكن يوجد حل ثاني بنفس Z.'; chart(x); }
    else if (method === 'cut') {
      std(); const g = gomory(m, base); if (g.r.status !== 'optimal') return fin(null, 'النموذج **Infeasible**: ما فيه حل بأعداد صحيحة.'); const lpN = g.cuts.length ? g.cuts[0].from : g.snaps?.length || lp.snaps.length; simplexSteps(m, { snaps: (g.snaps || lp.snaps).slice(0, lpN) }, o);
      if (!g.cuts.length) o.steps.push({ kind: 'note', title: 'ما نحتاج قطع', why: '', text: 'حل الـ LP طلع أعداد صحيحة من أول مرة، فهو نفسه حل الـ Integer.' });
      g.cuts.forEach(c => { const T = (v, x, k) => !v.n ? '' : `${v.n < 0n ? '-' : k ? '+' : ''}${F.int(v) && (v.n === 1n || v.n === -1n) ? '' : `\\tfrac{${v.n < 0n ? -v.n : v.n}}{${v.d}}`.replace(/\\tfrac\{(\d+)\}\{1\}/, '$1')}${symOf(x)}`, jn = a => { let s = ''; a.forEach((v, i) => { const q = T(v, c.cols[i], !!s); s += q; }); return s; };
        o.steps.push({ kind: 'derive', title: `Cut ${c.c}: من صف ${c.name}`, why: `${c.name} عنده أكبر جزء كسري في b (${F.s(c.f0)}). كل رقم نفصله إلى عدد صحيح + كسر بين 0 و1.`, lines: [{ latex: `${jn(c.row)} = ${fv(c.b)}`, why: `صف ${c.name} من آخر جدول.` }, { latex: `${jn(c.f)} \\ge ${fv(c.f0)}`, why: 'ناخذ الأجزاء الكسرية فقط. السالب مثل -1/7 جزؤه 6/7.' }, { latex: `${jn(c.f.map(v => fr(-v.n, v.d)))} + ${symOf('Sg' + c.c)} = ${fv(fr(-c.f0.n, c.f0.d))}`, why: 'نضرب في -1 ونضيف متغير، ثم نضيف الصف للجدول.' }] });
        simplexSteps(m, { snaps: g.snaps.slice(c.from, c.to) }, o, 'G' + c.c + '_'); }); x = g.r.x; z = g.r.z;
    } else {
      const { nodes, inc } = bnb(m, base); const val = q => q.status !== 'optimal' ? m.X.map(() => '–') : q.x.map(F.s), shown = nodes.slice(0, 40);
      o.steps.push({ kind: 'note', title: 'القواعد', why: '', text: `نحل كل عقدة كـ LP بدون شرط integer. نتفرع على المتغير صاحب **أكبر جزء كسري**، ونبدأ من العقدة صاحبة **${m.max ? 'أعلى' : 'أقل'} Z**. نوقف العقدة إذا كانت Infeasible، أو طلعت أعداد صحيحة، أو Z عندها ما هي أحسن من أفضل حل صحيح.` });
      const say2 = q => q.status !== 'optimal' ? 'Infeasible' : q.whole ? (q === inc ? 'Integer، الأمثل' : 'Integer') : q.split ? `نتفرع على ${m.X[q.fx]}` : `نوقف: Z مو أحسن من Node ${q.pruned || inc.id}`;
      o.tables.push({ id: 'BB', title: 'Branch and Bound', cols: ['Node', 'القيد المضاف', ...m.X, 'Z', 'القرار'], rows: shown.map(q => [q.id + '\u2060', q.par ? `Node\u00a0${q.par.id} + ${q.lab.replace(/ /g, '\u00a0')}` : 'LP', ...val(q), q.status === 'optimal' ? F.s(q.z) : '–', ''].map(c => String(c).replace(/^-?\d+$/, v => v + '\u2060'))) });
      o.steps.push({ kind: 'table', table: 'BB', title: 'نحل العقد وحدة وحدة', why: 'كل صف LP كامل انحل بالسمبلكس. نقرأ الحل ونقرر: نتفرع أو نوقف.', fills: shown.map((q, i) => ({ cell: C(n + 3) + (i + 1), text: say2(q), how: q.status !== 'optimal' ? `أضفنا ${q.lab} على Node ${q.par.id}، وما بقى حل يحقق القيود.` : `${q.par ? `أضفنا ${q.lab} على Node ${q.par.id}. ` : 'الحل بدون شرط integer. '}${q.fx != null ? `${m.X[q.fx]} = ${F.s(q.x[q.fx])} مو عدد صحيح${m.X.filter((_, k) => m.isInt[k] && !F.int(q.x[k])).length > 1 ? '، وجزؤه الكسري الأكبر' : ''}.` : 'كل المطلوب أعداد صحيحة.'}` })) });
      if (nodes.length <= 21) o.steps.push({ kind: 'graph', title: 'شجرة الحل', why: 'نفس الجدول مرسوم. الطريق الملون يوصل للحل الأمثل.', nodes: nodes.map(q => ({ id: 'N' + q.id, label: `Node ${q.id}`, sub: q.status !== 'optimal' ? 'Infeasible' : `Z = ${E.fmt(F.num(q.z), F.int(q.z) ? 0 : 2)}`, how: '' })), edges: nodes.filter(q => q.par).map(q => ({ from: 'N' + q.par.id, to: 'N' + q.id, label: q.lab })), paths: inc ? [{ ids: (p => { let q = inc; while (q) { p.unshift('N' + q.id); q = q.par; } return p; })([]), how: `الأمثل في Node ${inc.id}.` }] : [] });
      if (!inc) return fin(null, 'النموذج **Infeasible**: ما فيه حل بأعداد صحيحة.'); x = inc.x; z = inc.z; chart(x);
    }
    return fin(x, `الحل الأمثل: ${m.X.map((v, i) => `**${v} = ${F.s(x[i])}**`).join('، ')}، و Z = [[Zopt]].${extra}`);

    function std() { let k = 0; const need = base.some(q => q.op !== '<=' || sgn(q.b) < 0); o.steps.push({ kind: 'note', title: 'نجهز للسمبلكس', why: '', text: `كل قيد ≤ نضيف له **S**.${need ? ` كل قيد ≥ نطرح S ونضيف **A**، وكل قيد = نضيف A. معامل A في الهدف ${m.max ? '-M' : '+M'}، وM رقم كبير جداً يطرد A من الحل.` : ''}` }); }
    function chart(x) {
      if (n !== 2 || m.rows.length > 7) return; const nv = q => [F.num(q.a[0]), F.num(q.a[1]), F.num(q.b)], pt = x.map(F.num), I = m.rows.map(nv).flatMap(([a, b, c]) => [a && c / a > 0 ? [c / a, 0] : null, b && c / b > 0 ? [0, c / b] : null]).filter(Boolean), lim = k => { const v = I.map(p => p[k]).filter(v => v > 0).sort((p, q) => p - q), t = pt[k] || 1; return Math.max(t * 1.3, v.find(w => w >= t * 1.15) || v.at(-1) || 1) * 1.1; }, XM = lim(0), YM = lim(1);
      const ser = m.rows.map((q, i) => { const [a, b, c] = nv(q), P = []; const ad = (p, r) => { if (p >= -1e-9 && p <= XM + 1e-9 && r >= -1e-9 && r <= YM + 1e-9 && !P.some(w => Math.hypot(w[0] - p, w[1] - r) < 1e-9)) P.push([num(Math.max(0, p)), num(Math.max(0, r))]); }; if (b) { ad(0, c / b); ad(XM, (c - a * XM) / b); } if (a) { ad(c / a, 0); ad((c - b * YM) / a, YM); } return P.length > 1 ? { name: `القيد ${i + 1}`, type: 'line', points: P.slice(0, 2).sort((p, q) => p[0] - q[0]), how: `نرسم القيد ${i + 1} كخط: نحط متغير صفر ونحسب الثاني.` } : null; }).filter(Boolean); if (!ser.length) return;
      o.steps.push({ kind: 'chart', title: 'نشوفه على الرسم', why: 'مع متغيرين نقدر نرسم القيود ونشوف وين وقع الحل.', x: { label: m.X[0] }, y: { label: m.X[1] }, series: ser, marks: [{ type: 'point', x: String(pt[0]), y: String(pt[1]), label: 'الأمثل', how: `الحل الأمثل عند (${F.s(x[0])}, ${F.s(x[1])}).` }] });
    }
    function fin(x, concl) {
      const read = [{ id: 'T1', title: 'معاملات النموذج', cols: ['', ...m.X, 'النوع', 'RHS'], rows: [['Z', ...m.c.map(F.num), m.max ? 'Max' : 'Min', ''], ...m.rows.map((q, i) => [`القيد ${i + 1}`, ...q.a.map(F.num), { '<=': '≤', '>=': '≥', '=': '=' }[q.op], F.num(q.b)])] }], ans = [];
      if (x) {
        o.tables.push({ id: 'Sol', title: 'الحل', cols: ['Variable', 'Value'], rows: m.X.map((v, i) => [v, F.num(x[i])]) }, { id: 'Ck', title: 'فحص القيود', cols: ['القيد', 'الطرف الأول', 'النوع', 'RHS', 'تحقق؟'], rows: m.rows.map((q, i) => [`القيد ${i + 1}`, '', { '<=': '≤', '>=': '≥', '=': '=' }[q.op], F.num(q.b), '']) }); const S = `Sol.B1:B${n}`, a = C(1), b = C(n), sp = r => n === 1 ? `T1.B${r}*Sol.B1` : `sumprod(T1.${a}${r}:${b}${r},${S})`;
        if (m.rows.length) o.steps.push({ kind: 'table', table: 'Ck', title: 'نتأكد من القيود', why: 'نعوّض الحل في كل قيد من السؤال.', fills: [...m.rows.map((_, i) => ({ cell: `B${i + 1}`, expr: sp(i + 2), ...(i ? {} : { how: 'معاملات القيد × قيم المتغيرات.' }) })), ...m.rows.map((q, i) => ({ cell: `E${i + 1}`, expr: `round(Ck.B${i + 1},5) ${q.op === '=' ? '==' : q.op} round(Ck.D${i + 1},5)`, yes: 'نعم', no: 'لا' }))] });
        o.steps.push({ kind: 'calc', id: 'Zopt', sym: 'Z^*', title: 'نحسب Z', why: 'نعوّض الحل في دالة الهدف.', expr: sp(1) + (m.c0.n ? `+(${F.num(m.c0)})` : ''), formula: expr(m.c) }); ans.push({ id: 'Zopt', label: 'قيمة الهدف Z', book: null });
      }
      return wrap({ title: anyI ? 'Integer Programming' : 'Linear Programming', topic: method === 'bb' ? 'Branch and bound' : method === 'cut' ? 'Gomory cutting plane' : 'Simplex method', q: String(text).trim(), givens: [], tables: read, req: ['الحل الأمثل وقيمة Z'] }, { steps: o.steps, consts: [], tables: o.tables, answers: ans, vary: [], conclusion: concl, sanity: x && anyI ? `حل الـ LP بدون شرط integer يعطي Z = ${F.s(rel.z)}. حل الأعداد الصحيحة ما يصير أحسن منه أبداً.` : '' }, { text, vals: {}, opts });
    }
  }
  return { isModel, names, looks, build, model, clean, symOf, _: { F, bnb, gomory, simplex } };
})();
const calcOk = t => { if (!t || typeof t !== 'string') return false; try { if (Solve.isModel(t)) { Solve.model(t); return true; } const n = Solve.names(t); return n.length > 0 && !Compile.compile(Solve.build(t)).errs.length; } catch { return false; } };
if (typeof module !== 'undefined') module.exports = Solve;
