/* محرك الحساب: يحلل التعبير، يعوّض، ويختصره مرحلة مرحلة. كل رقم في الشرح يطلع من هنا لا من الذكاء الاصطناعي. */
const Engine = (() => {
  /* ---------- توزيعات إحصائية ---------- */
  const LG = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  const gln = x => { let y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + .5) * Math.log(t); for (const c of LG) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
  function gammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) { let s = 1 / a, d = s, n = a; for (let i = 0; i < 900; i++) { d *= x / ++n; s += d; if (Math.abs(d) < Math.abs(s) * 1e-15) break; } return s * Math.exp(-x + a * Math.log(x) - gln(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 900; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-15) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - gln(a)) * h;
  }
  function betaI(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const cf = (a, b, x) => { let c = 1, d = 1 - (a + b) * x / (a + 1); d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d); let h = d;
      for (let m = 1; m < 500; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2)); d = 1 + aa * d; d = 1 / (d || 1e-300); c = 1 + aa / c || 1e-300; h *= d * c; aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2)); d = 1 + aa * d; d = 1 / (d || 1e-300); c = 1 + aa / c || 1e-300; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-15) break; } return h; };
    const bt = Math.exp(gln(a + b) - gln(a) - gln(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * cf(a, b, x) / a : 1 - bt * cf(b, a, 1 - x) / b;
  }
  const inv = (cdf, p, lo, hi) => { if (!(p > 0 && p < 1)) throw Error('الاحتمال لازم يكون بين 0 و 1'); while (cdf(hi) < p) hi *= 2; while (lo < 0 && cdf(lo) > p) lo *= 2; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; cdf(m) < p ? lo = m : hi = m; } return (lo + hi) / 2; };
  const normCdf = z => z >= 0 ? .5 + gammaP(.5, z * z / 2) / 2 : .5 - gammaP(.5, z * z / 2) / 2;
  const tCdf = (t, v) => { const p = betaI(v / 2, .5, v / (v + t * t)) / 2; return t > 0 ? 1 - p : p; };
  const chi2Cdf = (x, k) => gammaP(k / 2, x / 2);
  const fCdf = (x, a, b) => x <= 0 ? 0 : betaI(a / 2, b / 2, a * x / (a * x + b));
  const fact = n => { if (n < 0 || Math.abs(n - Math.round(n)) > 1e-9) throw Error('المضروب يحتاج عدد صحيح موجب'); let r = 1; for (let i = 2; i <= Math.round(n); i++) r *= i; return r; };
  const nCr = (n, r) => { if (r < 0 || r > n) return 0; let v = 1; for (let i = 1; i <= r; i++) v = v * (n - r + i) / i; return Math.round(v); };
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const vr = (a, k) => { const m = mean(a); return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - k); };
  /* ثوابت خرائط الضبط، حجم العينة من 2 إلى 10 */
  const CC = { A2: [1.88, 1.023, .729, .577, .483, .419, .373, .337, .308], A3: [2.659, 1.954, 1.628, 1.427, 1.287, 1.182, 1.099, 1.032, .975], D3: [0, 0, 0, 0, 0, .076, .136, .184, .223], D4: [3.267, 2.574, 2.282, 2.114, 2.004, 1.924, 1.864, 1.816, 1.777], B3: [0, 0, 0, 0, .03, .118, .185, .239, .284], B4: [3.267, 2.568, 2.266, 2.089, 1.97, 1.882, 1.815, 1.761, 1.716], d2: [1.128, 1.693, 2.059, 2.326, 2.534, 2.704, 2.847, 2.97, 3.078], d3: [.853, .888, .88, .864, .848, .833, .82, .808, .797], c4: [.7979, .8862, .9213, .94, .9515, .9594, .965, .9693, .9727] };
  const rad = Math.PI / 180;
  const Z = 'من جدول التوزيع الطبيعي (Z)', TT = 'من جدول توزيع t', X2 = 'من جدول كاي تربيع', FF = 'من جدول توزيع F';
  /* الاسم: [الدالة، شكلها في LaTeX، وصفها] */
  const F = {
    sqrt: [Math.sqrt, a => `\\sqrt{${a}}`, 'ناخذ الجذر التربيعي'], abs: [Math.abs, a => `\\left|${a}\\right|`, 'القيمة المطلقة'],
    exp: [Math.exp, a => `e^{${a}}`, 'نحسب الأس الطبيعي'], ln: [Math.log, a => `\\ln\\left(${a}\\right)`, 'اللوغاريتم الطبيعي'], log10: [Math.log10, a => `\\log_{10}\\left(${a}\\right)`, 'اللوغاريتم للأساس 10'],
    ceil: [x => Math.ceil(x - 1e-9), a => `\\left\\lceil ${a}\\right\\rceil`, 'نقرّب لأعلى عدد صحيح'], floor: [x => Math.floor(x + 1e-9), a => `\\left\\lfloor ${a}\\right\\rfloor`, 'نقرّب لأقل عدد صحيح'],
    round: [(x, n = 0) => { const p = 10 ** n; return Math.round((x + Math.sign(x) * 1e-12) * p) / p; }, a => `\\text{round}(${a})`, 'نقرّب'],
    sin: [Math.sin, 0, 'جيب الزاوية (راديان)'], cos: [Math.cos, 0, 'جيب التمام (راديان)'], tan: [Math.tan, 0, 'ظل الزاوية (راديان)'],
    asin: [Math.asin, a => `\\sin^{-1}(${a})`, 'معكوس الجيب'], acos: [Math.acos, a => `\\cos^{-1}(${a})`, 'معكوس جيب التمام'], atan: [Math.atan, a => `\\tan^{-1}(${a})`, 'معكوس الظل'],
    sind: [x => Math.sin(x * rad), a => `\\sin(${a}^\\circ)`, 'جيب الزاوية'], cosd: [x => Math.cos(x * rad), a => `\\cos(${a}^\\circ)`, 'جيب تمام الزاوية'], tand: [x => Math.tan(x * rad), a => `\\tan(${a}^\\circ)`, 'ظل الزاوية'],
    asind: [x => Math.asin(x) / rad, a => `\\sin^{-1}(${a})`, 'الزاوية بالدرجات'], acosd: [x => Math.acos(x) / rad, a => `\\cos^{-1}(${a})`, 'الزاوية بالدرجات'], atand: [x => Math.atan(x) / rad, a => `\\tan^{-1}(${a})`, 'الزاوية بالدرجات'],
    min: [Math.min, a => `\\min(${a})`, 'ناخذ أصغر قيمة'], max: [Math.max, a => `\\max(${a})`, 'ناخذ أكبر قيمة'], count: [(...a) => a.length, a => `\\text{count}(${a})`, 'عدد القيم'],
    stdev: [(...a) => Math.sqrt(vr(a, 1)), a => `s(${a})`, 'الانحراف المعياري للعينة'], stdevp: [(...a) => Math.sqrt(vr(a, 0)), a => `\\sigma(${a})`, 'الانحراف المعياري للمجتمع'],
    var: [(...a) => vr(a, 1), a => `s^2(${a})`, 'تباين العينة'], varp: [(...a) => vr(a, 0), a => `\\sigma^2(${a})`, 'تباين المجتمع'],
    fact: [fact, a => `${a}!`, 'المضروب: نضرب العدد في كل ما قبله'], nCr: [nCr, (a, b) => `\\binom{${a}}{${b}}`, 'عدد التوافيق'], nPr: [(n, r) => fact(n) / fact(n - r), (a, b) => `P(${a},${b})`, 'عدد التباديل'],
    normCdf: [normCdf, a => `\\Phi(${a})`, Z], normInv: [p => inv(normCdf, p, -9, 9), a => `\\Phi^{-1}(${a})`, Z],
    tCdf: [tCdf, (a, b) => `P(t_{${b}}\\le ${a})`, TT], tInv: [(p, v) => inv(x => tCdf(x, v), p, -9, 9), (a, b) => `t_{${a};\\,${b}}`, TT],
    chi2Cdf: [chi2Cdf, (a, b) => `P(\\chi^2_{${b}}\\le ${a})`, X2], chi2Inv: [(p, k) => inv(x => chi2Cdf(x, k), p, 0, 50), (a, b) => `\\chi^2_{${a};\\,${b}}`, X2],
    fCdf: [fCdf, (a, b, c) => `P(F_{${b},${c}}\\le ${a})`, FF], fInv: [(p, a, b) => inv(x => fCdf(x, a, b), p, 0, 9), (a, b, c) => `F_{${a};\\,${b},\\,${c}}`, FF],
    poisPmf: [(k, l) => Math.exp(-l) * l ** k / fact(k), (a, b) => `P(X=${a};\\,\\lambda=${b})`, 'احتمال بواسون'], poisCdf: [(k, l) => { let s = 0; for (let i = 0; i <= k; i++) s += Math.exp(-l) * l ** i / fact(i); return s; }, (a, b) => `P(X\\le ${a};\\,\\lambda=${b})`, 'احتمال بواسون التراكمي'],
    binPmf: [(k, n, p) => nCr(n, k) * p ** k * (1 - p) ** (n - k), (a, b, c) => `P(X=${a};\\,n=${b},\\,p=${c})`, 'احتمال ذات الحدين'], binCdf: [(k, n, p) => { let s = 0; for (let i = 0; i <= k; i++) s += nCr(n, i) * p ** i * (1 - p) ** (n - i); return s; }, (a, b, c) => `P(X\\le ${a};\\,n=${b},\\,p=${c})`, 'احتمال ذات الحدين التراكمي'],
    gammaf: [x => Math.exp(gln(x)), a => `\\Gamma\\left(${a}\\right)`, 'دالة غاما (من الجدول أو الحاسبة)'],
    normPdf: [x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), a => `\\phi(${a})`, 'كثافة التوزيع الطبيعي'], tPdf: [(x, v) => Math.exp(gln((v + 1) / 2) - gln(v / 2)) / Math.sqrt(v * Math.PI) * (1 + x * x / v) ** (-(v + 1) / 2), 0, 'كثافة توزيع t'],
    chi2Pdf: [(x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - k / 2 * Math.LN2 - gln(k / 2)), 0, 'كثافة كاي تربيع'],
    argmin: [(...a) => a.indexOf(Math.min(...a)) + 1, a => `\\text{argmin}(${a})`, 'نشوف أقل قيمة في أي صف'], argmax: [(...a) => a.indexOf(Math.max(...a)) + 1, a => `\\text{argmax}(${a})`, 'نشوف أكبر قيمة في أي صف'],
    if: [(c, a, b) => c ? a : b, (c, a, b) => `\\begin{cases}${a}&${c}\\\\${b}&\\text{else}\\end{cases}`, 'نختار حسب الشرط']
  };
  for (const f of ['sin', 'cos', 'tan']) F[f][1] = a => `\\${f}(${a})`;
  for (const f of ['tPdf', 'chi2Pdf']) F[f][1] = (...a) => `f(${a.join(',')})`;
  for (const k in CC) F['cc' + k] = [n => { const v = CC[k][n - 2]; if (v == null) throw Error('ثوابت الخريطة متوفرة لعينة من 2 إلى 10'); return v; }, a => `${k[0]}_{${k[1]}}(n=${a})`, 'من جدول ثوابت خرائط الضبط'];

  Object.setPrototypeOf(F, null);
  /* ---------- مراجع الجداول ---------- */
  const colN = s => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
  const colL = n => n < 26 ? String.fromCharCode(65 + n) : colL(Math.floor(n / 26) - 1) + colL(n % 26);
  const cell = s => { const m = /^([A-Z]{1,2})(\d+)$/.exec(s); if (!m) throw Error(`مرجع خلية غير صحيح: ${s}`); return { c: colN(m[1]), r: m[2] - 1 }; };
  const range = s => { const [a, b = a] = s.split(':'), p = cell(a), q = cell(b), o = []; for (let r = p.r; r <= q.r; r++) for (let c = p.c; c <= q.c; c++) o.push({ r, c }); return o; };

  /* ---------- المحلل ---------- */
  const NAME = 'A-Za-z_\\u0370-\\u03ff';
  function parse(src) {
    const s = String(src).replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/\*\*/g, '^');
    const re = new RegExp(`\\s*(?:(\\d+\\.?\\d*(?:[eE][+-]?\\d+)?|\\.\\d+)|([${NAME}][${NAME}0-9]*)(?:\\.([A-Z]{1,2}\\d+)(?::([A-Z]{1,2}\\d+))?)?|(<=|>=|==|!=|[-+*/^(),<>]))`, 'y');
    const T = []; let at = 0;
    while (s.slice(at).trim()) { re.lastIndex = at; const m = re.exec(s); if (!m) throw Error(`رمز غير مفهوم قرب "${s.slice(at, at + 12)}"`); at = re.lastIndex; T.push(m[1] != null ? { k: 'n', v: +m[1] } : m[2] ? m[3] ? { k: 'c', t: m[2], a: m[3], b: m[4] } : { k: 'i', v: m[2] } : { k: m[5] }); }
    let i = 0; const pk = () => T[i]?.k, eat = k => { if (pk() !== k) throw Error(`متوقع "${k}" في: ${src}`); i++; };
    const cmp = () => { let a = add(); while (/^(<=|>=|==|!=|<|>)$/.test(pk() || '')) { const o = T[i++].k; a = { t: 'cmp', o, a: [a, add()] }; } return a; };
    const add = () => { let a = mul(); while (pk() === '+' || pk() === '-') { const g = T[i++].k === '+' ? 1 : -1, b = mul(); a = a.t === '+' && !a.p ? { t: '+', a: [...a.a, b], s: [...a.s, g] } : { t: '+', a: [a, b], s: [1, g] }; } return a; };
    const mul = () => { let a = un(); for (;;) { if (pk() === '*') i++; else if (pk() === '/') { i++; a = { t: '/', a: [a, un()] }; continue; } else if (!['n', 'i', 'c', '('].includes(pk())) return a; const b = un(); a = a.t === '*' && !a.p ? { t: '*', a: [...a.a, b] } : { t: '*', a: [a, b] }; } };
    const un = () => { if (pk() === '-') { i++; const a = un(); return a.t === 'n' ? { t: 'n', v: -a.v } : { t: 'neg', a: [a] }; } if (pk() === '+') { i++; return un(); } return pow(); };
    const pow = () => { const a = prim(); if (pk() === '^') { i++; return { t: '^', a: [a, un()] }; } return a; };
    const prim = () => {
      const x = T[i++]; if (!x) throw Error(`التعبير ناقص: ${src}`);
      if (x.k === 'n') return { t: 'n', v: x.v };
      if (x.k === '(') { const a = cmp(); eat(')'); return { ...a, p: 1 }; }
      if (x.k === 'c') return x.b ? { t: 'R', a: range(x.a + ':' + x.b).map(q => ({ t: 'c', T: x.t, ...q })) } : { t: 'c', T: x.t, ...cell(x.a) };
      if (x.k === 'i') {
        if (x.v === 'pi') return { t: 'n', v: Math.PI, tex: '\\pi' };
        const agg = ['sum', 'avg', 'mean', 'sumprod'].includes(x.v);
        if (pk() === '(' && (agg || F[x.v])) {
          i++; const g = []; while (pk() !== ')') { g.push(cmp()); if (pk() === ',') i++; else if (pk() !== ')') throw Error(`قوس ناقص في: ${src}`); } i++;
          const flat = g.flatMap(n => n.t === 'R' ? n.a : [n]);
          if (x.v === 'sumprod') { if (g.length !== 2 || g[0].a?.length !== g[1].a?.length) throw Error('sumprod يحتاج نطاقين بنفس الطول'); return { t: '+', a: g[0].a.map((n, j) => ({ t: '*', a: [n, g[1].a[j]] })), s: g[0].a.map(() => 1) }; }
          if (!flat.length) throw Error(`${x.v} بدون قيم`);
          if (agg) { const p = flat.length > 1 ? { t: '+', a: flat, s: flat.map(() => 1) } : flat[0]; return x.v === 'sum' ? { ...p, p: 1 } : { t: '/', a: [p, { t: 'n', v: flat.length }] }; }
          return { t: 'f', f: x.v, a: flat };
        }
        if (pk() === '(' && /^(log|Sum|SUM)$/.test(x.v)) throw Error(`الدالة ${x.v} غير معرفة، استخدم ln أو log10 أو sum`);
        return { t: 's', id: x.v };
      }
      throw Error(`ترتيب غير صحيح في: ${src}`);
    };
    const out = cmp(); if (i < T.length) throw Error(`زيادة غير مفهومة في: ${src}`); if (out.t === 'R') throw Error('النطاق لازم يكون داخل دالة مثل sum'); return out;
  }

  /* ---------- الحساب ---------- */
  const OP = { '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b + 1e-12, '>=': (a, b) => a >= b - 1e-12, '==': (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)), '!=': (a, b) => Math.abs(a - b) >= 1e-9 };
  function apply(n, v) {
    let r;
    if (n.t === '+') r = v.reduce((s, x, i) => s + n.s[i] * x, 0);
    else if (n.t === '*') r = v.reduce((s, x) => s * x, 1);
    else if (n.t === '/') { if (v[1] === 0) throw Error('قسمة على صفر'); r = v[0] / v[1]; }
    else if (n.t === '^') r = v[0] ** v[1];
    else if (n.t === 'neg') r = -v[0];
    else if (n.t === 'cmp') return OP[n.o](v[0], v[1]);
    else r = F[n.f][0](...v);
    if (typeof r === 'number' && !isFinite(r)) throw Error('الناتج غير معرّف رياضياً');
    if (typeof r === 'number') r = +r.toPrecision(15);
    return r;
  }
  const leaf = (n, env) => n.t === 'n' ? n.v : n.t === 's' ? env.sym(n.id) : env.cell(n.T, n.r, n.c);
  const isLeaf = n => 'nsc'.includes(n.t);
  const run = (n, env) => isLeaf(n) ? leaf(n, env) : apply(n, n.a.map(x => run(x, env)));
  const walk = (n, f) => { f(n); n.a?.forEach(x => walk(x, f)); };
  const evalWith = (src, vars) => run(parse(src), { sym: id => { if (!(id in vars)) throw Error(`رمز غير معرف: ${id}`); return vars[id]; }, cell: () => { throw Error('لا جداول هنا'); } });

  /* ---------- العرض ---------- */
  function fmt(v, d) {
    if (typeof v !== 'number') return String(v ?? '');
    if (!isFinite(v)) return '∞';
    const r = Math.abs(v); let s;
    if (d != null) s = (+(v + Math.sign(v) * 1e-12)).toFixed(Math.min(8, Math.max(0, d)));
    else if (r === 0) return '0';
    else if (r >= 1e12 || r < 1e-4) { const [m, e] = v.toExponential(3).split('e'); return `${+m}×10^${+e}`; }
    else s = String(+v.toFixed(r >= 1000 ? 2 : r >= 1 ? 4 : 5));
    const [a, b] = s.split('.'); return a.replace(/\B(?=(\d{3})+$)/g, ',') + (b ? '.' + b : '');
  }
  const ntex = (v, d) => fmt(v, d).replace(/,/g, '{,}').replace(/×10\^(-?\d+)/, '\\times10^{$1}').replace('∞', '\\infty');
  const exact = (v, d) => { const s = fmt(v, d); return s.includes('×') ? false : Math.abs(+s.replace(/,/g, '') - v) <= 1e-9 * Math.max(1, Math.abs(v)); };
  const PR = { cmp: 0, '+': 1, neg: 2, '*': 3, '/': 9, '^': 5, f: 9, n: 9, s: 9, c: 9 };
  /* o.env للتعويض، o.sym لشكل الرموز، o.hi العقد التي ستُحسب في السطر التالي */
  /* رمز مركب مثل a-1 يحتاج قوس إذا دخل في عملية ثانية */
  const comp = (n, o) => { if (n.t !== 's' || o.env) return false; let s = o.sym(n.id), p; do { p = s; s = s.replace(/\{[^{}]*\}|\([^()]*\)/g, ''); } while (s !== p); return /[+\-]/.test(s); };
  function tex(n, o) {
    let r;
    const wrap = (x, min) => { const s = tex(x, o), neg = (x.t === 'n' && x.v < 0) || (o.env && (x.t === 's' || x.t === 'c') && leaf(x, o.env) < 0); return PR[x.t] < min || (neg && min > 1) || (min > 1 && comp(x, o)) ? `\\left(${s}\\right)` : s; };
    if (n.t === 'n') r = n.tex || ntex(n.v);
    else if (n.t === 's') r = o.env ? `\\htmlClass{sv sv-${n.id}}{${ntex(leaf(n, o.env))}}` : o.sym(n.id);
    else if (n.t === 'c') r = o.env ? `\\htmlClass{sv}{${ntex(leaf(n, o.env))}}` : `\\text{${n.T}.${colL(n.c)}${n.r + 1}}`;
    else if (n.t === '+') { const p = n.a.map((x, i) => (n.s[i] < 0 ? '-' : i ? '+' : '') + wrap(x, i ? 2 : 1)); r = p.length > 9 ? p.slice(0, 4).join('') + '+\\cdots' + p.at(-1) : p.join(''); }
    else if (n.t === '*') r = n.a.map(x => wrap(x, 3)).join(o.env || n.a.some((x, i) => i && x.t === 'n') ? ' \\times ' : '\\,');
    else if (n.t === '/') r = `\\dfrac{${tex(n.a[0], o)}}{${tex(n.a[1], o)}}`;
    else if (n.t === '^') { const b = n.a[0]; r = (PR[b.t] < 9 || b.t === '/' || b.t === 'f' || (b.t === 'n' && b.v < 0) || (o.env && b.t === 's' && leaf(b, o.env) < 0) || comp(b, o) ? `\\left(${tex(b, o)}\\right)` : tex(b, o)) + `^{${tex(n.a[1], o)}}`; }
    else if (n.t === 'neg') r = '-' + wrap(n.a[0], 3);
    else if (n.t === 'cmp') r = tex(n.a[0], o) + ({ '<=': '\\le ', '>=': '\\ge ', '==': '=', '!=': '\\ne ' }[n.o] || n.o + ' ') + tex(n.a[1], o);
    else { const a = n.a.map(x => tex(x, o)), many = ['argmin', 'argmax', 'min', 'max', 'count', 'stdev', 'stdevp', 'var', 'varp'].includes(n.f); r = F[n.f][1](...(many ? [a.length > 9 ? [...a.slice(0, 4), '\\ldots', a.at(-1)].join(',\\ ') : a.join(',\\ ')] : a)); }
    return o.hi?.has(n) ? `\\htmlClass{rd}{${r}}` : r;
  }
  const fill = (n, env) => isLeaf(n) ? (n.t === 'n' ? n : { t: 'n', v: leaf(n, env) }) : { ...n, a: n.a.map(x => fill(x, env)) };
  const ready = n => { const s = new Set; walk(n, x => { if (!isLeaf(x) && x.a.every(y => y.t === 'n')) s.add(x); }); return s; };
  function verb(n) {
    if (n.t === '+') return n.s.every(x => x > 0) ? 'نجمع' : n.a.length === 2 ? 'نطرح' : 'نجمع ونطرح';
    if (n.t === '*') return 'نضرب'; if (n.t === '/') return 'نقسم'; if (n.t === '^') return n.a[1].v === 2 ? 'نربّع' : 'نرفع للأس'; if (n.t === 'neg') return 'نغيّر الإشارة'; if (n.t === 'cmp') return 'نقارن'; return F[n.f][2];
  }
  /* يرجع مراحل الاختصار: كل مرحلة = السطر الناتج + العمليات اللي سويناها */
  function reduce(n, env) {
    let cur = fill(n, env); const out = [];
    for (let k = 0; k < 40 && cur.t !== 'n' && cur.t !== 'b'; k++) {
      const hi = ready(cur), ops = [];
      const go = x => { if (hi.has(x)) { const v = apply(x, x.a.map(y => y.v)); ops.push({ verb: verb(x), tex: tex(x, {}), v }); return typeof v === 'boolean' ? { t: 'b', v } : { t: 'n', v }; } return x.a ? { ...x, a: x.a.map(go) } : x; };
      const before = tex(cur, { hi }); cur = go(cur); out.push({ before, ops, after: cur.t === 'b' ? '' : tex(cur, {}), v: cur.t === 'n' || cur.t === 'b' ? cur.v : null });
    }
    return out;
  }

  /* ---------- التحقق من التفاضل والتكامل والتبسيط ---------- */
  function check(c) {
    const x = c.var || 'x', near = (a, b) => Math.abs(a - b) <= 1e-4 * Math.max(1, Math.abs(a), Math.abs(b));
    const others = {}; for (const e of [c.of, c.is, c.from, c.to, c.at]) if (e != null) walk(parse(e), n => { if (n.t === 's' && n.id !== x) others[n.id] = 0; });
    let seen = 0;
    for (const p of [.37, .83, 1.29, 1.9, 2.6, 3.4]) {
      let k = 0; for (const id in others) others[id] = 1.3 + .47 * k++ + p / 9;
      const f = (e, v) => evalWith(e, { ...others, [x]: v });
      try {
        const h = 1e-5;
        if (c.type === 'derivative') { if (!near((f(c.of, p + h) - f(c.of, p - h)) / (2 * h), f(c.is, p))) return false; }
        else if (c.type === 'integral') { if (!near((f(c.is, p + h) - f(c.is, p - h)) / (2 * h), f(c.of, p))) return false; }
        else if (c.type === 'definite') { const a = f(c.from, 0), b = f(c.to, 0), N = 2000, w = (b - a) / N; let s = f(c.of, a) + f(c.of, b); for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * f(c.of, a + i * w); return near(s * w / 3, f(c.is, 0)); }
        else if (c.type === 'root') return Math.abs(f(c.of, f(c.at, 0))) < 1e-3;
        else if (c.type === 'equal') { if (!near(f(c.of, p), f(c.is, p))) return false; }
        else return null;
        seen++;
      } catch (e) { if (/غير معرف|غير مفهوم|ناقص/.test(e.message) && !/رياضياً/.test(e.message)) throw e; }
    }
    return seen ? true : null;
  }
  return { parse, run, reduce, tex, fmt, ntex, exact, walk, range, cell, colL, colN, evalWith, check, F };
})();
if (typeof module !== 'undefined') module.exports = Engine;
