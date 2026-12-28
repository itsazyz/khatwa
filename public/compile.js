/* يحوّل الدرس (المعطيات + خطة الحل) إلى خطوات ولقطات جاهزة للعرض، ويكشف أي خطأ قبل ما يوصل للطالب. */
const Compile = (() => {
  const E = typeof Engine !== 'undefined' ? Engine : require('./engine.js');
  const num = v => { if (typeof v === 'number') return v; if (v == null || v === '') return null; const s = String(v).trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[,،٬\s]/g, ''); if (/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return +s; const p = /^(-?\d+\.?\d*)%$/.exec(s); if (p) return p[1] / 100; const q = /^(-?\d+)\/(\d+)$/.exec(s); return q && +q[2] ? q[1] / q[2] : null; };
  const OKLIT = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 24, 30, 52, 60, 100, 180, 360, 365, 1000, 3600, .5, .25, 1.5]);

  function compile(L, over = {}, opt = {}) {
    const errs = [], warns = [], V = Object.create(null), T = Object.create(null), steps = [], R = L.read, S = L.sol || {};
    const okId = i => { if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(i)) throw Error(`معرّف غير صالح: ${i}`); return i; };
    const bad = (w, m) => errs.push(`${w}: ${m}`);
    const env = { sym: id => { if (!V[id]) throw Error(`المعرّف "${id}" غير موجود قبل هذه الخطوة`); return V[id].v; }, cell: (t, r, c) => { const x = T[t]; if (!x) throw Error(`الجدول ${t} غير موجود`); const q = x.rows[r]?.[c]; if (!q) throw Error(`الخلية ${t}.${E.colL(c)}${r + 1} خارج الجدول`); if (typeof q.v !== 'number') throw Error(`الخلية ${t}.${E.colL(c)}${r + 1} فاضية أو نص`); return q.v; } };
    const symT = id => { if (!V[id]) throw Error(`المعرّف "${id}" غير موجود قبل هذه الخطوة`); return V[id].tex; };

    for (const g of R.givens || []) {
      if (!g.id) continue;
      const v = over.vars && g.id in over.vars ? over.vars[g.id] : num(g.value);
      if (v == null) { if (g.value !== '' && g.value != null) bad(`المعطى ${g.id}`, `القيمة "${g.value}" ليست رقماً`); continue; }
      V[g.id] = { v, tex: g.sym || g.id, unit: g.unit || '', name: g.name || '', src: over.vars ? 'من الأرقام الجديدة' : 'من السؤال', given: 1 };
    }
    for (const c of S.consts || []) { try { okId(c.id); } catch (e) { bad('ثابت', e.message); continue; } const v = num(c.value); if (v == null) bad(`الثابت ${c.id}`, 'بدون قيمة'); else V[c.id] = { v, tex: c.sym || c.id, name: c.name || '', unit: c.unit || '', src: c.source || 'ثابت', konst: 1 }; }
    for (const t of R.tables || []) T[t.id] = { id: t.id, title: t.title || '', cols: [...t.cols], base: t.cols.length, rows: (over.tables?.[t.id] || t.rows).map(r => t.cols.map((_, i) => { const n = num(r[i]); return { v: n ?? (r[i] ?? null), given: 1 }; })) };
    for (const t of S.tables || []) { try { okId(t.id); } catch (e) { bad('جدول', e.message); continue; }
      const e = T[t.id];
      if (e) { for (const c of t.addCols || []) { e.cols.push(c); e.rows.forEach(r => r.push({ v: null })); } for (const l of t.addRows || []) e.rows.push(e.cols.map((_, i) => ({ v: i ? null : l, lab: 1 }))); }
      else if (!t.cols) bad(`الجدول ${t.id}`, 'بدون أعمدة'); else T[t.id] = { id: t.id, title: t.title || '', cols: [...t.cols], base: 0, rows: (t.rows || []).map(r => t.cols.map((_, i) => { const n = num(r[i]); return { v: n ?? (r[i] === '' ? null : r[i] ?? null), given: 1 }; })) };
    }
    const snap = id => ({ ...T[id], cols: [...T[id].cols], rows: T[id].rows.map(r => r.map(c => ({ ...c }))) });

    /* الخطوة الأولى دايم: من وين جبنا المعطيات */
    {
      const b = [{ t: 'ask', cap: 'نقرأ السؤال كامل قبل ما نحسب أي شي.' }];
      for (const g of R.givens || []) if (V[g.id]) b.push({ t: 'pick', id: g.id, from: over.vars ? '' : g.from || '', cap: `${g.name || 'المعطى'}: $${V[g.id].tex} = ${E.ntex(V[g.id].v)}$ ${g.unit || ''}`, add: g.id });
      for (const t of R.tables || []) b.push({ t: 'table', id: t.id, cap: t.title ? `هذا جدول البيانات: ${t.title}` : 'وهذا جدول البيانات اللي بنشتغل عليه.' });
      if (R.required?.length) b.push({ t: 'want', items: R.required, cap: 'والمطلوب منا:' });
      const sn = {}; for (const t of R.tables || []) sn[t.id] = snap(t.id);
      steps.push({ title: 'نفهم السؤال ونطلّع المعطيات', why: 'كل رقم في السؤال له رمز في القانون. إذا ربطناهم صح، نص الحل خلص.', kind: 'given', beats: b, snap: sn, ok: true });
    }

    const lint = n => E.walk(n, x => { if (x.t === 'n' && !x.tex && !OKLIT.has(Math.abs(x.v)) && !Object.values(V).some(k => k.v === x.v) && String(Math.abs(x.v)).replace('.', '').length >= 3) warns.push(`الرقم ${x.v} مكتوب داخل العملية بدون مصدر`); });
    const srcs = n => { const o = new Map, cells = []; E.walk(n, x => { if (x.t === 's' && V[x.id]) o.set(x.id, V[x.id]); if (x.t === 'c') cells.push({ T: x.T, r: x.r, c: x.c }); }); return { syms: [...o].map(([id, k]) => ({ id, ...k })), cells }; };
    const opsCap = ops => { const seen = {}; for (const o of ops) (seen[o.verb] ||= []).push(o); return Object.entries(seen).map(([v, a]) => `${v}: ` + a.slice(0, 3).map(o => `$${o.tex} ${E.exact(o.v) ? '=' : '\\approx'} ${typeof o.v === 'boolean' ? '' : E.ntex(o.v)}$`).join('، ') + (a.length > 3 ? ` وهكذا للباقي (${a.length} عمليات)` : '')).join('. '); };

    (S.steps || []).forEach((s, i) => {
      const w = `steps[${i}] (${s.kind})`, k = steps.length + 1, st = { title: s.title || '', why: s.why || '', kind: s.kind, beats: [], ok: true, src: i }, B = st.beats;
      const need = (...f) => { for (const x of f) if (s[x] == null) throw Error(`الحقل ${x} ناقص`); };
      try {
        if (s.kind === 'formula') {
          need('latex'); B.push({ t: 'line', tex: s.latex, big: 1, cap: s.say || 'هذا القانون اللي بنستخدمه.' });
          for (const m of s.terms || []) B.push({ t: 'term', tex: m.tex, text: m.text, cap: `$${m.tex}$ يعني ${m.text}` });
          st.ok = null;
        } else if (s.kind === 'calc') {
          need('id', 'expr'); okId(s.id); if (V[s.id]) throw Error(`المعرّف ${s.id} مستخدم من قبل`); const n = E.parse(s.expr); lint(n); const q = srcs(n), sy = s.sym || s.id;
          const v0 = E.run(n, env); if (typeof v0 !== 'number') throw Error('الناتج ليس رقماً، استخدم decision للمقارنة');
          const lhs = `\\htmlClass{lhs}{${sy}} &= `, L1 = (x, ap) => `\\begin{aligned}${ap ? lhs.replace('&=', '&\\approx') : lhs}${x}\\end{aligned}`, plain = L1; let apx = false;
          if (s.formula || (q.syms.length && !q.cells.length)) B.push({ t: 'line', tex: plain(!q.cells.length ? E.tex(n, { sym: symT }) : s.formula.replace(/^[^=]*=\s*/, '')), cap: s.say || 'نكتب العلاقة بالرموز أول.' });
          const red = E.reduce(n, env);
          const from = q.syms.map(x => `$${x.tex} = ${E.ntex(x.v)}$ ${x.src}`).concat(q.cells.length ? [`${q.cells.length > 1 ? 'القيم' : 'القيمة'} من ${[...new Set(q.cells.map(c => `عمود «${T[c.T].cols[c.c]}»`))].join(' و')}`] : []);
          if (red.length) B.push({ t: 'line', tex: plain(E.tex(n, { env, sym: symT, hi: new Set })), fly: q.syms.map(x => x.id), cap: from.length ? `نحط كل رقم مكانه: ${from.join('، ')}.` : 'نكتب العملية بالأرقام.', refs: q.cells, sub: 1 });
          red.forEach((r, j) => { apx ||= r.ops.some(o => typeof o.v === 'number' && !E.exact(o.v)); const last = j === red.length - 1; if (!last) B.push({ t: 'line', tex: L1(red[j + 1].before, apx), cap: opsCap(r.ops), mark: 1 }); else B.push({ t: 'line', tex: L1(E.ntex(r.v), apx), cap: opsCap(r.ops), mark: 1 }); });
          if (red.length) { B.find(b => b.sub).tex = plain(subHi(n, q)); }
          let v = v0; if (s.round != null && s.carry) v = E.F.round[0](v0, s.round);
          const d = s.round ?? null;
          V[s.id] = { v, d, tex: sy, unit: s.unit || '', name: s.name || s.title || '', src: `من الخطوة ${k}`, step: k };
          B.push({ t: 'box', tex: `${sy} ${E.exact(v0, d) ? '=' : '\\approx'} ${E.ntex(v, d)}`, unit: s.unit || '', cap: (s.mean ? s.mean : `طلع الناتج ${s.unit ? '[[' + s.id + ']] ' + s.unit : '[[' + s.id + ']]'}، ونحتفظ فيه للخطوات الجاية.`) + (d != null && !E.exact(v0, d) ? ` (قرّبناه إلى ${d === 0 ? 'عدد صحيح' : d + ' خانات عشرية'})` : ''), add: s.id });
        } else if (s.kind === 'table') {
          need('table', 'fills'); if (!T[s.table]) throw Error(`الجدول ${s.table} غير موجود`); st.snap = { [s.table]: snap(s.table) }; st.table = s.table;
          B.push({ t: 'table', id: s.table, cap: s.say || 'هذا الجدول، والخانات الفاضية هي اللي بنعبّيها.', cols: [...new Set(s.fills.flatMap(f => E.range(f.range || f.cell).map(q => q.c)))] });
          for (const f of s.fills) {
            const cs = E.range(f.range || f.cell), done = [];
            for (const p of cs) {
              const c = T[s.table].rows[p.r]?.[p.c]; if (!c) throw Error(`الخلية ${E.colL(p.c)}${p.r + 1} خارج الجدول ${s.table}`);
              if (c.given && typeof c.v === 'number') throw Error(`الخلية ${E.colL(p.c)}${p.r + 1} من معطيات السؤال ولا يجوز تغييرها`);
              if (f.text != null) { c.v = f.text; done.push({ ...p, v: f.text, refs: [], tex: '' }); continue; }
              const sb0 = x => x.replace(/\{r([+-]\d+)?\}/g, (_, d) => p.r + 1 + (+d || 0));
              if (f.cases) { const h = f.cases.find(q => q[0] === 'else' || E.run(E.parse(sb0(q[0])), env)); if (!h) throw Error('ما انطبق أي شرط'); const n = h[0] === 'else' ? null : E.parse(sb0(h[0])), q = n ? srcs(n) : { cells: [] }; c.v = h[1]; done.push({ ...p, v: h[1], refs: q.cells, tex: n ? E.tex(n, { env, sym: symT }) : '' }); continue; }
              const sub = x => x.replace(/\{r([+-]\d+)?\}/g, (_, d) => p.r + 1 + (+d || 0)).replace(/\{c([+-]\d+)?\}/g, (_, d) => E.colL(p.c + (+d || 0)));
              const n = E.parse(sub(f.expr)); lint(n); const q = srcs(n); let v = E.run(n, env), tx = E.tex(n, { env, sym: symT });
              if (typeof v === 'boolean') { const y = v ? f.yes : f.no; if (y == null) throw Error('شرط بدون yes/no'); c.v = y; done.push({ ...p, v: y, refs: q.cells, tex: tx }); continue; }
              const eq = E.exact(v, f.round) ? '=' : '\\approx'; if (f.round != null && f.carry) v = E.F.round[0](v, f.round);
              c.v = v; c.d = f.round; done.push({ ...p, v, d: f.round, refs: q.cells, tex: isL(n) ? '' : `${tx} ${eq} ${E.ntex(v, f.round)}`, from: q.syms.map(x => `$${x.tex}=${E.ntex(x.v)}$ ${x.src}`) });
            }
            const nm = c => { const r0 = T[s.table].rows[c.r][0]; return `«${T[s.table].cols[c.c]}»` + (c.c && r0?.v != null && r0.v !== '' ? ` عند ${T[s.table].cols[0]} ${typeof r0.v === 'number' ? E.fmt(r0.v) : r0.v}` : ''); };
            const solo = done.length <= 4 ? done.length : 2;
            done.slice(0, solo).forEach((c, j) => B.push({ t: 'cells', id: s.table, cells: [c], cap: (j === 0 && f.how ? f.how + ' ' : '') + `خانة ${nm(c)}: ` + (c.tex ? `$${c.tex}$${typeof c.v === 'string' && c.v ? ` إذن [!${c.v}!]` : ''}` : `[!${typeof c.v === 'number' ? E.fmt(c.v, c.d) : c.v}!]`) + (c.from?.length && j === 0 ? `، و${c.from.join('، ')}` : '') }));
            if (solo < done.length) B.push({ t: 'cells', id: s.table, cells: done.slice(solo), cap: `وبنفس الطريقة بالضبط نكمّل باقي الخانات (${done.length - solo}). اضغط أي خانة وتشوف حسابها.` });
          }
        } else if (s.kind === 'chart') {
          need('series'); const C = { x: s.x || {}, y: s.y || {}, series: [], marks: [] };
          const ev = (e, extra) => typeof e === 'number' ? e : extra ? E.run(E.parse(e), { sym: id => id in extra ? extra[id] : env.sym(id), cell: env.cell }) : E.run(E.parse(String(e)), env);
          const vals = r => { const m = /^(\w+)\.([A-Z]+\d+:[A-Z]+\d+)$/.exec(r); if (!m || !T[m[1]]) throw Error(`نطاق غير صحيح: ${r}`); return E.range(m[2]).map(q => { const c = T[m[1]].rows[q.r]?.[q.c]; if (c?.v == null) throw Error(`خلية فاضية في ${r}`); return c.v; }); };
          for (const q of s.series) {
            let pts, cats; if (q.fn) { const a = ev(q.from), b = ev(q.to); if (!(b > a)) throw Error('حدود المنحنى غير صحيحة'); pts = Array.from({ length: 81 }, (_, j) => { const x = a + (b - a) * j / 80; return [x, ev(q.fn, { x })]; }); }
            else if (q.xs) { const xs = vals(q.xs), ys = vals(q.ys); if (xs.length !== ys.length) throw Error('عدد x لا يساوي عدد y'); if (xs.some(x => typeof x !== 'number')) cats = xs.map(String); pts = ys.map((y, j) => [cats ? j + 1 : xs[j], y]); }
            else if (q.points) { if (q.points.some(p => typeof p[0] === 'string' && !safe(p[0], ev))) { cats = q.points.map(p => String(p[0])); pts = q.points.map((p, j) => [j + 1, ev(p[1])]); } else pts = q.points.map(p => [ev(p[0]), ev(p[1])]); } else throw Error('السلسلة تحتاج points أو xs/ys أو fn');
            if (pts.some(p => typeof p[1] !== 'number')) throw Error('قيمة y ليست رقماً'); if (cats) C.cats = cats;
            C.series.push({ name: q.name || '', type: q.type || (q.fn ? 'curve' : 'line'), pts });
          }
          for (const m of s.marks || []) C.marks.push({ type: m.type, label: m.label || '', x: m.x != null ? ev(m.x) : null, y: m.y != null ? ev(m.y) : null, from: m.from != null ? ev(m.from) : null, to: m.to != null ? ev(m.to) : null, series: m.series || 0 });
          st.chart = C; B.push({ t: 'axes', cap: `نرسم المحاور: الأفقي ${C.x.label || 'x'}، والعمودي ${C.y.label || 'y'}.` });
          C.series.forEach((q, j) => { const g = s.series[j], p = q.pts[0]; B.push({ t: 'series', i: j, cap: (g.how || (q.type === 'curve' ? `نرسم ${q.name || 'المنحنى'} بتعويض قيم x وحدة وحدة.` : `نحط نقاط ${q.name || 'البيانات'} ونوصلها.`)) + (q.type !== 'curve' ? ` أول نقطة: $(${C.cats ? '\\text{1}' : E.ntex(p[0])},\\ ${E.ntex(p[1])})$` : '') }); });
          C.marks.forEach((m, j) => B.push({ t: 'mark', i: j, fly: [...new Set(['x', 'y', 'from', 'to'].flatMap(k => { try { return typeof s.marks[j][k] === 'string' ? srcs(E.parse(s.marks[j][k])).syms.map(z => z.id) : []; } catch { return []; } }))], cap: s.marks[j].how || m.label }));
          if (s.read) B.push({ t: 'hold', cap: s.read });
        } else if (s.kind === 'decision') {
          need('expr', 'yes', 'no'); const n = E.parse(s.expr); lint(n); const v = E.run(n, env); if (typeof v !== 'boolean') throw Error('decision يحتاج مقارنة مثل a > b');
          B.push({ t: 'line', tex: E.tex(n, { sym: symT }) + '\\ ?', cap: s.say || 'نقارن بين القيمتين.' }, { t: 'line', tex: E.tex(n, { env, sym: symT }), fly: srcs(n).syms.map(x => x.id), cap: `نعوّض: ${srcs(n).syms.map(x => `$${x.tex} = ${E.ntex(x.v, x.d)}$ ${x.src}`).join('، ')}.` }, { t: 'verdict', yes: v, text: v ? s.yes : s.no, cap: v ? 'المقارنة صحيحة، إذن:' : 'المقارنة غير صحيحة، إذن:' });
          if (s.id) V[okId(s.id)] = { v: v ? 1 : 0, tex: s.id, src: `من الخطوة ${k}`, hide: 1 };
        } else if (s.kind === 'derive') {
          need('lines'); let all = true;
          for (const l of s.lines) { B.push({ t: 'line', tex: l.latex, cap: l.why || '' }); if (l.check) { const r = E.check(l.check); if (r === false) throw Error(`التحقق الرقمي فشل في السطر: ${l.latex}`); if (r === null) all = false; } else all = false; }
          st.ok = all && s.lines.some(l => l.check) ? true : null;
        } else if (s.kind === 'graph') {
          need('nodes', 'edges'); const ids = new Set(s.nodes.map(n => n.id)); for (const e of s.edges) if (!ids.has(e.from) || !ids.has(e.to)) throw Error(`سهم لعقدة غير موجودة: ${e.from}→${e.to}`);
          st.graph = { nodes: s.nodes, edges: s.edges }; layout(st.graph); st.ok = null;
          const ls = Math.max(...st.graph.nodes.map(n => n.l)); for (let l = 0; l <= ls; l++) { const q = st.graph.nodes.filter(n => n.l === l); B.push({ t: 'nodes', l, cap: q.map(n => n.how).filter(Boolean).join(' ') || (l ? `بعدها: ${q.map(n => n.label).join('، ')}` : `نبدأ بـ ${q.map(n => n.label).join('، ')}`) }); }
          for (const p of s.paths || []) B.push({ t: 'path', ids: p.ids, cap: p.how || '' });
        } else if (s.kind === 'draw') {
          need('shapes'); st.draw = s.shapes; st.ok = null; let g = [], c = ''; const push = () => g.length && B.push({ t: 'shape', ids: g, cap: c || 'نرسم الشكل.' });
          s.shapes.forEach((h, j) => { if (h.how && g.length) { push(); g = []; } if (h.how) c = h.how; g.push(j); }); push();
        } else if (s.kind === 'note') { need('text'); B.push({ t: 'text', text: s.text, cap: s.say || '' }); st.ok = null; }
        else throw Error(`نوع خطوة غير معروف: ${s.kind}`);
      } catch (e) { bad(w, e.message); st.ok = false; st.error = e.message; B.push({ t: 'text', text: 'هذه الخطوة ما قدرنا نتأكد من حسابها، فما عرضنا لها ناتج.', cap: '' }); }
      steps.push(st);
    });
    function subHi(n, q) { /* السطر المعوّض مع تعليم أول عمليات تُحسب */ const hi = new Set; E.walk(n, x => { if (!'nsc'.includes(x.t) && x.a.every(y => 'nsc'.includes(y.t))) hi.add(x); }); return E.tex(n, { env, sym: symT, hi }); }
    function isL(n) { return 'nsc'.includes(n.t); }
    function safe(e, ev) { try { ev(e); return true; } catch { return false; } }

    const answers = [];
    if (S.steps) {
      const B = [];
      for (const a of S.answers || []) { const v = V[a.id]; if (!v) { bad(`answers.${a.id}`, 'الناتج النهائي غير محسوب'); continue; } const bk = num(a.book); const rel = bk == null || over.vars || over.tables ? null : Math.abs(v.v - bk) / Math.max(1e-9, Math.abs(bk)); const m = rel == null ? null : rel <= .005 ? 'ok' : rel <= .03 ? 'near' : 'off'; answers.push({ ...a, v, book: bk, match: m }); B.push({ t: 'box', id: a.id, tex: `${v.tex} ${E.exact(v.v, v.d) ? '=' : '\\approx'} ${E.ntex(v.v, v.d)}`, unit: v.unit, cap: a.label || v.name }); if (m === 'off') warns.push(`BOOK: الناتج ${a.id} = ${E.fmt(v.v)} لا يطابق جواب الكتاب ${bk}`); }
      for (const q of S.finals || []) { try { const v = E.run(E.parse(q.expr), env); B.push({ t: 'verdict', yes: v, text: v ? q.yes : q.no, cap: 'والقرار:' }); } catch (e) { bad('finals', e.message); } }
      if (S.conclusion) B.push({ t: 'text', text: S.conclusion, cap: 'هذي الخلاصة.' });
      if (S.sanity && !((over.vars || over.tables) && /\d/.test(S.sanity.replace(/\[\[[^\]]+\]\]/g, '')))) B.push({ t: 'text', text: S.sanity, cap: 'كيف تتأكد بنفسك إن الجواب منطقي؟' });
      if (!B.length) bad('answers', 'لا توجد إجابة نهائية'); else steps.push({ title: 'الجواب النهائي', why: '', kind: 'result', beats: B, ok: errs.length ? null : true });
    }
    const C = { L, V, T, steps, errs, warns, answers, over };
    /* كل [[id]] في النصوص لازم يكون محسوب */
    const miss = new Set; JSON.stringify([S.steps, S.conclusion, S.sanity, S.finals]).replace(/\[\[([^\[\]]+)\]\]/g, (_, x) => { if (look(C, x) == null) miss.add(x); }); for (const m of miss) bad('نص', `[[${m}]] غير محسوب`);
    /* نعيد نفس الخطوات على مثال الكتاب المحلول ونقارن */
    if (S.example?.expected && !opt.inner && !Object.keys(over).length) {
      try { const x = S.example, vars = { ...Object.fromEntries((R.givens || []).filter(g => V[g.id]).map(g => [g.id, V[g.id].v])), ...Object.fromEntries(Object.entries(x.vars || {}).map(([a, b]) => [a, num(b)])) }, c = compile(L, { vars, tables: x.tables }, { inner: 1 }); const r = Object.entries(x.expected).map(([id, b]) => ({ id, got: c.V[id]?.v, want: num(b) })); C.example = { ok: !c.errs.length && r.length > 0 && r.every(q => q.got != null && q.want != null && Math.abs(q.got - q.want) <= .02 * Math.max(1e-9, Math.abs(q.want))), r }; if (!C.example.ok) warns.push(`EXAMPLE: تطبيق نفس الخطوات على مثال الكتاب أعطى ${JSON.stringify(r)} ${c.errs.join('؛ ')}`); } catch (e) { warns.push(`EXAMPLE: ${e.message}`); }
    }
    return C;
  }
  function layout(g) {
    const L = {}, par = id => g.edges.filter(e => e.to === id).map(e => e.from), dep = (id, seen = []) => { if (seen.includes(id)) throw Error('الشبكة فيها حلقة مغلقة'); return L[id] ??= Math.max(-1, ...par(id).map(p => dep(p, [...seen, id]))) + 1; };
    g.nodes.forEach(n => n.l = dep(n.id)); const by = {}; g.nodes.forEach(n => (by[n.l] ||= []).push(n)); g.wide = Object.keys(by).length; g.tall = Math.max(...Object.values(by).map(a => a.length)); for (const a of Object.values(by)) a.forEach((n, i) => { n.cx = 90 + n.l * 160; n.cy = 40 + (g.tall * 86) * (i + .5) / a.length; });
  }
  const look = (C, x) => { const m = /^(\w+)\.([A-Z]+\d+)$/.exec(x); if (m) { try { const p = E.cell(m[2]), c = C.T[m[1]].rows[p.r][p.c]; return c.v == null ? null : { v: c.v, d: c.d }; } catch { return null; } } return C.V[x] || null; };

  /* أرقام جديدة لنفس السؤال، بدون ذكاء اصطناعي */
  function vary(L, rnd = Math.random) {
    const S = L.sol, R = L.read, ok = new Set(S.vary || []); if (!ok.size && !S.varyTables?.length) return null;
    const tw = v => { if (!v) return v; const d = (String(v).split('.')[1] || '').length, frac = Math.abs(v) < 1; let x = v * (frac ? .8 + rnd() * .4 : .65 + rnd() * .8); if (Number.isInteger(v)) { const m = Math.abs(v) >= 1000 ? 50 : Math.abs(v) >= 100 ? 10 : Math.abs(v) >= 40 ? 5 : 1; return Math.round(x / m) * m || v; } x = +x.toFixed(d); return frac && Math.abs(x) >= 1 ? v : x || v; };
    const base = compile(L);
    for (let k = 0; k < 40; k++) {
      const vars = {}, tables = {}; for (const g of R.givens || []) { const v = num(g.value); if (v != null) vars[g.id] = S.near?.includes(g.id) ? tableTw(v, rnd, .04) : ok.has(g.id) ? tw(v) : v; }
      for (const t of R.tables || []) tables[t.id] = t.rows.map(r => r.map((c, i) => { const v = num(c); return v != null && S.varyTables?.some(q => q === t.id || q === `${t.id}.${E.colL(i)}`) && i > 0 ? tableTw(v, rnd) : c; }));
      const c = compile(L, { vars, tables }); if (!c.errs.length && c.answers.length && c.answers.every(a => isFinite(a.v.v) && (base.V[a.id].v <= 0 || a.v.v > 0))) return { vars, tables };
    }
    return null;
  }
  const tableTw = (v, rnd, w = .16) => { const d = (String(v).split('.')[1] || '').length, x = v * (1 - w / 2 + rnd() * w); return +x.toFixed(d) || v; };
  return { compile, vary, look, num };
})();
if (typeof module !== 'undefined') module.exports = Compile;
