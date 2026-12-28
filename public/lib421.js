/* ISE 421 Operations Research II: حلّالات Dynamic Programming بطريقة سلايدات المادة (Topic 06) */
{ const { law, h: { r, g, c, f, t, L } } = Lib, M = ['421'], CAT = 'Dynamic Programming';
const int = v => Number.isInteger(v), mk = (id, title, cols, rows) => ({ id, title, cols, rows }), blank = (lab, n) => [lab, ...Array(n).fill('')];

/* ---------- Shortest route ---------- */
law('sroute', M, CAT, 'أقصر مسار (Shortest Route)', 'Shortest route problem by dynamic programming (network with distances, costs or times on arcs)', 'عندك شبكة مدن أو عقد، وعلى كل خط مسافة أو تكلفة، وتبي أقصر طريق من البداية للنهاية. اكتب كل خط في صف: من، إلى، المسافة.', r`f_n^*(s)=\min_{x_n}\{d_{s,x_n}+f_{n-1}^*(x_n)\}`, [], X => {
  const E = X.T.rows.map((w, i) => ({ a: String(w[0]).trim(), b: String(w[1]).trim(), d: w[2], i: i + 1 }));
  if (E.some(e => !e.a || !e.b)) throw Error('كل صف يحتاج اسم العقدة اللي قبل واللي بعد');
  if (new Set(E.map(e => e.a + '|' + e.b)).size !== E.length) throw Error('فيه خط مكرر في الجدول');
  const N = [...new Set(E.flatMap(e => [e.a, e.b]))], src = N.filter(n => !E.some(e => e.b === n)), dst = N.filter(n => !E.some(e => e.a === n));
  if (src.length !== 1 || dst.length !== 1) throw Error(`لازم بداية وحدة ونهاية وحدة. لقينا بداية: ${src.join('، ') || 'لا يوجد'}، ونهاية: ${dst.join('، ') || 'لا يوجد'}. راجع اتجاه الخطوط`);
  const bw = X.o.way === 'back', lv = {}, dep = (n, seen) => { if (seen.includes(n)) throw Error('الشبكة فيها حلقة مغلقة، راجع اتجاه الخطوط'); return lv[n] ??= Math.max(-1, ...E.filter(e => e.b === n).map(e => dep(e.a, [...seen, n]))) + 1; };
  N.forEach(n => dep(n, []));
  /* في الـ backward نرقّم من النهاية، وإلا نرقّم من البداية */
  const S = lv[dst[0]], lay = Array.from({ length: S + 1 }, (_, k) => N.filter(n => lv[n] === k)), start = bw ? dst[0] : src[0], order = bw ? [...lay.keys()].slice(0, -1).reverse() : [...lay.keys()].slice(1);
  const F = { [start]: { v: 0, ref: '0' } }, best = {}, tables = [], steps = [f('العلاقة المتكررة (Recursive relationship)', bw ? 'في الـ Backward نبدأ من النهاية ونرجع. لكل مدينة نسأل: وش أقصر مسافة باقية للنهاية؟' : 'في الـ Forward نبدأ من البداية ونتقدم. لكل مدينة نسأل: وش أقصر مسافة وصلتنا لها؟', r`f_n^*(s)=\min_{x_n}\{d_{s,x_n}+f_{n-1}^*(x_n)\}`, [['s', 'المدينة اللي نحسب لها (state)'], ['x_n', bw ? 'المدينة الجاية (decision)' : 'المدينة اللي جينا منها (decision)'], [r`d_{s,x_n}`, 'مسافة الخط بينهم'], [r`f_{n-1}^*`, 'أفضل مسافة من المرحلة اللي قبل']])];
  order.forEach(k => {
    const st = bw ? k + 1 : k, id = 'S' + st, rows = lay[k], adj = n => E.filter(e => (bw ? e.a : e.b) === n), oth = e => bw ? e.b : e.a, cols = N.filter(n => rows.some(q => adj(q).some(e => oth(e) === n))).sort((a, b) => lv[a] - lv[b] || N.indexOf(a) - N.indexOf(b)), D = L(cols.length + 1), Z = L(cols.length + 2), f1 = [], f2 = [], f3 = [];
    tables.push(mk(id, `Stage ${st}`, ['s', ...cols, 'Best Decision', 'Best Distance'], rows.map(n => blank(n, cols.length + 2))));
    rows.forEach((n, i) => { const cs = []; cols.forEach((m, j) => { const e = adj(n).find(q => oth(q) === m), at = L(j + 1) + (i + 1); if (!e) f1.push({ cell: at, text: '–' }); else { f1.push({ cell: at, expr: `${F[m].ref}+T1.C${e.i}` }); cs.push({ m, at, v: F[m].v + e.d }); } });
      const b = Math.min(...cs.map(q => q.v)), w = cs.filter(q => Math.abs(q.v - b) < 1e-9); F[n] = { v: b, ref: `${id}.${Z}${i + 1}` }; best[n] = w.map(q => q.m);
      f2.push({ cell: Z + (i + 1), expr: `min(${cs.map(q => `${id}.${q.at}`).join(',')})` }); f3.push({ cell: D + (i + 1), cases: [[`${id}.${w[0].at} == ${id}.${Z}${i + 1}`, best[n].join(', ')], ['else', '']] }); });
    f1.sort((a, b) => !!a.text - !!b.text); f1[0].how = 'أفضل مسافة من المرحلة اللي قبل زائد مسافة الخط.'; f2[0].how = 'ناخذ أصغر رقم في الصف.'; f3[0].how = 'المدينة اللي أعطتنا هذا الأصغر.';
    steps.push(t(id, `Stage ${st}: ${rows.join('، ')}`, st === (bw ? S : 1) ? `هذي أول مرحلة نحسبها، والمسافة قبلها صفر. الشرطة تعني ما فيه خط مباشر.` : `ما نرجع نحسب من الصفر، ناخذ Best Distance من المرحلة اللي قبل ونضيف عليها الخط.`, [...f1, ...f2, ...f3]));
  });
  const fin = bw ? src[0] : dst[0], walk = n => n === start ? [[n]] : best[n].flatMap(m => walk(m).map(p => [n, ...p])), P = walk(fin).slice(0, 4).map(p => bw ? p : p.reverse());
  steps.push(c('Z', 'f^*', 'أقصر مسافة كاملة', `رقم Best Distance عند ${fin} هو أقصر مسافة من ${src[0]} إلى ${dst[0]}.`, F[fin].ref, { mean: 'هذي أقصر مسافة كاملة: [[Z]].' }));
  steps.push({ kind: 'graph', title: 'نقرأ المسار من الجداول', why: `نبدأ من ${fin}، ناخذ Best Decision، ثم نروح لجدوله ونكرر لين نوصل ${start}.`, nodes: N.map(n => ({ id: n, label: n, how: '' })), edges: E.map(e => ({ from: e.a, to: e.b, label: String(e.d) })), paths: P.map((p, i) => ({ ids: p, how: `${i ? 'وفيه مسار ثاني بنفس المسافة' : 'المسار الأمثل'}: **${p.join(' ثم ')}**` })) });
  return { tables, steps, answers: ['Z'], conclusion: `أقصر مسافة [[Z]]، والمسار (من ${src[0]}): **${P.map(p => p.join(' ثم ')).join('** أو **')}**.`, sanity: 'اجمع مسافات الخطوط على المسار من السؤال مباشرة، لازم يطلع نفس الرقم.' };
}, ['Z'], { novary: 1, opts: [{ id: 'way', label: 'الطريقة', items: [['back', 'Backward (من النهاية)'], ['fwd', 'Forward (من البداية)']] }], tables: [{ title: 'خطوط الشبكة (الصفوف الفاضية تنحذف لحالها)', free: 1, cols: ['From', 'To', 'Distance'], text: [0, 1], rows: [[1, 2, 4], [1, 3, 6], [1, 4, 6], [2, 5, 6], [2, 6, 8], [2, 7, 9], [3, 5, 5], [3, 6, 4], [3, 7, 6], [4, 5, 5], [4, 6, 5], [4, 7, 7], [5, 8, 6], [5, 9, 8], [6, 8, 4], [6, 9, 9], [7, 8, 3], [7, 9, 7], [8, 10, 9], [9, 10, 6]] }] });

/* ---------- Reliability: جدول جاهز للموثوقية والتكلفة ---------- */
law('relia', M, CAT, 'تصميم الموثوقية: جدول وحدات جاهز (Reliability)', 'Reliability design problem by DP: components in series, table gives reliability and cost for 1, 2, 3 units of each component, budget limit', 'السؤال يعطيك جدول فيه الموثوقية والتكلفة لكل عدد وحدات، وميزانية، ويبي أعلى موثوقية للنظام.', r`f_n^*(s_n)=\max_{X}\{R(X)\times f_{n-1}^*(s_n-C(X))\}`, [g('B', 'C', 'الميزانية المتاحة', 40)], X => {
  const B = X.v.B, K = X.T.rows.map((w, i) => ({ n: String(w[0]), i: i + 1, m: [1, 3, 5].flatMap((j, k) => typeof w[j] === 'number' && typeof w[j + 1] === 'number' ? [{ u: k + 1, R: w[j], C: w[j + 1], rr: `T1.${L(j)}${i + 1}`, cr: `T1.${L(j + 1)}${i + 1}` }] : []) }));
  if (K.length < 2) throw Error('نحتاج مكونين على الأقل'); if (K.some(k => !k.m.length || k.m[0].u !== 1)) throw Error('كل مكون يحتاج موثوقية وتكلفة لوحدة واحدة على الأقل');
  if (![B, ...K.flatMap(k => k.m.map(q => q.C))].every(int)) throw Error('خل التكاليف والميزانية أعداد صحيحة. إذا فيها كسور اضربها كلها في 10'); if (K.some(k => k.m.some(q => !(q.R > 0 && q.R <= 1)))) throw Error('الموثوقية لازم تكون بين 0 و1');
  const mn = k => Math.min(...k.m.map(q => q.C)), all = K.reduce((s, k) => s + mn(k), 0); if (all > B) throw Error(`الميزانية ما تكفي وحدة من كل مكون. أقل تكلفة ممكنة ${all}`);
  const ord = X.o.way === 'fwd' ? K : [...K].reverse(), tables = [], steps = [f('العلاقة المتكررة', 'المكونات على التوالي، فموثوقية النظام حاصل ضرب، وليست جمع. كل مكون نعتبره Stage، والمبلغ المتوفر هو الـ State.', r`f_n^*(s_n)=\max_{X}\{R(X)\times f_{n-1}^*(s_n-C(X))\}`, [['s_n', 'المبلغ المتوفر للمكونات اللي حسبناها إلى الآن'], ['X', 'كم وحدة نركّب من هذا المكون'], ['R(X)', 'موثوقية المكون بهذا العدد'], ['C(X)', 'تكلفته']])];
  let prev = null, done = 0; const mm = Math.max(...K.map(k => k.m.length)), stage = [];
  ord.forEach((k, x) => {
    const n = x + 1, id = 'S' + n, last = n === ord.length; done += mn(k); const lo = done, hi = B - (all - done), pts = new Set([lo]);
    for (const q of k.m) for (const p of prev ? prev.map(w => w.lo) : [0]) if (q.C + p >= lo && q.C + p <= hi) pts.add(q.C + p);
    const find = s => prev.findLast(w => w.lo <= s);
    let R = [...pts].sort((a, b) => a - b).map(s => ({ lo: s, c: k.m.map(q => { if (q.C > s) return null; if (!prev) return { v: q.R, q }; const w = s - q.C >= prev[0].lo ? find(s - q.C) : null; return w ? { v: q.R * w.v, q, w } : null; }) }));
    R = R.map(w => { const v = Math.max(...w.c.filter(Boolean).map(q => q.v)); return { ...w, v, b: w.c.findIndex(q => q && Math.abs(q.v - v) < 1e-12) }; });
    const key = w => w.c.map(q => q ? q.v.toFixed(10) : 0).join(); R = R.filter((w, i) => !i || key(w) !== key(R[i - 1])); if (last) R = [{ ...R.at(-1), lo: B }];
    R.forEach((w, i) => { w.row = i + 1; const h = last ? B : (R[i + 1]?.lo ?? hi + 1) - 1; w.lab = h > w.lo ? `${w.lo} – ${h}` : String(w.lo); });
    const V = L(k.m.length + 1), D = L(k.m.length + 2), f1 = [], f2 = [], f3 = [];
    tables.push(mk(id, `n = ${n}: ${k.n}`, [`s${n}`, ...k.m.map(q => `X = ${q.u}`), `f${n}*`, 'X*'], R.map(w => blank(w.lab, k.m.length + 2))));
    R.forEach(w => { const ok = []; w.c.forEach((q, j) => { const at = L(j + 1) + w.row; if (!q) return f1.push({ cell: at, text: '–' }); ok.push(at); f1.push({ cell: at, expr: q.w ? `${q.q.rr}*S${n - 1}.${prev.V}${q.w.row}` : q.q.rr, round: 4 }); });
      f2.push({ cell: V + w.row, expr: `max(${ok.map(a => `${id}.${a}`).join(',')})`, round: 4 }); f3.push({ cell: D + w.row, cases: [[`${id}.${L(w.b + 1)}${w.row} == ${id}.${V}${w.row}`, String(k.m[w.b].u)], ['else', '']] }); });
    f1.sort((a, b) => !!a.text - !!b.text); f1[0].how = prev ? `موثوقية ${k.n} ضرب أفضل موثوقية من المرحلة اللي قبل، بعد ما نخصم تكلفته من المبلغ.` : 'أول مرحلة، فناخذ الموثوقية من جدول السؤال.'; f2[0].how = 'ناخذ أكبر رقم في الصف.'; f3[0].how = 'عدد الوحدات اللي أعطى الأكبر.';
    steps.push(t(id, `n = ${n}: نقرر ${k.n}`, last ? `آخر مرحلة، والمبلغ كامل ${B}.` : `المدى من ${lo} (أقل تكلفة للمكونات المحسوبة) إلى ${hi} (${B} ناقص أقل تكلفة لباقي المكونات). الشرطة تعني المبلغ ما يكفي.`, [...f1, ...f2, ...f3]));
    R.V = V; stage.push({ k, R, id, D }); prev = R;
  });
  let s = B, p = []; for (const q of [...stage].reverse()) { const w = q.R.length === 1 ? q.R[0] : q.R.findLast(w => w.lo <= s), z = q.k.m[w.b]; p.push({ k: q.k, z, s }); s -= z.C; }
  const out = [...p].sort((a, b) => a.k.i - b.k.i);
  tables.push(mk('P', 'قراءة الحل', ['Component', 'المبلغ المتوفر', 'X*', 'التكلفة', 'الباقي'], p.map(q => blank(q.k.n, 4))));
  steps.push(t('P', 'نرجع للخلف ونقرأ القرارات', 'نبدأ من آخر جدول بالمبلغ كامل، ناخذ X*، نخصم تكلفته، ثم ندخل الجدول اللي قبله بالباقي.', p.flatMap((q, i) => [{ cell: `B${i + 1}`, expr: i ? `P.E${i}` : 'B', ...(i ? {} : { how: 'المبلغ المتوفر لأول قراءة هو الميزانية.' }) }, { cell: `C${i + 1}`, text: String(q.z.u) }, { cell: `D${i + 1}`, expr: q.z.cr }, { cell: `E${i + 1}`, expr: `P.B${i + 1}-P.D${i + 1}` }])));
  steps.push(c('Rs', 'R_{sys}', 'موثوقية النظام', 'نضرب موثوقية المكونات المختارة، ولازم تطابق آخر جدول.', out.map(q => q.z.rr).join('*'), { round: 4 }), c('Cs', 'C_{tot}', 'التكلفة الكاملة', 'نتأكد إننا داخل الميزانية.', out.map(q => q.z.cr).join('+')), { kind: 'decision', title: 'التحقق من الميزانية', why: 'الحل ما يصير مقبول إلا إذا التكلفة ما تعدت الميزانية.', expr: 'Cs <= B', yes: 'داخل الميزانية، والحل مقبول.', no: 'تعدينا الميزانية، فيه خطأ.' });
  return { tables, steps, answers: ['Rs', 'Cs'], conclusion: `الحل الأمثل: ${out.map(q => `**${q.k.n} = ${q.z.u}**`).join('، ')}. موثوقية النظام [[Rs]] بتكلفة [[Cs]].`, sanity: 'الموثوقية الكلية لازم تطلع أقل من أضعف مكون، لأن المكونات على التوالي.' };
}, ['Rs', 'Cs'], { novary: 1, opts: [{ id: 'way', label: 'الطريقة', items: [['back', 'Backward (من آخر مكون)'], ['fwd', 'Forward (من أول مكون)']] }], tables: [{ title: 'الموثوقية والتكلفة لكل عدد وحدات (اترك الناقص فاضي)', cols: ['Component', 'R (1 unit)', 'Cost (1 unit)', 'R (2 units)', 'Cost (2 units)', 'R (3 units)', 'Cost (3 units)'], text: [0, 3, 4, 5, 6], rows: [['Component 1', .6, 6, .75, 11, .85, 15], ['Component 2', .4, 10, .65, 14, .8, 17], ['Component 3', .7, 5, .9, 10, .95, 14], ['Component 4', .5, 8, .6, 13, .8, 16]] }] });

/* ---------- Reliability: تكلفة الوحدة وموثوقيتها فقط ---------- */
law('relid', M, CAT, 'تصميم الموثوقية: تكلفة الوحدة وموثوقيتها (Reliability)', 'Reliability design with device duplication: only unit cost and unit reliability of each component and total budget are given', 'السؤال يعطيك لكل مكون تكلفة الوحدة وموثوقيتها فقط، وميزانية، وتقدر تكرر الوحدات على التوازي.', r`R_i(m_i)=1-(1-r_i)^{m_i}\qquad u_i=\left\lfloor\dfrac{C+C_i-\sum C_j}{C_i}\right\rfloor`, [g('B', 'C', 'الميزانية الكاملة', 105)], X => {
  const B = X.v.B, K = X.T.rows.map((w, i) => ({ n: String(w[0]), c: w[1], r: w[2], i: i + 1 })), sum = K.reduce((s, k) => s + k.c, 0), n = K.length;
  if (n < 2) throw Error('نحتاج مكونين على الأقل'); if (K.some(k => !(k.r > 0 && k.r < 1))) throw Error('الموثوقية لازم تكون بين 0 و1'); if (K.some(k => !(k.c > 0))) throw Error('التكلفة لازم تكون أكبر من صفر'); if (sum > B) throw Error(`الميزانية ما تكفي وحدة من كل مكون. أقل تكلفة ممكنة ${sum}`);
  K.forEach(k => k.u = Math.floor((B + k.c - sum) / k.c + 1e-9)); const mx = Math.max(...K.map(k => k.u)); if (mx > 8) throw Error('عدد الوحدات الممكن كبير جداً على جدول يدوي. راجع الميزانية والتكاليف');
  const tables = [mk('U', 'أكبر عدد وحدات ممكن', ['Component', 'Max No (u)'], K.map(k => blank(k.n, 1))), mk('M', 'موثوقية كل مكون حسب عدد الوحدات', ['Component', ...Array.from({ length: mx }, (_, j) => `m = ${j + 1}`)], K.map(k => blank(k.n, mx)))];
  const steps = [c('Sc', r`\sum C_j`, 'تكلفة وحدة من كل مكون', 'لازم وحدة على الأقل من كل مكون، فهذا المبلغ محجوز.', `sum(T1.B1:B${n})`),
    t('U', 'كم وحدة نقدر نكرر؟', 'ناخذ الميزانية، نخصم وحدة من كل مكون، ونشوف الباقي كم وحدة يغطي. نقرّب لأسفل لأن الوحدة ما تتجزأ.', [{ range: `B1:B${n}`, expr: 'floor((B+T1.B{r}-Sc)/T1.B{r})', how: 'الباقي مقسوم على تكلفة الوحدة.' }]),
    f('موثوقية الوحدات المكررة', 'المكون يفشل فقط إذا فشلت كل وحداته مع بعض.', r`R_i(m_i)=1-(1-r_i)^{m_i}`, [['r_i', 'موثوقية الوحدة'], ['m_i', 'عدد الوحدات'], ['(1-r_i)^{m_i}', 'احتمال تفشل كلها']]),
    t('M', 'نحسب الموثوقية لكل عدد', 'كل وحدة زيادة ترفع الموثوقية، بس الفايدة تقل.', K.flatMap((k, i) => Array.from({ length: mx }, (_, j) => j < k.u ? { cell: L(j + 1) + (i + 1), expr: `1-(1-T1.C${i + 1})^${j + 1}`, round: 4 } : { cell: L(j + 1) + (i + 1), text: '–' })))];
  let keep = [{ R: 1, C: 0, m: [], ref: null }], rest = sum, fin;
  K.forEach((k, x) => {
    const id = 'S' + (x + 1), rows = []; rest -= k.c;
    keep.forEach(p => { for (let m = 1; m <= k.u; m++) rows.push({ p, m, R: p.R * (1 - (1 - k.r) ** m), C: p.C + m * k.c, ms: [...p.m, m] }); });
    const f1 = [], f2 = [], f3 = []; rows.forEach((w, i) => w.i = i + 1);
    const live = rows.filter(w => w.C + rest <= B + 1e-9), beats = (a, b) => a.C <= b.C + 1e-9 && a.R >= b.R - 1e-12 && (a.C < b.C - 1e-9 || a.R > b.R + 1e-12 || a.i < b.i);
    rows.forEach(w => { w.dom = live.includes(w) ? live.filter(a => a !== w && beats(a, w)).sort((a, b) => b.R - a.R)[0] : null; });
    const top = x === n - 1 ? live.filter(w => !w.dom).sort((a, b) => b.R - a.R)[0] : null;
    tables.push(mk(id, `Stage ${x + 1}: ${k.n}`, ['الوحدات المختارة', 'Rel', 'Cost', 'القرار'], rows.map(w => blank(`(${w.ms.join(', ')})`, 3))));
    rows.forEach(w => { f1.push({ cell: `B${w.i}`, expr: w.p.ref ? `${w.p.ref}.B${w.p.i}*M.${L(w.m)}${x + 1}` : `M.${L(w.m)}${x + 1}`, round: 4 }); f2.push({ cell: `C${w.i}`, expr: `${w.p.ref ? `${w.p.ref}.C${w.p.i}+` : ''}${w.m}*T1.B${x + 1}` });
      f3.push({ cell: `D${w.i}`, cases: [[`${id}.C${w.i}${rest ? '+' + +rest.toFixed(6) : ''} > B`, rest ? 'نحذفه: ما يبقى مبلغ لباقي المكونات' : 'نحذفه: فوق الميزانية'], ...(w.dom ? [[`${id}.C${w.dom.i} <= ${id}.C${w.i}`, `نحذفه: ${`(${w.dom.ms.join(', ')})`} أحسن وما يكلف أكثر`]] : []), ['else', w === top ? 'الأمثل' : rest ? 'نبقيه' : 'موثوقيته أقل']] }); });
    f1[0].how = x ? 'موثوقية المرحلة اللي قبل ضرب موثوقية هذا المكون.' : 'أول مرحلة، موثوقية المكون الأول.'; f2[0].how = 'التكلفة المتراكمة.'; f3[0].how = rest ? `لازم يبقى ${+rest.toFixed(6)} على الأقل للمكونات الباقية.` : 'نقارن بالميزانية.';
    steps.push(t(id, `Stage ${x + 1}: نضيف ${k.n}`, 'نطبق Dominance Rule: إذا فيه خيار موثوقيته أعلى وتكلفته أقل أو نفسها، نحذف الأضعف ونكمل بالباقي.', [...f1, ...f2, ...f3]));
    keep = live.filter(w => !w.dom).map(w => ({ ...w, m: w.ms, ref: id })); fin = top || fin;
  });
  steps.push(c('Rs', 'R_{sys}', 'أعلى موثوقية للنظام', 'من الباقي في آخر جدول، ناخذ الأعلى موثوقية.', `S${n}.B${fin.i}`, { round: 4 }), c('Cs', 'C_{tot}', 'التكلفة الكاملة', 'تكلفة نفس الصف.', `S${n}.C${fin.i}`));
  return { tables, steps, answers: ['Rs', 'Cs'], conclusion: `الحل الأمثل: ${K.map((k, i) => `**${k.n} = ${fin.ms[i]}**`).join('، ')}. موثوقية النظام [[Rs]] بتكلفة [[Cs]] من ميزانية [[B]].`, sanity: 'جرب تزيد وحدة وحدة من أي مكون، لازم تتعدى الميزانية أو تلقى تركيبة أضعف.' };
}, ['Rs', 'Cs'], { novary: 1, tables: [{ title: 'المكونات', cols: ['Component', 'Cost / unit', 'Reliability'], text: [0], rows: [['Component 1', 30, .9], ['Component 2', 15, .8], ['Component 3', 20, .5]] }] });

/* ---------- 0/1 Knapsack ---------- */
law('knap', M, CAT, 'حقيبة الظهر 0/1 (Knapsack)', '0/1 knapsack problem by DP table: items with weight and profit, knapsack capacity, each item taken once or not', 'عندك عناصر لكل واحد وزن وربح، وحقيبة لها سعة، وكل عنصر تاخذه كامل أو تتركه.', r`K[i,w]=\max\{K[i-1,w],\;K[i-1,w-w_i]+p_i\}`, [g('W', 'W', 'سعة الحقيبة', 8)], X => {
  const W = X.v.W, I = X.T.rows.map((q, i) => ({ n: String(q[0]), w: q[1], p: q[2], i: i + 1 })); if (!int(W) || I.some(q => !int(q.w) || q.w < 1)) throw Error('خل السعة والأوزان أعداد صحيحة. إذا فيها كسور اضربها كلها في 10'); if (W < 1 || W > 25) throw Error('الجدول يناسب سعة من 1 إلى 25. إذا الأوزان كلها تقبل القسمة على نفس الرقم، قسّمها أول'); if (I.length > 12) throw Error('الحد 12 عنصر');
  const A = [Array(W + 1).fill(0)]; I.forEach((q, i) => A.push(A[i].map((v, w) => w >= q.w ? Math.max(v, A[i][w - q.w] + q.p) : v))); const col = w => L(w + 1), LW = col(W);
  const tables = [mk('K', 'جدول K[i, w]', ['Item', ...Array.from({ length: W + 1 }, (_, w) => String(w))], [['–', ...Array(W + 1).fill('')], ...I.map(q => blank(q.n, W + 1))])];
  const steps = [f('العلاقة المتكررة', 'لكل عنصر خيارين: نتركه وناخذ الرقم اللي فوقه، أو ناخذه ونضيف ربحه على أفضل شي في السعة الباقية.', r`K[i,w]=\begin{cases}0 & i=0\ \text{or}\ w=0\\ K[i-1,w] & w_i>w\\ \max\{K[i-1,w],\;K[i-1,w-w_i]+p_i\} & w_i\le w\end{cases}`, [['i', 'رقم الصف (العنصر)'], ['w', 'رقم العمود (السعة)'], ['w_i', 'وزن العنصر'], ['p_i', 'ربح العنصر']]),
    t('K', 'صف الصفر', 'بدون أي عنصر الربح صفر عند كل السعات.', [{ range: `B1:${LW}1`, expr: '0' }]),
    ...I.map(q => t('K', `العنصر ${q.n}: وزنه ${q.w} وربحه ${q.p}`, q.w > W ? 'وزنه أكبر من السعة كلها، فننسخ الصف اللي فوقه.' : `قبل السعة ${q.w} ما يدخل، فننسخ من فوق. من السعة ${q.w} وبعد نقارن: نتركه، أو نرجع ${q.w} خانات في الصف اللي فوق ونضيف ربحه.`, [{ range: `B${q.i + 1}:${col(Math.min(q.w - 1, W))}${q.i + 1}`, expr: 'K.{c}{r-1}', how: 'العنصر ما يدخل، ننسخ من فوق.' }, ...(q.w <= W ? [{ range: `${col(q.w)}${q.i + 1}:${LW}${q.i + 1}`, expr: `max(K.{c}{r-1},K.{c-${q.w}}{r-1}+T1.C${q.i})`, how: 'الأكبر بين تركه وأخذه.' }] : [])]))];
  let w = W; const p = []; for (let i = I.length; i > 0; i--) { const take = A[i][w] !== A[i - 1][w]; p.push({ q: I[i - 1], i, w, take }); if (take) w -= I[i - 1].w; }
  const got = p.filter(q => q.take).map(q => q.q).reverse();
  tables.push(mk('P', 'قراءة العناصر المختارة', ['Item', 'السعة الآن', 'رقمه', 'اللي فوقه', 'القرار', 'السعة الباقية'], p.map(q => blank(q.q.n, 5))));
  steps.push(t('P', 'نرجع من آخر خانة ونعرف وش أخذنا', 'نبدأ من الزاوية الأخيرة. إذا الرقم يختلف عن اللي فوقه، العنصر مأخوذ ونخصم وزنه. إذا نفسه، العنصر متروك.', p.flatMap((q, i) => { const a = i + 1; return [{ cell: `B${a}`, expr: i ? `P.F${i}` : 'W' }, { cell: `C${a}`, expr: `K.${col(q.w)}${q.i + 1}` }, { cell: `D${a}`, expr: `K.${col(q.w)}${q.i}` }, { cell: `E${a}`, expr: `P.C${a} > P.D${a}`, yes: 'ناخذه', no: 'نتركه' }, { cell: `F${a}`, expr: q.take ? `P.B${a}-T1.B${q.q.i}` : `P.B${a}` }]; })));
  steps.push(c('Z', 'Z^*', 'أعلى ربح', 'الخانة الأخيرة في الجدول: كل العناصر وكامل السعة.', `K.${LW}${I.length + 1}`), c('Wt', r`\sum w_i`, 'الوزن المستخدم', 'نتأكد إن الوزن ما تعدى السعة.', got.length ? got.map(q => `T1.B${q.i}`).join('+') : '0'), { kind: 'decision', title: 'التحقق من السعة', why: 'الحل ما يصير مقبول إلا إذا دخل في الحقيبة.', expr: 'Wt <= W', yes: 'الوزن داخل السعة، والحل مقبول.', no: 'الوزن أكبر من السعة، فيه خطأ.' });
  return { tables, steps, answers: ['Z', 'Wt'], conclusion: got.length ? `ناخذ: **${got.map(q => q.n).join('، ')}**. الربح [[Z]] والوزن [[Wt]] من سعة [[W]].` : 'ولا عنصر يدخل الحقيبة.', sanity: `اجمع أرباح العناصر المختارة من السؤال: ${got.map(q => q.p).join(' + ') || 0}، لازم يطلع نفس الربح.` };
}, ['Z', 'Wt'], { novary: 1, tables: [{ title: 'العناصر', cols: ['Item', 'Weight', 'Profit'], text: [0], rows: [['A', 2, 4], ['B', 1, 8], ['C', 3, 7], ['D', 5, 12], ['E', 4, 4]] }] });
}
