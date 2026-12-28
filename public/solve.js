/* الحاسبة: أي معادلة أو نظام معادلات أو نموذج LP/IP يكتبه الطالب، تنحل بالكود خطوة خطوة بدون ذكاء اصطناعي. */
const Solve = (() => {
  const E = Engine, GK = { 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'Δ': 'Delta', 'ε': 'epsilon', 'η': 'eta', 'θ': 'theta', 'λ': 'lambda', 'μ': 'mu', 'µ': 'mu', 'ρ': 'rho', 'σ': 'sigma', 'Σ': 'Sigma', 'τ': 'tau', 'φ': 'phi', 'ω': 'omega' }, GW = new Set(Object.values(GK));
  const uid = () => 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const AR = { 'س': 'x', 'ص': 'y', 'ع': 'z', 'ن': 'n', 'م': 'm', 'ا': 'a', 'أ': 'a', 'ب': 'b', 'ج': 'c', 'د': 'd', 'ك': 'k', 'ل': 'l', 'ر': 'r', 'ت': 't', 'ف': 'f', 'ق': 'q', 'ه': 'h' }, AF = { 'جذر': 'sqrt', 'جا': 'sin', 'جتا': 'cos', 'ظا': 'tan', 'لو': 'log10', 'لط': 'ln' };
  /* نهاية القوس اللي يبدأ عند i */
  const close = (s, i, o = '(', c = ')') => { let d = 0; for (let k = i; k < s.length; k++) { if (s[k] === o) d++; else if (s[k] === c && !--d) return k; } return -1; };
  function latex(s) {
    if (!/[\\{}$]/.test(s)) return s; const keep = [];
    s = s.replace(/\$+/g, '').replace(/\\begin\{[^}]*\}(\{[^}]*\})?|\\end\{[^}]*\}/g, '\n').replace(/\\\\(\[[^\]]*\])?/g, '\n').replace(/&/g, '').replace(/\\(left|right|big|Big|bigg|Bigg|displaystyle|limits)(?![A-Za-z])/g, '').replace(/\\[,;:! ]|\\q?quad|~/g, ' ').replace(/\\([|{}%])/g, '$1').replace(/\\(bar|overline)\s*\{?\s*([A-Za-z])\s*\}?/g, '$2bar').replace(/\\hat\s*\{?\s*([A-Za-z])\s*\}?/g, '$1hat').replace(/\\(text|mathrm|mathit|mathbf|operatorname)\s*\{([^{}]*)\}/g, (_, a, w) => { keep.push(w.replace(/[^A-Za-z0-9]/g, '')); return `\u0001${keep.length - 1}\u0002`; });
    s = s.replace(/_\{([^{}]*)\}/g, (_, w) => '_' + w.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]).replace(/[^A-Za-z0-9]/g, ''));
    for (let g = 0; g < 200; g++) { const m = /\\[dt]?frac\s*/.exec(s); if (!m) break; let i = m.index + m[0].length, A = []; for (let k = 0; k < 2; k++) { while (s[i] === ' ') i++; if (s[i] === '{') { const e = close(s, i, '{', '}'); if (e < 0) return s; A.push(s.slice(i + 1, e)); i = e + 1; } else { const w = s[i] === '\\' ? /^\\[A-Za-z]+/.exec(s.slice(i))[0] : s[i]; A.push(w); i += w.length; } } s = s.slice(0, m.index) + `((${A[0]})/(${A[1]}))` + s.slice(i); }
    s = s.replace(/\\sqrt\s*\[([^\]]*)\]\s*\{/g, '\u0003$1\u0004{'); for (let m; m = /\u0003([^\u0004]*)\u0004\{/.exec(s);) { const i = m.index + m[0].length - 1, e = close(s, i, '{', '}'); if (e < 0) return s; s = s.slice(0, m.index) + `((${s.slice(i + 1, e)})^(1/(${m[1]})))` + s.slice(e + 1); }
    s = s.replace(/\\(times|cdot|ast)(?![A-Za-z])/g, '*').replace(/\\div(?![A-Za-z])/g, '/').replace(/\\(le|leq|leqslant)(?![A-Za-z])/g, '<=').replace(/\\(ge|geq|geqslant)(?![A-Za-z])/g, '>=').replace(/\\lvert|\\rvert|\\mid/g, '|');
    /* في LaTeX الحروف المتلاصقة ضرب: 2DS = 2·D·S. ونترك الاختصارات مثل MTBF */
    s = s.replace(/\\?[A-Za-z]+(?:_[A-Za-z0-9]+)?/g, w => w[0] === '\\' ? ` ${w.slice(1)} ` : /_/.test(w) ? (w.indexOf('_') > 1 && !/^[A-Z]{3,}_/.test(w) ? [...w.slice(0, w.indexOf('_') - 1)].join(' ') + ' ' + w.slice(w.indexOf('_') - 1) : w) : /^[A-Z]{3,}$/.test(w) || /^(max|min|integer|int|binary|and|or|bar|sqrt|exp|ln|log|sin|cos|tan|abs|pi)$/i.test(w) || /(bar|hat)$/.test(w) ? w : [...w].join(' '));
    return s.replace(/\u0001(\d+)\u0002/g, (_, i) => ` ${keep[i]} `);
  }
  const FN = 'sqrt|exp|ln|log10|sind|cosd|tand|asin|acos|atan|sin|cos|tan|abs';
  function clean(t) {
    let s = latex(String(t || '').normalize('NFC').replace(/[\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069]/g, '')).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[₀-₉]/g, d => '₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/٫/g, '.').replace(/[،]/g, ',').replace(/؛/g, ';').replace(/[\u00a0\u2000-\u200b]/g, ' ');
    s = s.replace(/([A-Za-z])[\u0304\u0305]/g, '$1bar').replace(/([A-Za-z])\u0302/g, '$1hat').replace(/ȳ/g, 'ybar').replace(/ā/g, 'abar').replace(/ŷ/g, 'yhat').replace(/[′’']/g, 'prime').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+/g, m => '^(' + [...m].map(c => c === 'ⁿ' ? 'n' : c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') + ')').replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)').replace(/π/g, ' pi ').replace(/∞/g, 'inf');
    s = s.replace(/([A-Za-z0-9)])(?=[α-ωΔΣµ])/g, '$1*').replace(/([α-ωΔΣµ])(?=[A-Za-zα-ωΔΣµ])/g, '$1*').replace(/[α-ωΔΣµ]/g, c => GK[c] || c);
    s = s.replace(/[\u0621-\u064a]+/g, w => AF[w] ? ` ${AF[w]} ` : w.length === 1 && AR[w] ? ` ${AR[w]} ` : w);
    s = s.replace(/[×·∙⋅∗]/g, '*').replace(/[÷∕⁄]/g, '/').replace(/[−–—]/g, '-').replace(/≤|=<|⩽/g, '<=').replace(/≥|=>|⩾/g, '>=').replace(/={2,}/g, '=').replace(/\*\*/g, '^').replace(/[{[]/g, '(').replace(/[}\]]/g, ')').replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    s = s.split('\n').map(l => l.replace(/^[^:=<>+*/^()\d]*:\s*/, m => /[A-Za-z\u0600-\u06ff]/.test(m) && !/^\s*(max|min)/i.test(m) ? '' : m).replace(/^\s*(solve|find|calculate|evaluate|حل|احسب)\s+(?=\S*[\d(=])/i, '').replace(/[.?؟!]\s*$/, m => m[0] === '!' ? m : '')).join('\n');
    s = s.replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([A-Za-z0-9_.]+)/g, 'sqrt($1)').replace(/\blog\s*\(/gi, 'log10(').replace(/\blog\s+(?=[A-Za-z0-9])/gi, 'log10 ');
    /* log بأساس ثاني */
    for (let m; m = /\blog_?\(?((?!10\b)\d+(?:\.\d+)?)\)?\s*\(/i.exec(s);) { if (/^log10/i.test(m[0])) break; const i = m.index + m[0].length - 1, e = close(s, i); if (e < 0) break; s = s.slice(0, m.index) + `(ln(${s.slice(i + 1, e)})/ln(${m[1]}))` + s.slice(e + 1); }
    s = s.replace(/\blog_10\b/gi, 'log10').replace(/\b(ln|sin|cos|tan|log)([xyt])\b/g, (_, f, v) => `${f === 'log' ? 'log10' : f}(${v})`).replace(new RegExp(`\\b(${FN})\\s+(\\d*\\.?\\d*\\s?[A-Za-z_]\\w*|\\d+\\.?\\d*)(?!\\s*\\()`, 'g'), '$1($2)').replace(new RegExp(`\\b(${FN})\\s+\\(`, 'g'), '$1(').replace(new RegExp(`\\b(sin|cos|tan|ln)\\^\\(?(\\d+)\\)?\\s*\\(`, 'g'), (_, f, k) => `\u0005${k}\u0006${f}(`);
    for (let m; m = /\u0005(\d+)\u0006([a-z]+)\(/.exec(s);) { const i = m.index + m[0].length - 1, e = close(s, i); if (e < 0) break; s = s.slice(0, m.index) + `(${m[2]}${s.slice(i, e + 1)})^${m[1]}` + s.slice(e + 1); }
    s = s.replace(/(\d)e(?=\s*\^)/g, '$1*e').replace(/\be\s*\^\s*\(/g, 'exp(').replace(/\be\s*\^\s*(-?\d*\.?\d*[A-Za-z_][A-Za-z0-9_]*|-?\d+\.?\d*)/g, 'exp($1)');
    s = s.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)');
    /* القيمة المطلقة |…| */
    if (s.includes('|')) { let o = '', d = 0; for (let i = 0; i < s.length; i++) { if (s[i] !== '|') { o += s[i]; continue; } const pr = o.trimEnd().slice(-1); if (d && !/[-+*/^(=<>,\n]/.test(pr)) { o += ')'; d--; } else { o += (/[A-Za-z0-9)]/.test(pr) ? '*' : '') + 'abs('; d++; } } s = o; }
    /* المضروب */
    for (let g = 0; g < 50; g++) { const i = s.search(/[A-Za-z0-9_)]\s*!/); if (i < 0) break; const x = s.indexOf('!', i); let b = i; if (s[i] === ')') { let d = 0; for (b = i; b >= 0; b--) { if (s[b] === ')') d++; else if (s[b] === '(' && !--d) break; } if (b < 0) break; while (b > 0 && /[A-Za-z0-9_]/.test(s[b - 1])) b--; } else while (b > 0 && /[A-Za-z0-9_.]/.test(s[b - 1])) b--; s = s.slice(0, b) + `fact(${s.slice(b, i + 1)})` + s.slice(x + 1); }
    s = s.replace(/\b(\d+)\s*C\s*(\d+)\b/g, 'nCr($1,$2)').replace(/\b(\d+)\s*P\s*(\d+)\b(?!\s*=)/g, 'nPr($1,$2)').replace(/([A-Za-z]\w*)\s*\*(?=\s*(=|<|>|$|\n))/g, '$1star');
    /* e وحدها هي 2.718، إلا إذا كانت هي المطلوب */
    if (/(?<![A-Za-z0-9_.])e(?![A-Za-z0-9_(])/.test(s) && !/(^|[\n;,=])\s*e\s*(=|$|\n|;)/.test(s)) s = s.replace(/(?<![A-Za-z0-9_.])e(?![A-Za-z0-9_(])/g, 'exp(1)').replace(/(\d)e(?![A-Za-z0-9_(+-])/g, '$1*exp(1)');
    return s;
  }
  /* أسماء زي mx ممكن يقصد فيها m×x */
  const KNOWN = /^(MTBF|MTTR|EOQ|EPQ|ROP|USL|LSL|UCL|LCL|TC|FC|VC|SS|MS|SSE|SST|SSR|MSE|OEE|NPV|IRR|ROI|KE|PE|Cp|Cpk|Cm|Ao|Ai|xbar|ybar|xhat|yhat|phat|Lq|Wq|Ls|Ws)$/;
  function glued(text) { if (isModel(text)) return []; try { return names(text).filter(n => /^[A-Za-z]{2,3}$/.test(n) && !GW.has(n) && !KNOWN.test(n) && !/^(.)\1+$/.test(n) && !/(bar|hat)$/.test(n)); } catch { return []; } }
  const unglue = (text, n) => clean(text).replace(new RegExp(`(?<![A-Za-z_])${n}(?![A-Za-z0-9_])`, 'g'), [...n].join('*'));
  const symOf = n => { let q; if ((q = /^(.+)star$/.exec(n))) return symOf(q[1]) + '^{*}'; if ((q = /^(.+?)(prime)+$/.exec(n))) return symOf(q[1]) + "'"; if ((q = /^([A-Za-z])(bar|hat)(.*)$/.exec(n))) return `\\${q[2]}{${q[1]}}` + (q[3] ? `_{${q[3].replace(/_/g, '')}}` : ''); if ((q = /^(.+)_r(\d)$/.exec(n))) return symOf(q[1]).replace(/^(.*?)(_\{(.*)\})?$/, (_, a, b, c) => `${a}_{${c ? c + ',' : ''}(${q[2]})}`); const m = /^([A-Za-z]+?)_?(\d+)$/.exec(n) || /^([A-Za-z]+)_([A-Za-z0-9]+)$/.exec(n), b = s => GW.has(s) ? '\\' + s : s.length > 1 ? `\\mathit{${s}}` : s; return m ? `${b(m[1])}_{${m[2]}}` : b(n.replace(/_/g, '')); };
  const isModel = t => /^\s*(max|min)(imi[sz]e)?\b/i.test(clean(t));
  const ids = n => { const s = []; E.walk(n, x => { if (x.t === 's' && !s.includes(x.id)) s.push(x.id); }); return s; };
  const count = (n, u) => { let k = 0; E.walk(n, x => { if (x.t === 's' && x.id === u) k++; }); return k; };
  const lines = t => clean(t).split(/[;\n]|,(?=[^,()]*[=<>])/).map(s => s.trim()).filter(Boolean);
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
  const fn = (f, ...a) => ({ t: 'f', f, a }), PI = { t: 'n', v: Math.PI, tex: '\\pi' }, sub = (a, b) => ({ t: '+', a: [a, b], s: [1, -1] }), neg = a => a.t === 'n' ? N(-a.v) : { t: 'neg', a: [a] };
  const INV = { sqrt: [R => [{ t: '^', a: [R, N(2)] }], 'نربّع الطرفين عشان يروح الجذر.'], abs: [R => [R, neg(R)], 'القيمة المطلقة لها احتمالين: اللي داخلها يساوي الرقم أو سالبه.'], exp: [R => [fn('ln', R)], 'ناخذ ln للطرفين عشان ينزل الأس.'], ln: [R => [fn('exp', R)], 'نرفع e للطرفين عشان يروح ln.'], log10: [R => [{ t: '^', a: [N(10), R] }], 'نرفع 10 للطرفين عشان يروح log.'], normCdf: [R => [fn('normInv', R)], 'نبحث في جدول Z بالعكس: من الاحتمال إلى القيمة.'], normInv: [R => [fn('normCdf', R)], 'نرجع من قيمة Z إلى الاحتمال.'],
    sin: [R => [fn('asin', R), sub(PI, fn('asin', R))], 'ناخذ معكوس الجيب. الجيب له زاويتين في الدورة: θ و π - θ.', '2\\pi'], cos: [R => [fn('acos', R), sub({ t: '*', a: [N(2), PI] }, fn('acos', R))], 'ناخذ معكوس جيب التمام. له زاويتين في الدورة: θ و 2π - θ.', '2\\pi'], tan: [R => [fn('atan', R)], 'ناخذ معكوس الظل.', '\\pi'], sind: [R => [fn('asind', R), sub(N(180), fn('asind', R))], 'معكوس الجيب. الزاويتين: θ و 180 - θ.', '360^\\circ'], cosd: [R => [fn('acosd', R), sub(N(360), fn('acosd', R))], 'معكوس جيب التمام. الزاويتين: θ و 360 - θ.', '360^\\circ'], tand: [R => [fn('atand', R)], 'معكوس الظل.', '180^\\circ'], asin: [R => [fn('sin', R)], 'ناخذ sin للطرفين.'], acos: [R => [fn('cos', R)], 'ناخذ cos للطرفين.'], atan: [R => [fn('tan', R)], 'ناخذ tan للطرفين.'] };
  const evenP = e => e.t === 'n' && Number.isInteger(e.v) && e.v % 2 === 0, ratP = (e, vals) => { let v = null; try { v = evalAt(e, vals); } catch {} if (v == null) return null; for (let q = 1; q < 13; q++) { const p = v * q; if (Math.abs(p - Math.round(p)) < 1e-9) return [Math.round(p), q]; } return null; };

  /* نعزل المجهول إذا ظهر مرة وحدة: كل خطوة نعكس آخر عملية. ممكن يطلع أكثر من طرف (± أو قيمة مطلقة) */
  function isolate(l, r, u, vals = {}) {
    let T = l, B = [r]; const out = []; let per = null; if (count(r, u)) { T = r; B = [l]; }
    for (let k = 0; T.t !== 's'; k++) {
      if (k > 30) return null; const i = T.a.findIndex(x => count(x, u)), x = T.a[i]; let why, op;
      if (T.t === '+') { const pos = T.s[i] > 0, rest = T.a.map((a, j) => [a, T.s[j]]).filter((_, j) => j !== i); op = R => { if (pos) { for (const [a, s] of rest) R = add(R, a, -s); return [R]; } let Q = N(0); for (const [a, s] of rest) Q = s > 0 ? add(Q, a, 1) : Q.t === 'n' && Q.v === 0 ? neg(a) : add(Q, a, -1); return [R.t === '+' ? sub(Q, { ...R }) : R.t === 'n' && R.v === 0 ? Q : add(Q, R, -1)]; }; why = `ننقل $${rest.map(([a]) => tx(a)).join(',\\ ')}$ للطرف الثاني ونعكس الإشارة.`; }
      else if (T.t === '*') { const o = T.a.filter((_, j) => j !== i), q = o.length > 1 ? { t: '*', a: o } : o[0]; op = R => [div(R, q)]; why = `نقسم الطرفين على $${tx(q)}$.`; }
      else if (T.t === '/') { const o = T.a[1 - i]; op = i === 0 ? R => [mul(R, o)] : R => [div(o, R)]; why = i === 0 ? `نضرب الطرفين في $${tx(o)}$.` : 'المجهول في المقام، فنبدّل مكانه مع الطرف الثاني.'; }
      else if (T.t === '^' && i === 0) {
        const e = T.a[1], rp = ratP(e, vals), root = R => e.t === 'n' && e.v === 2 ? fn('sqrt', R) : { t: '^', a: [R, { t: '/', a: [N(1), e] }] };
        if (rp && rp[0] % 2 === 0 && rp[0]) { op = R => { const q = root(R); return [q, neg(q)]; }; why = e.t === 'n' && e.v === 2 ? 'ناخذ الجذر التربيعي للطرفين. له قيمتين: موجبة وسالبة.' : 'الأس زوجي، فالجذر له قيمتين: موجبة وسالبة.'; }
        else if (rp && rp[1] % 2 && Math.abs(rp[0]) % 2) { op = R => { let v = null; try { v = evalAt(R, vals); } catch {} return [v != null && v < 0 ? neg({ t: '^', a: [N(0) && (R.t === 'n' ? N(-R.v) : neg(R)), { t: '/', a: [N(1), e] }] }) : root(R)]; }; why = `نرفع الطرفين للأس $1/${tx(e)}$.`; }
        else { op = R => [root(R)]; why = `نرفع الطرفين للأس $1/\\left(${tx(e)}\\right)$.`; }
      }
      else if (T.t === '^') { const b = T.a[0]; op = R => [{ t: '/', a: [fn('ln', R), fn('ln', b)] }]; why = 'المجهول في الأس، فناخذ ln للطرفين ونقسم.'; }
      else if (T.t === 'neg') { op = R => [neg(R)]; why = 'نضرب الطرفين في -1.'; }
      else if (T.t === 'f' && INV[T.f]) { op = INV[T.f][0]; why = INV[T.f][1]; per ||= INV[T.f][2]; }
      else return null;
      B = B.flatMap(op); if (B.length > 4) return null; T = x; out.push({ latex: B.map(R => `${tx(T)} = ${tx(R)}`).join('\\quad\\text{or}\\quad '), why });
    }
    return { B, out, per };
  }
  const env = vals => ({ sym: id => { if (!(id in vals)) throw Error(id); return vals[id]; }, cell: () => { throw Error('x'); } });
  /* ---------- كسور دقيقة ---------- */
  const gcd = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
  const fr = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
  const F = { of: v => { v = +v.toPrecision(12); for (let d = 1; d <= 1000; d++) { const p = v * d; if (Math.abs(p - Math.round(p)) <= 3e-12 * Math.max(1, Math.abs(p)) && Math.abs(p) < 9e15 && (Math.round(p) || !v)) return fr(BigInt(Math.round(p)), BigInt(d)); } const [m, e] = v.toExponential(11).split('e'), k = +e - 11, i = BigInt(m.replace('.', '')); return k >= 0 ? fr(i * 10n ** BigInt(k)) : fr(i, 10n ** BigInt(-k)); }, add: (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d), sub: (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d), mul: (a, b) => fr(a.n * b.n, a.d * b.d), div: (a, b) => fr(a.n * b.d, a.d * b.n), cmp: (a, b) => { const x = a.n * b.d - b.n * a.d; return x > 0n ? 1 : x < 0n ? -1 : 0; }, num: a => Number(a.n) / Number(a.d), floor: a => { const q = a.n / a.d; return a.n < 0n && a.n % a.d ? q - 1n : q; }, int: a => a.d === 1n, s: a => a.d === 1n ? String(a.n) : a.d > 9999n ? E.fmt(F.num(a), 4) : `${a.n}⁄${a.d}` };
  const Z0 = fr(0n), I1 = fr(1n), frac = a => F.sub(a, fr(F.floor(a))), sgn = a => a.n > 0n ? 1 : a.n < 0n ? -1 : 0;

  const evalAt = (n, vals) => E.run(n, env(vals));
  /* حجم الحدود قبل ما تلغي بعضها، عشان نعرف كم الفرق المقبول */
  function mag(n, v) { if (n.t === '+') return n.a.reduce((s, x) => s + mag(x, v), 0); if (n.t === '*') return n.a.reduce((s, x) => s * mag(x, v), 1); if (n.t === '/') return mag(n.a[0], v) / Math.abs(evalAt(n.a[1], v)); if (n.t === 'neg') return mag(n.a[0], v); return Math.abs(evalAt(n, v)); }
  /* نسخة سريعة للبحث عن الجذور: نفس الحساب بدون تقريب العرض، وترجع NaN بدل الخطأ */
  function quick(n, vals, u) {
    if (n.t === 'n') { const v = n.v; return () => v; } if (n.t === 's') { if (n.id === u) return x => x; const v = vals[n.id]; return () => v; } const a = n.a.map(x => quick(x, vals, u)), s = n.s;
    if (n.t === '+') return x => { let r = 0; for (let i = 0; i < a.length; i++) r += s[i] * a[i](x); return r; }; if (n.t === '*') return x => { let r = 1; for (let i = 0; i < a.length; i++) r *= a[i](x); return r; };
    if (n.t === '/') return x => { const d = a[1](x); return d === 0 ? NaN : a[0](x) / d; }; if (n.t === '^') return x => a[0](x) ** a[1](x); if (n.t === 'neg') return x => -a[0](x); const F1 = E.F[n.f]?.[0]; return x => { try { return F1(...a.map(g => g(x))); } catch { return NaN; } };
  }
  /* حجم الحدود قبل ما تلغي بعضها، عشان نعرف متى الفرق صفر فعلاً */
  function quickMag(n, vals, u) {
    const q = quick(n, vals, u); if (!n.a || (n.t !== '+' && n.t !== '*' && n.t !== '/' && n.t !== 'neg')) return x => Math.abs(q(x)); const a = n.a.map(y => quickMag(y, vals, u));
    if (n.t === '+') return x => { let r = 0; for (const h of a) r += h(x); return r; }; if (n.t === '*') return x => { let r = 1; for (const h of a) r *= h(x); return r; }; if (n.t === 'neg') return a[0]; const d = quick(n.a[1], vals, u); return x => a[0](x) / Math.abs(d(x));
  }
  const num = v => +(+v).toPrecision(12);
  const uses = (n, re) => { let k = false; E.walk(n, x => { if (x.t === 'f' && re.test(x.f)) k = true; }); return k; };
  const swap = (n, u, R) => n.t === 's' ? n.id === u ? R : n : n.a ? { ...n, a: n.a.map(x => swap(x, u, R)) } : n;

  /* ---------- قراءة المعادلات ---------- */
  function parse(text) {
    const L = lines(text); if (!L.length) throw Error('اكتب معادلة أول');
    const pr = (s, l) => { if (!s.trim()) throw Error(`«${l}» ناقصها طرف`); if (/[\u0600-\u06ff]/.test(s)) throw Error(`«${l}» فيها كلمات عربية. اكتب المتغيرات بحروف مثل x أو س`); try { return E.parse(s); } catch (e) { throw say(e, l); } };
    return L.map(l => {
      if (/[<>]/.test(l)) { const p = l.split(/(<=|>=|<|>)/).map(s => s.trim()); if (p.length > 5 || (p.length === 5 && p[1][0] !== p[3][0])) throw Error(`ما فهمنا المتباينة «${l}»`); const t = [], o = []; p.forEach((s, i) => i % 2 ? o.push(s) : t.push(pr(s, l))); return { src: l, ineq: t, ops: o }; }
      const p = l.split('='); if (p.length > 2) { return p.slice(1).map((s, i) => ({ src: `${p[i].trim()} = ${s.trim()}`, l: pr(p[i], l), r: pr(s, l) })); }
      return p.length === 2 ? { src: l, l: pr(p[0], l), r: pr(p[1], l) } : { src: l, r: pr(p[0], l) };
    }).flat();
  }
  function names(text) { if (isModel(text)) return []; const s = []; for (const q of parse(text)) for (const n of q.ineq || [q.l, q.r]) if (n) for (const i of ids(n)) if (!s.includes(i)) s.push(i); return s; }
  /* هل نقدر نقترح الحاسبة على نص كتبه الطالب؟ */
  function looks(t) { if (/[\u0600-\u06ff]{2,}/.test(String(t).replace(/جذر|جا|جتا|ظا|لو|لط/g, ''))) return null; const c = clean(t).trim(); if (!c || /[\u0600-\u06ff]/.test(c)) return null; if (isModel(c)) { try { model(c); return 'model'; } catch { return null; } } if (!/[=+*/^<>]|sqrt/.test(c) || /[A-Za-z]{9,}|[?]|\b(the|and|is|of|find|what|how|with|for)\b/i.test(c)) return null; try { return names(c).length <= 14 ? 'eq' : null; } catch { return null; } }

  /* ---------- كل الجذور الحقيقية ---------- */
  /* كثيرة حدود: معاملاتها بكسور دقيقة من الفروق المحدودة */
  const bent = (...T) => T.some(n => n && uses(n, /^(abs|if|min|max|floor|ceil|round|fact|nCr|nPr)$/));
  function polyOf(f) {
    try {
      const y = []; for (let k = 0; k < 12; k++) y.push(f(k)); const s = Math.max(...y.map(Math.abs)); if (!isFinite(s) || s > 1e14) return null;
      let D = y.map(F.of); const df = []; for (let k = 0; k < 12; k++) { df.push(D[0]); D = D.slice(1).map((v, i) => F.sub(v, D[i])); } let d = 11; while (d > 0 && !df[d].n) d--;
      let c = null; if (d <= 8) { c = [Z0]; let b = [I1]; for (let k = 0; k <= d; k++) { b.forEach((v, i) => c[i] = F.add(c[i] || Z0, F.mul(v, df[k]))); const q = Array(b.length + 1).fill(Z0); b.forEach((v, i) => { q[i + 1] = F.add(q[i + 1], F.div(v, fr(BigInt(k + 1)))); q[i] = F.add(q[i], F.mul(v, fr(BigInt(-k), BigInt(k + 1)))); }); b = q; } const g = x => c.reduceRight((s, v) => s * x + F.num(v), 0); if (![-6.5, -2, .37, 3.3, 15, -61.7, 137.3].every(x => { const a = f(x), b2 = g(x); return Math.abs(a - b2) <= 1e-9 * Math.max(c.reduce((q, v, i) => q + Math.abs(F.num(v) * x ** i), 0), Math.abs(a), 1e-300); })) c = null; }
      if (c) { while (c.length > 1 && !c.at(-1).n) c.pop(); const a = c.map(F.num); if (a.length > 1 || a[0]) return { d: a.length - 1, a, fr: c }; return { d: 0, a, fr: c }; }
    } catch {}
    /* أرقام كسرية غير مرتبة: خطية أو تربيعية بالأعداد العشرية */
    try { const y = [-2, -1, 0, 1, 2, 3, 5].map(f), s = Math.max(...y.map(Math.abs), 1e-300), c = y[2], a = (y[3] + y[1]) / 2 - c, b = (y[3] - y[1]) / 2; if (!y.every(isFinite)) return null; if ([[-2, 0], [2, 4], [3, 5], [5, 6]].some(([x, i]) => Math.abs(a * x * x + b * x + c - y[i]) > 1e-10 * s)) return null; if ([-61.7, 137.3, .37].some(x => { const v = f(x), w = a * x * x + b * x + c; return !(Math.abs(v - w) <= 1e-9 * Math.max(Math.abs(a * x * x) + Math.abs(b * x) + Math.abs(c), Math.abs(v))); })) return null; const z = v => Math.abs(v) < 1e-12 * s ? 0 : num(v), o = [num(c), z(b), z(a)]; while (o.length > 1 && !o.at(-1)) o.pop(); return { d: o.length - 1, a: o }; } catch { return null; }
  }
  /* نقرّب الجذر إلى أقرب كسر بسيط إذا كان أدق منه */
  function polyRoots(a) { const g = x => a.reduceRight((s, v) => s * x + v, 0), m = x => a.reduce((s, v, i) => s + Math.abs(v * x ** i), 0); return polyRaw(a).map(x => { for (let q = 1; q <= 60; q++) { const c = Math.round(x * q) / q; if (Math.abs(c - x) <= 1e-6 * Math.max(1, Math.abs(x)) && Math.abs(g(c)) <= 4e-15 * m(c) + 0) return c; } return x; }); }
  function polyRaw(a) {
    while (a.length > 1 && !a.at(-1)) a = a.slice(0, -1); const n = a.length - 1; if (n < 1) return []; if (n === 1) return [-a[0] / a[1]];
    const g = x => a.reduceRight((s, v) => s * x + v, 0), m = x => a.reduce((s, v, i) => s + Math.abs(v * x ** i), 0); if (n === 2) { const [c, b, k] = a, D = b * b - 4 * k * c, e = 1e-13 * (b * b + Math.abs(4 * k * c)); if (D < -e) return []; if (Math.abs(D) <= e) return [-b / (2 * k)]; const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(D)) / 2; return [q / k, q ? c / q : 0].sort((x, y) => x - y); }
    const R = 1 + Math.max(...a.slice(0, -1).map(v => Math.abs(v / a.at(-1)))), P = [-R, ...polyRaw(a.slice(1).map((v, i) => v * (i + 1))), R], out = [], put = x => { if (!out.some(y => Math.abs(x - y) <= 1e-6 * Math.max(1, Math.abs(x)))) out.push(x); };
    for (const x of P) if (Math.abs(g(x)) <= 1e-12 * m(x)) put(x); for (let i = 0; i < P.length - 1; i++) { let [l, h] = [P[i], P[i + 1]], L = g(l); if (Math.abs(L) <= 1e-12 * m(l) || Math.abs(g(h)) <= 1e-12 * m(h) || L * g(h) > 0) continue; for (let k = 0; k < 200; k++) { const c = (l + h) / 2, M = g(c); if (L * M <= 0) h = c; else { l = c; L = M; } } put((l + h) / 2); } return out.sort((x, y) => x - y);
  }
  let GRID = null; const grid = () => { if (GRID) return GRID; const X = [0]; for (let e = -9; e <= 9; e += .04) X.push(10 ** e, -(10 ** e)); for (let x = -40; x <= 40; x += .0503) X.push(x); for (let x = 0; x <= 720; x += .49) X.push(x); return GRID = [...new Set(X)].sort((a, b) => a - b); };
  /* f: الفرق بين الطرفين. sc: حجم الطرفين. ترجع الجذور والحدود اللي الدالة تنقطع عندها */
  function scan(f, sc, wantEdge) {
    const g = x => { try { const v = f(x); return isFinite(v) ? v : NaN; } catch { return NaN; } }, tol = x => { try { return 1e-9 * Math.max(sc(x), 1e-12); } catch { return 0; } }, R = [], ed = [], put = (A, x) => { if (A === R && isNaN(g(num(x)))) { if (wantEdge) put(ed, num(x)); return; } if (!A.some(y => Math.abs(x - y) <= 1e-7 * Math.max(1e-3, Math.abs(x)))) A.push(x); }, X = grid(), Y = X.map(g); let fin = 0, zero = 0; X.forEach((x, i) => { if (isNaN(Y[i]) || Math.abs(x) > 40 || Math.abs(x) < .01) return; fin++; if (Math.abs(Y[i]) <= 1e-11 * Math.max(sc(x), 1e-12)) zero++; }); if (fin && zero > fin * .95) return { R: [], ed: [], same: true };
    const snap = x => { for (const q of [1, 2, 3, 4, 5, 6, 8, 10, 12, 100, 1000]) { const c = Math.round(x * q) / q; if (Math.abs(c - x) <= 1e-7 * Math.max(1, Math.abs(x)) && Math.abs(g(c)) <= tol(c) * 1e-3) return c; } return x; };
    for (let i = 0; i < X.length && R.length < 60; i++) {
      const A = Y[i]; if (A === 0) { if (Y[i - 1] !== 0 && Y[i + 1] !== 0) put(R, X[i]); continue; } if (i === X.length - 1) break; const B = Y[i + 1];
      if (isNaN(A) !== isNaN(B)) { let l = X[i], h = X[i + 1]; const la = isNaN(A); for (let k = 0; k < 90; k++) { const m = (l + h) / 2; if (isNaN(g(m)) === la) l = m; else h = m; } const c = snap(la ? h : l), v = la ? h : l; if (wantEdge) put(ed, c); if (Math.abs(g(c)) <= tol(c)) put(R, c); else { const s = la ? B : A, w = g(v); if (w * s < 0) { let p = v, q = la ? X[i + 1] : X[i], W = w; for (let k = 0; k < 120; k++) { const m = (p + q) / 2, M = g(m); if (W * M <= 0) q = m; else { p = m; W = M; } } if (Math.abs(g((p + q) / 2)) <= tol(p) * 100) put(R, snap((p + q) / 2)); } } continue; }
      if (isNaN(A)) continue;
      if (A * B < 0) { let l = X[i], h = X[i + 1], L = A; for (let k = 0; k < 120; k++) { const m = (l + h) / 2, M = g(m); if (isNaN(M)) { if (wantEdge) put(ed, snap(m)); break; } if (L * M <= 0) h = m; else { l = m; L = M; } } const c = snap((l + h) / 2); if (Math.abs(g(c)) <= tol(c) * 100) put(R, c); else if (wantEdge) put(ed, c); }
      else if (i && !isNaN(Y[i - 1]) && Y[i - 1] * A > 0 && Math.abs(A) <= Math.abs(Y[i - 1]) && Math.abs(A) <= Math.abs(B)) { let l = X[i - 1], h = X[i + 1]; for (let k = 0; k < 110; k++) { const p = l + (h - l) * .381966, q = h - (h - l) * .381966; if (Math.abs(g(p)) < Math.abs(g(q))) h = q; else l = p; } const c = snap((l + h) / 2); if (Math.abs(g(c)) <= tol(c) * 1e-4) put(R, c); }
    }
    return { R: R.sort((a, b) => a - b), ed: ed.sort((a, b) => a - b) };
  }
  const None = (msg, o = {}) => Object.assign(Error(msg), { none: 1, ...o });

  function build(text, vals = {}, opts = {}) {
    if (isModel(text)) return lpLesson(text, opts);
    const Q = parse(text), all = names(text), V = {}, given = []; for (const n of all) { const v = Compile.num(vals[n]); if (v != null) { V[n] = v; given.push(n); } else if (vals[n] != null && String(vals[n]).trim() !== '') throw Error(`قيمة ${n} لازم تكون رقم`); }
    if (Q.length > 1) { const z = Q.find(q => !q.l && !q.ineq); if (z) throw Error(`السطر «${z.src || str(z.r)}» ما فيه علامة =. كمّله أو احذفه`); }
    if (Q.some(q => q.ineq)) return ineqLesson(text, Q, all, V, given, vals, opts);
    const o = { steps: [], consts: [], tables: [], answers: [], notes: [] }, used = new Set(all), gen = b => { let i = b, k = 2; while (used.has(i)) i = b + '_' + k++; used.add(i); return i; }, eqs = Q.map((q, i) => ({ ...q, i, src0: q }));
    const free = new Set(all.filter(n => !(n in V))), phys = u => given.length > 0 && !/^[xyz]\d*$/.test(u), sols = []; let flag = null, numeric = false;
    const miss = (q, K) => [...new Set([q.l, q.r].filter(Boolean).flatMap(ids))].filter(n => !(n in K)), idOf = (u, S) => S.sfx ? u + S.sfx : u;
    /* expr بالمعرّفات الصحيحة لكل فرع */
    const ex = (n, S) => str(n, S.map);
    const calc = (S, u, expr, title, why, extra = {}) => { const id = idOf(u, S); used.add(id); o.steps.push({ kind: 'calc', id, sym: symOf(id), title, why, expr, ...extra }); S.map = { ...S.map, [u]: id }; return id; };
    const konst = (sym, v, name, source) => { const id = gen('k' + sym); o.consts.push({ id, sym, value: v, name, source }); return id; };

    function run(todo, S, deep = 0) {
      if (deep > 14) throw Error('المعادلات متداخلة كثير. قسّمها');
      for (;;) {
        if (!todo.length) { if (S.later?.length) { const d = S.later.at(-1); S = { ...S, later: S.later.slice(0, -1) }; todo = [d]; } else { sols.push(S); return; } }
        const q = todo.find(q => miss(q, S.known).length <= 1); if (!q) break; todo = todo.filter(x => x !== q); const [u] = miss(q, S.known);
        if (!u) {
          if (!q.l) { const id = gen('R'); o.steps.push({ kind: 'calc', id, sym: 'R', title: 'نحسب المقدار', why: 'نبدأ بالأقواس، ثم الأسس، ثم الضرب والقسمة، ثم الجمع والطرح.', expr: ex(q.r, S) }); o.answers.push([id, 'الناتج']); evalAt(q.r, S.known); continue; }
          let a, b; try { a = evalAt(q.l, S.known); b = evalAt(q.r, S.known); } catch { throw None(`القيم تخلي «${q.src}» غير معرّفة`); } if (a !== b && Math.abs(a - b) > 1e-6 * (mag(q.l, S.known) + mag(q.r, S.known))) { if (!free.size) { flag = 'cmp'; continue; } throw None(`القيم ما تحقق «${q.src}»`); } continue;
        }
        if (!q.l) throw Error(`اكتب قيمة ${u}، لأن هذا مقدار وما فيه علامة =`);
        const got = one(q, u, S); if (got.length === 1) { S = got[0]; continue; }
        let ok = 0, last; for (const s of got) { const n = o.steps.length; try { run(todo, s, deep + 1); ok++; } catch (e) { if (!e.none) throw e; last = e; o.steps.length = n; } } if (!ok) throw last; return;
      }
      const U = [...new Set(todo.flatMap(q => miss(q, S.known)))], L = todo.map(q => linear(q, U, S));
      if (todo.length < U.length) throw Error(`عندك ${U.length} مجاهيل (${U.join('، ')}) و${todo.length === 1 ? 'معادلة وحدة' : todo.length === 2 ? 'معادلتين' : todo.length + ' معادلات'}. اكتب قيمة ${U.length - todo.length > 1 ? U.length - todo.length + ' منها' : 'واحد منها'} أو أضف معادلة`);
      if (L.every(Boolean)) { const rest = gauss(todo, L, U, S); return run(rest.todo, rest.S, deep + 1); }
      /* غير خطية: تعويض */
      let best = null; for (const q of todo) for (const u of miss(q, S.known)) { if (count(q.l, u) + count(q.r, u) !== 1) continue; const iso = isolate(q.l, q.r, u, S.known); if (!iso || iso.per || iso.B.length > 2) continue; const w = iso.B.length * 100 + iso.out.length * 10 + str(iso.B[0]).length + (linear(q, U, S) ? 0 : 40); if (!best || w < best.w) best = { q, u, iso, w }; }
      if (best) {
        const { q, u, iso } = best, rest = todo.filter(x => x !== q); if (iso.out.length) o.steps.push({ kind: 'derive', title: `نخلي ${u} لحاله في «${q.src}»`, why: 'المعادلات فيها ضرب أو أسس، فنستخدم التعويض: نعزل مجهول ونحطه في الباقي.', lines: [{ latex: `${tx(q.l)} = ${tx(q.r)}`, why: 'نبدأ بأسهل معادلة.' }, ...iso.out] });
        let ok = 0, last; for (const B of iso.B) { const nq = rest.map(x => { const l = swap(x.l, u, B), r = swap(x.r, u, B); return { ...x, l, r, src: `${str(l)} = ${str(r)}` }; }), n = o.steps.length; o.steps.push({ kind: 'derive', title: `نعوّض ${u} في ${rest.length > 1 ? 'الباقي' : 'المعادلة الثانية'}`, why: `كل ما نشوف ${u} نحط مكانه $${tx(B)}$.`, lines: nq.map((x, i) => ({ latex: `${tx(x.l)} = ${tx(x.r)}`, why: count(rest[i].l, u) + count(rest[i].r, u) ? 'بعد التعويض.' : 'هذي ما تتغير.' })) }); try { run(nq, { ...S, later: [...(S.later || []), { l: { t: 's', id: u }, r: B, src: `${u} = ${str(B)}`, i: q.i }], sfx: iso.B.length > 1 ? S.sfx + (S.sfx ? '' : '_r') + (iso.B.indexOf(B) + 1) : S.sfx }, deep + 1); ok++; } catch (e) { if (!e.none) throw e; last = e; o.steps.length = n; } } if (!ok) throw last; return;
      }
      newton(todo, U, S);
    }

    /* معادلة وحدة ومجهول واحد. ترجع قائمة حالات، وحدة لكل حل */
    function one(q, u, S) {
      const K = S.known, qa = quick(q.l, K, u), qb = quick(q.r, K, u), f = x => qa(x) - qb(x), ma = quickMag(q.l, K, u), mb = quickMag(q.r, K, u), sc = x => ma(x) + mb(x), M = x => { const m = { ...K, [u]: x }; return mag(q.l, m) + mag(q.r, m); }, good = x => { try { return isFinite(f(num(x))) && (Math.abs(f(x)) <= 1e-7 * Math.max(M(x), 1e-300) || f(x) === 0); } catch { return false; } };
      const cl = count(q.l, u), cr = count(q.r, u), s = symOf(u), orig = { latex: `${tx(q.l)} = ${tx(q.r)}`, why: 'المعادلة الأصلية.' }, st = o.steps;
      if ((q.l.t === 's' && q.l.id === u && !cr) || (q.r.t === 's' && q.r.id === u && !cl)) { const e = cr ? q.l : q.r; let v; try { v = evalAt(e, K); } catch { throw None(`ما نقدر نحسب ${u}: ${/صفر/.test(tryMsg(() => evalAt(e, K))) ? 'فيه قسمة على صفر' : 'العملية غير معرّفة بهذي الأرقام'}`); } const T = { ...S, known: { ...K, [u]: v } }; calc(T, u, ex(e, S), `نحسب ${u}`, 'المجهول لحاله في طرف، فنعوّض ونحسب مباشرة.'); return [T]; }
      const po = bent(q.l, q.r) ? null : polyOf(f), per = period(q, u, f), whole = !po && inFact(q, u), sn = po ? null : whole ? { R: Array.from({ length: 171 }, (_, i) => i).filter(i => { const v = f(i); return isFinite(v) && Math.abs(v) <= 1e-9 * sc(i); }) } : scan(f, sc), same = !po && sn.same, raw = po ? po.d ? polyRoots(po.a) : [] : per ? sn.R.filter(x => x >= -1e-9 && x < per.v - 1e-7) : sn.R;
      if (po && po.d === 0) { const inf = Math.abs(po.a[0]) < 1e-12 * Math.max(1, Math.abs(tryNum(() => evalAt(q.l, { ...K, [u]: 0 })))); st.push({ kind: 'derive', title: 'نجمع الحدود المتشابهة', why: `ننقل كل شي لطرف واحد.`, lines: [orig, { latex: `${E.ntex(num(po.a[0]))} = 0`, why: `كل حدود ${u} راحت مع بعض.` }] }); throw None(inf ? `المعادلة صحيحة دايماً، فأي قيمة لـ ${u} حل لها (عدد لا نهائي من الحلول)` : `وصلنا إلى معادلة تقول إن ${E.fmt(num(po.a[0]))} يساوي صفر، وهذا مستحيل، فالمعادلة ما لها حل`, { inf, keep: 1 }); }
      if (same) { st.push({ kind: 'derive', title: 'نقارن الطرفين', why: 'جربنا قيم كثيرة والطرفين دايماً متساويين.', lines: [orig] }); throw None(`المعادلة متطابقة، فأي قيمة لـ ${u} حل لها (عدد لا نهائي من الحلول)`, { inf: true, keep: 1 }); }
      /* حالات الحل: نحسب كل قيمة بتعبيرها، ونستبعد اللي ما يحقق */
      const emit = (C, extra = '') => {
        let C2 = C.filter(c => good(c.v)).filter((c, i, a) => a.findIndex(d => Math.abs(d.v - c.v) <= 1e-9 * Math.max(1e-6, Math.abs(c.v))) === i); const bad = C.filter(c => !good(c.v)); if (bad.length) o.notes.push(`القيمة ${bad.map(c => E.fmt(num(c.v))).join('، ')} طلعت من الخطوات بس ما تحقق المعادلة الأصلية، فاستبعدناها.`);
        if (phys(u) && C2.some(c => c.v > 0) && C2.some(c => c.v < 0)) { o.notes.push(`رياضياً فيه حل سالب (${C2.filter(c => c.v < 0).map(c => E.fmt(num(c.v))).join('، ')})، واخترنا الموجب لأن ${u} كمية.`); C2 = C2.filter(c => c.v > 0); }
        return C2.map((c, i) => { const T = { ...S, known: { ...K, [u]: c.v }, sfx: C2.length > 1 ? S.sfx + (S.sfx ? '' : '_r') + (i + 1) : S.sfx }; const id = idOf(u, T); if (c.konst) { used.add(id); o.consts.push({ id, sym: symOf(id), value: num(c.v), name: `الحل ${C2.length > 1 ? i + 1 : ''}`.trim(), source: c.konst }); T.map = { ...S.map, [u]: id }; } else calc(T, u, c.expr, C2.length > 1 ? `الحل ${i + 1}: ${u}` : `نحسب ${u}`, c.why || 'الآن نعوّض بالأرقام.'); return T; });
      };
      const covers = C => raw.every(r => C.some(c => Math.abs(c.v - r) <= 1e-5 * Math.max(1e-3, Math.abs(r))));
      /* 1) عزل مباشر */
      if (cl + cr === 1) {
        const iso = isolate(q.l, q.r, u, K);
        if (iso) { const C = iso.B.map((R, i) => { try { return { v: evalAt(R, K), expr: ex(R, S), why: iso.B.length > 1 ? i ? 'الاحتمال الثاني.' : 'الاحتمال الأول.' : undefined }; } catch { return null; } }).filter(Boolean); const D = () => st.push({ kind: 'derive', title: `نخلي ${u} لحاله`, why: 'نعكس العمليات وحدة وحدة. اللي نسويه في طرف نسويه في الثاني.', lines: [orig, ...iso.out] });
          if (C.some(c => good(c.v)) && (iso.per || covers(C))) { D(); if (iso.per) o.notes.push(`هذي الحلول الأساسية. الزاوية تتكرر كل $${iso.per}$، فكل دورة تعطي حلول جديدة.`); return emit(C); }
          if (!raw.length) { D(); if (C.length) { const c = C[0], id = gen(u + 'c'); st.push({ kind: 'calc', id, sym: `${s}`, title: 'القيمة اللي طلعت', why: 'لازم نجربها في المعادلة الأصلية قبل ما نعتمدها.', expr: c.expr }); throw None(`القيمة ${E.fmt(num(c.v))} ما تحقق المعادلة الأصلية، فالمعادلة ما لها حل حقيقي`, { keep: 1 }); } throw None('وصلنا لعملية غير معرّفة (جذر أو لوغاريتم لرقم سالب، أو قسمة على صفر)، فالمعادلة ما لها حل حقيقي', { keep: 1 }); } }
      }
      /* 2) كثيرة حدود، مباشرة أو بعد التخلص من المقامات أو الجذر */
      const byPoly = (p, pre) => { const r = polySteps(p, u, S, pre, emit); return r; };
      if (po) return byPoly(po, [orig]);
      const den = denoms(q, u); if (den.length) { const D = x => den.reduce((p, d) => p * evalAt(d, { ...K, [u]: x }), 1), h = x => { try { return f(x) * D(x); } catch { const e = 1e-4, a = f(x + e) * D(x + e), b = f(x - e) * D(x - e); return Math.round((a + b) / 2 * 1e6) / 1e6; } }, p = polyOf(h); if (p && p.d) { const c = p.d && polyRoots(p.a); if (covers(c.map(v => ({ v })))) return byPoly(p, [orig, { latex: `\\times\\ ${den.map(d => `\\left(${tx(d)}\\right)`).join('')}`, why: `نضرب الطرفين في المقامات اللي فيها ${u} عشان نتخلص منها.` }]); } }
      const rt = radical(q, u, K); if (rt) { const p = polyOf(rt.h); if (p && p.d && covers(polyRoots(p.a).map(v => ({ v })))) return byPoly(p, [orig, { latex: `${tx(rt.node)} = ${rt.rhs}`, why: 'نخلي الجذر لحاله في طرف.' }, { latex: `${tx(rt.node.a[0])} = \\left(${rt.rhs}\\right)^2`, why: 'نربّع الطرفين. التربيع ممكن يدخل حلول زايدة، فنتأكد في الآخر.' }]); }
      /* 3) أعداد صحيحة (المضروب والتوافيق): نجرب بالترتيب */
      if (whole) { const g = x => { const v = tryNum(() => evalAt(q.l, { ...K, [u]: x })), w = tryNum(() => evalAt(q.r, { ...K, [u]: x })); return `${E.ntex(num(v))} ${Math.abs(v - w) <= 1e-9 * sc(x) ? '=' : '\\ne'} ${E.ntex(num(w))}`; }, top = raw.length ? raw.at(-1) : 5; st.push({ kind: 'derive', title: `نجرب قيم ${u} بالترتيب`, why: `${u} لازم يكون عدد صحيح، فنجرب 0، 1، 2، … إلى ما يتساوى الطرفين.`, lines: [orig, ...Array.from({ length: Math.min(6, top + 1) }, (_, i) => top - Math.min(6, top + 1) + 1 + i).map(x => ({ latex: `${s} = ${x}:\\quad ${g(x)}`, why: raw.includes(x) ? 'تساوى الطرفين، فهذا الحل.' : 'ما تساوى الطرفين.' }))] }); if (!raw.length) throw None(`ما فيه عدد صحيح يحقق المعادلة`, { keep: 1 }); return emit(raw.map(v => ({ v, konst: 'من تجربة القيم' }))); }
      /* 4) عددي */
      if (!raw.length) { st.push({ kind: 'derive', title: 'نجهز المعادلة', why: 'ننقل كل شي لطرف واحد وندور على القيم اللي تخليه صفر.', lines: [orig] }); throw None(`فحصنا قيم ${u} من سالب مليار إلى مليار وما لقينا حل حقيقي`, { keep: 1 }); }
      numeric = true; const x0 = raw.find(r => r > 0) ?? raw[0], id = gen('Bis'), g = { t: '+', a: [q.l, q.r], s: [1, -1] }, [lo, hi] = bracket(f, x0), at = (c, k) => str(g, { ...S.map, [u]: `${id}.${c}${k}` });
      const ln = { kind: 'derive', title: 'نجهز المعادلة للحل العددي', why: `${u} ما ينعزل بخطوات عادية، فنستخدم طريقة التنصيف (Bisection).`, lines: [orig, { latex: `f(${s}) = ${tx(q.l)} - \\left(${tx(q.r)}\\right)`, why: 'نبي القيمة اللي تخلي الفرق صفر.' }] }; st.push(ln);
      if (lo != null) { o.tables.push({ id, title: 'Bisection', cols: ['n', 'a', 'b', 'm', 'f(a)', 'f(m)'], rows: Array.from({ length: 8 }, (_, i) => [String(i + 1), i ? '' : num(lo), i ? '' : num(hi), '', '', '']) });
        st.push({ kind: 'table', table: id, title: 'ننصّف الفترة', why: `f تغيّر إشارتها بين ${E.fmt(lo)} و${E.fmt(hi)}، فالحل بينهم. كل مرة ناخذ النص ونترك الجهة اللي ما فيها تغيّر.`, fills: Array.from({ length: 8 }, (_, i) => i + 1).flatMap(k => [...(k > 1 ? [{ cell: `B${k}`, expr: `if(${id}.E${k - 1}*${id}.F${k - 1}<=0,${id}.B${k - 1},${id}.D${k - 1})`, round: 5 }, { cell: `C${k}`, expr: `if(${id}.E${k - 1}*${id}.F${k - 1}<=0,${id}.D${k - 1},${id}.C${k - 1})`, round: 5 }] : []), { cell: `D${k}`, expr: `(${id}.B${k}+${id}.C${k})/2`, round: 5, ...(k === 1 ? { how: 'نص الفترة.' } : {}) }, { cell: `E${k}`, expr: at('B', k), round: 5 }, { cell: `F${k}`, expr: at('D', k), round: 5 }]) }); }
      if (raw.length > 12) o.notes.push(`المعادلة لها حلول كثيرة، وعرضنا أقرب 12 للصفر.`); if (per) o.notes.push(`هذي الحلول في دورة وحدة، وتتكرر كل $${per.tex}$.`);
      const pick = raw.length > 12 ? [...raw].sort((a, b) => Math.abs(a) - Math.abs(b)).slice(0, 12).sort((a, b) => a - b) : raw; return emit(pick.map(v => ({ v, konst: 'من تكرار التنصيف إلى آخر خانة' })));
    }
    const tryMsg = f => { try { f(); return ''; } catch (e) { return e.message; } }, tryNum = f => { try { return f(); } catch { return 0; } };
    function bracket(f, x) { const p = 10 ** Math.floor(Math.log10(Math.abs(x) || 1)); for (const w of [1, .1, .01, .001]) { const l = num(Math.floor(x / (p * w)) * p * w), h = num(l + p * w); try { const a = f(l), b = f(h); if (a * b < 0) { let ok = true; for (let k = 1; k < 20; k++) { const v = f(l + (h - l) * k / 20); if (!isFinite(v)) ok = false; } if (ok) return [l, h]; } } catch {} } return [null, null]; }
    function inFact(q, u) { let k = false; for (const n of [q.l, q.r]) E.walk(n, x => { if (x.t === 'f' && /^(fact|nCr|nPr)$/.test(x.f) && count(x, u)) k = true; }); return k; }
    function period(q, u, f) { const T = [q.l, q.r]; if (!T.some(n => uses(n, /^(sin|cos|tan)d?$/))) return null; for (const [v, tex] of T.some(n => uses(n, /d$/)) ? [[180, '180^\\circ'], [360, '360^\\circ']] : [[Math.PI, '\\pi'], [2 * Math.PI, '2\\pi']]) try { if ([.3, 1.1, 2.7, 4.4].every(x => Math.abs(f(x) - f(x + v)) < 1e-9 * Math.max(1, Math.abs(f(x))))) return { v, tex }; } catch {} return null; }
    function denoms(q, u) { const D = []; for (const n of [q.l, q.r]) E.walk(n, x => { if (x.t === '/' && count(x.a[1], u) && !D.some(d => str(d) === str(x.a[1]))) D.push(x.a[1]); }); return D.length <= 3 ? D : []; }
    /* A + B·√C = 0 */
    function radical(q, u, K) { let node = null, many = false; for (const n of [q.l, q.r]) E.walk(n, x => { if (x.t === 'f' && x.f === 'sqrt' && count(x, u)) { if (node) many = true; node = x; } }); if (!node || many) return null; const put = (n, v) => n === node ? N(v) : n.a ? { ...n, a: n.a.map(x => put(x, v)) } : n, g = (x, v) => { const m = { ...K, [u]: x }; return evalAt(put(q.l, v), m) - evalAt(put(q.r, v), m); }; try { for (const x of [.7, 2.3]) if (Math.abs(g(x, 5) - g(x, 0) - 5 * (g(x, 1) - g(x, 0))) > 1e-9 * Math.max(1, Math.abs(g(x, 5)))) return null; } catch { return null; }
      const pA = polyOf(x => g(x, 0)), pB = polyOf(x => g(x, 1) - g(x, 0)); if (!pA || !pB || pB.d) return null; return { node, rhs: polyTex(pA.a.map(v => num(-v / pB.a[0])), symOf(u)), h: x => { const A = g(x, 0), B = g(x, 1) - A; return B * B * evalAt(node.a[0], { ...K, [u]: x }) - A * A; } }; }
    function polyTex(a, s) { let r = ''; for (let i = a.length - 1; i >= 0; i--) { const v = a[i]; if (!v && a.length > 1) continue; const m = Math.abs(v), k = i && m === 1 ? '' : E.ntex(m); r += `${v < 0 ? '-' : r ? '+' : ''}${k}${i ? s + (i > 1 ? `^{${i}}` : '') : ''}`; } return r || '0'; }

    function polySteps(p, u, S, pre, emit) {
      const s = symOf(u), st = o.steps, a = p.a.map(num); if (a.at(-1) < 0) { a.forEach((v, i) => a[i] = v ? -v : 0); if (p.fr) p.fr = p.fr.map(v => fr(-v.n, v.d)); }
      const line = { latex: `${polyTex(a, s)} = 0`, why: 'ننقل كل شي لطرف واحد ونجمع المتشابه.' };
      if (p.d === 1) { st.push({ kind: 'derive', title: 'نجمع الحدود المتشابهة', why: `نجمع كل حدود ${u} في طرف والأرقام في الطرف الثاني.`, lines: [...pre, line, { latex: `${polyTex([0, a[1]], s)} = ${E.ntex(-a[0] || 0)}`, why: 'ننقل الثابت للطرف الثاني.' }] }); const b = konst('b', a[1], `معامل ${u}`, 'بعد التبسيط'), c = konst('c', a[0], 'الثابت', 'بعد التبسيط'), r = emit([{ v: -a[0] / a[1], expr: `-${c}/${b}`, why: 'نقسم على المعامل.' }]); if (!r.length) throw None('القيمة اللي طلعت تخلي مقام أو جذر غير معرّف في المعادلة الأصلية، فالمعادلة ما لها حل', { keep: 1 }); return r; }
      const C = [];
      if (p.d === 2) { st.push({ kind: 'derive', title: 'نرتبها كمعادلة تربيعية', why: 'المجهول مرفوع للأس 2، فنخلي الطرف الثاني صفر ونستخدم القانون العام.', lines: [...pre, line, { latex: `${s}=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}`, why: 'القانون العام.' }] }); quad(a, C, 'بعد التبسيط'); }
      else {
        st.push({ kind: 'derive', title: `معادلة من الدرجة ${p.d}`, why: 'ندور على جذر سهل، نقسم عليه، وتنزل الدرجة وحدة كل مرة.', lines: [...pre, line] }); let c = p.fr ? [...p.fr] : null, k = 0, cur = a;
        while (c && c.length > 3) { if (!c[0].n) { C.push({ v: 0, expr: '0', why: `كل الحدود فيها ${u}، فالصفر حل.` }); c = c.slice(1); o.notes.push(''); k++; continue; } const ev = x => c.reduceRight((q, v) => F.add(F.mul(q, x), v), Z0), rs = polyRoots(c.map(F.num)).map(F.of).filter(x => x.d <= 60n && !ev(x).n).sort((x, y) => Number(x.d - y.d) || Math.abs(F.num(x)) - Math.abs(F.num(y))); if (!rs.length) break; const r = rs[0], n = c.length - 1, id = gen('SD'); k++;
          o.tables.push({ id, title: `القسمة التركيبية على ${F.s(r)}`, cols: ['الجذر', ...Array.from({ length: n + 1 }, (_, i) => n - i > 1 ? `${u}^${n - i}` : n - i ? u : 'ثابت')], rows: [[F.num(r), ...c.map(F.num).reverse()], ['نضرب', ...Array(n + 1).fill('')], ['الناتج', ...Array(n + 1).fill('')]] }); const L = i => E.colL(i), fl = [{ cell: 'B3', expr: `${id}.B1`, how: 'أول رقم ينزل مثل ما هو.' }]; for (let i = 2; i <= n + 1; i++) fl.push({ cell: L(i) + '2', expr: `${id}.${L(i - 1)}3*${id}.A1`, ...(i === 2 ? { how: 'الناتج السابق × الجذر.' } : {}) }, { cell: L(i) + '3', expr: `${id}.${L(i)}1+${id}.${L(i)}2`, ...(i === 2 ? { how: 'نجمع العمود.' } : {}) });
          st.push({ kind: 'table', table: id, title: `${u} = ${F.s(r)} جذر، نقسم عليه`, why: `جربنا قواسم الثابت على المعامل الأول، و ${F.s(r)} يخلي المعادلة صفر. آخر رقم في القسمة لازم يطلع صفر.`, fills: fl }); if (!C.some(x => Math.abs(x.v - F.num(r)) < 1e-12)) C.push({ v: F.num(r), expr: `${id}.A1`, why: 'هذا الجذر اللي قسمنا عليه.' }); const q = [c[n]]; for (let i = n - 1; i > 0; i--) q.unshift(F.add(c[i], F.mul(q[0], r))); c = q; cur = c.map(F.num); }
        if (cur.length - 1 === 2) { st.push({ kind: 'derive', title: 'بقت معادلة تربيعية', why: 'المعاملات من آخر صف في القسمة.', lines: [{ latex: `${polyTex(cur.map(num), s)} = 0`, why: 'نحلها بالقانون العام.' }, { latex: `${s}=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}`, why: 'القانون العام.' }] }); quad(cur, C, 'من آخر قسمة'); }
        else if (cur.length - 1 > 2) { const rs = polyRoots(cur); if (rs.length) { numeric = true; o.notes.push('ما فيه جذر كسري سهل، فحسبنا الجذور عددياً إلى آخر خانة.'); rs.forEach(v => C.push({ v, konst: 'حل عددي بالتنصيف' })); } }
      }
      if (!C.length) { if (p.d === 2) { const [c0, b, k] = a, re = -b / (2 * k), im = Math.sqrt(4 * k * c0 - b * b) / (2 * Math.abs(k)); throw None(`المميز سالب، فما فيه حل حقيقي. الجذور المركبة: ${re ? E.fmt(num(re)) + ' ' : ''}± ${E.fmt(num(im))}i`, { keep: 1 }); } throw None('ما فيه جذور حقيقية', { keep: 1 }); }
      o.notes = o.notes.filter(Boolean); const r = emit(C.sort((x, y) => y.v - x.v)); if (!r.length) throw None('كل القيم اللي طلعت تخلي مقام أو جذر غير معرّف في المعادلة الأصلية، فالمعادلة ما لها حل', { keep: 1 }); return r;
      function quad(a, C, src) { const [c0, b0, a0] = a.map(num), A = konst('a', a0, `معامل ${u}²`, src), B = konst('b', b0, `معامل ${u}`, src), D0 = konst('c', c0, 'الثابت', src), D = gen('disc'), dv = b0 * b0 - 4 * a0 * c0, z = Math.abs(dv) <= 1e-12 * (b0 * b0 + Math.abs(4 * a0 * c0)); st.push({ kind: 'calc', id: D, sym: '\\Delta', title: 'المميز', why: 'يقول لنا كم حل: موجب حلين، صفر حل واحد، سالب ما فيه حل حقيقي.', expr: `${B}^2-4*${A}*${D0}` }); if (dv < 0 && !z) return; const q = z ? 0 : Math.sqrt(dv); C.push({ v: (-b0 + q) / (2 * a0), expr: z ? `-${B}/(2*${A})` : `(-${B}+sqrt(${D}))/(2*${A})`, why: z ? 'المميز صفر، فالحل واحد.' : 'ناخذ إشارة الجمع في القانون.' }); if (!z) C.push({ v: (-b0 - q) / (2 * a0), expr: `(-${B}-sqrt(${D}))/(2*${A})`, why: 'ناخذ إشارة الطرح.' }); }
    }

    /* ---------- نظام خطي: حذف جاوس ---------- */
    function linear(q, U, S) { const f = v => { const m = { ...S.known, ...v }; return evalAt(q.l, m) - evalAt(q.r, m); }, z = Object.fromEntries(U.map(u => [u, 0])); try { const c = f(z), a = U.map(u => { const d = f({ ...z, [u]: 1 }) - c; return Math.abs(d) < 1e-12 * Math.max(1, Math.abs(c)) ? 0 : num(d); }); for (const k of [1.7, -3.1, 11]) { const p = Object.fromEntries(U.map((u, i) => [u, k + i * .9 * (i % 2 ? -1 : 1)])), v = f(p), w = c + U.reduce((s, u, i) => s + a[i] * p[u], 0); if (Math.abs(v - w) > 1e-8 * Math.max(1, Math.abs(c), ...U.map((u, i) => Math.abs(a[i] * p[u])))) return null; } return [...a, num(-c)]; } catch { return null; } }
    function gauss(T, M, U, S) {
      const n = U.length, C = E.colL, eps = r => 1e-10 * Math.max(...r.slice(0, n).map(Math.abs), 1e-300);
      /* نختار معادلات مستقلة */ const R = [], pick = [], rest = []; M.forEach((r, i) => { let v = r.map(F.of); for (const b of R) if (v[b.p].n) { const k = v[b.p]; v = v.map((x, j) => F.sub(x, F.mul(k, b.r[j]))); } const p = v.slice(0, n).findIndex(x => Math.abs(F.num(x)) > eps(r)); if (p >= 0 && pick.length < n) { const k = v[p]; R.push({ p, r: v.map(x => F.div(x, k)) }); pick.push(i); } else if (p < 0 && Math.abs(F.num(v[n])) > 1e-9 * Math.max(1, Math.abs(r[n]))) { mx(M, 'M0'); throw None(`المعادلات تناقض بعضها («${T[i].src}» ما تتفق مع الباقي)، فالنظام ما له حل`, { keep: 1 }); } else rest.push(T[i]); });
      if (pick.length < n) { mx(M, 'M0'); throw None(`فيه معادلة مكررة أو ناتجة من الثانية، فالنظام له عدد لا نهائي من الحلول. أضف معادلة مستقلة لو تبي حل واحد`, { inf: true, keep: 1 }); }
      const Q = pick.map(i => T[i]), A0 = pick.map(i => M[i]), base = gen('M'); if (n > 8) throw Error('الحد 8 مجاهيل'); const cols = ['المعادلة', ...U, 'الناتج'];
      function mx(M, id) { const cols = ['المعادلة', ...U, 'الناتج']; id = gen(id); o.tables.push({ id, title: 'المصفوفة الموسعة', cols, rows: M.map((r, i) => [`(${i + 1})`, ...r]) }); o.steps.push({ kind: 'derive', title: 'نرتب المعادلات', why: 'المجاهيل في طرف بنفس الترتيب، والأرقام في الطرف الثاني.', lines: M.map((r, i) => ({ latex: (r.slice(0, n).map((a, j) => a ? `${a < 0 ? '-' : r.slice(0, j).some(Boolean) ? '+' : ''}${Math.abs(a) === 1 ? '' : E.ntex(Math.abs(a))}${symOf(U[j])}` : '').join(' ') || '0') + ` = ${E.ntex(r[n])}`, why: `المعادلة ${i + 1}: نحط معاملاتها في الصف ${i + 1} من الجدول.` })) }); return id; }
      let P = mx(A0, base + '0'), A = A0.map(r => [...r]);
      for (let k = 0; k < n - 1; k++) {
        let p = k; if (Math.abs(A[k][k]) <= 1e-9 * Math.max(...A.map(r => Math.abs(r[k])))) for (let i = k; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
        const perm = A.map((_, i) => i); [perm[k], perm[p]] = [perm[p], perm[k]]; const id = gen(base + (k + 1)), B = perm.map(i => A[i]), nx = B.map((r, i) => i <= k ? [...r] : r.map((v, j) => { const w = v - r[k] / B[k][k] * B[k][j]; return j === k || Math.abs(w) < 1e-12 * Math.max(Math.abs(v), Math.abs(r[k] / B[k][k] * B[k][j])) ? 0 : w; }));
        o.tables.push({ id, title: `بعد حذف ${U[k]}`, cols, rows: B.map((_, i) => [`(${perm[i] + 1})` + (i > k ? "'".repeat(k + 1) : ''), ...cols.slice(1).map(() => '')]) });
        const Kc = C(k + 1), fl = []; B.forEach((r, i) => { const s = perm[i] + 1; for (let j = 0; j <= n; j++) { const c = C(j + 1), nz = i > k && r[k]; fl.push(i > k && j === k ? { cell: c + (i + 1), expr: '0', how: '' } : { cell: c + (i + 1), expr: nz ? `${P}.${c}${s}-${P}.${Kc}${s}/${P}.${Kc}${perm[k] + 1}*${P}.${c}${perm[k] + 1}` : `${P}.${c}${s}`, how: i === k + 1 && j === (k ? 0 : 1) ? `الجديد = القديم ناقص (رقم ${U[k]} في صفه ÷ رقم ${U[k]} في الصف ${k + 1}) × الصف ${k + 1}.` : '' }); } });
        o.steps.push({ kind: 'table', table: id, title: `نحذف ${U[k]}`, why: `${p !== k ? 'نبدّل الصفوف أول لأن الرقم في مكان الحذف صفر. ' : ''}نبي ${U[k]} يصير صفر في كل المعادلات اللي تحت.`, fills: [...fl.filter(f => f.how), ...fl.filter(f => !f.how && +/\d+$/.exec(f.cell)[0] > k + 1), ...fl.filter(f => !f.how && +/\d+$/.exec(f.cell)[0] <= k + 1)] }); A = nx; P = id;
      }
      let s = { ...S, known: { ...S.known } }; for (let k = n - 1; k >= 0; k--) { const r = k + 1; const v = (A[k][n] - U.slice(k + 1).reduce((q, u, j) => q + A[k][k + 1 + j] * s.known[u], 0)) / A[k][k]; calc(s, U[k], `(${P}.${C(n + 1)}${r}${U.slice(k + 1).map((u, j) => `-${P}.${C(k + 2 + j)}${r}*${s.map[u]}`).join('')})/${P}.${C(k + 1)}${r}`, `نحسب ${U[k]}`, k === n - 1 ? 'آخر معادلة بقى فيها مجهول واحد.' : 'نعوّض باللي عرفناه في المعادلة اللي فوق.', { formula: `\\dfrac{b${U.slice(k + 1).map((u, j) => ` - a_{${k + 2 + j}}\\,${symOf(u)}`).join('')}}{a_{${k + 1}}}` }); s.known = { ...s.known, [U[k]]: v }; }
      return { todo: rest, S: s };
    }
    /* آخر حل: نيوتن من نقاط كثيرة */
    function newton(T, U, S) {
      const n = U.length; if (n > 4 || T.length < n) throw Error('المعادلات معقدة على الحاسبة. جرّب تعطيها قيمة واحد من المجاهيل'); const G = x => { const m = { ...S.known }; U.forEach((u, i) => m[u] = x[i]); return T.map(q => evalAt(q.l, m) - evalAt(q.r, m)); }, found = [], seeds = [.1, 1, 3, 10, 100, -1, -5];
      const sv = (J, b) => { const A = J.map((r, i) => [...r, b[i]]); for (let k = 0; k < n; k++) { let p = k; for (let i = k; i < A.length; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i; if (Math.abs(A[p][k]) < 1e-14) return null; [A[k], A[p]] = [A[p], A[k]]; for (let i = 0; i < A.length; i++) if (i !== k) { const q = A[i][k] / A[k][k]; for (let j = k; j <= n; j++) A[i][j] -= q * A[k][j]; } } return A.slice(0, n).map((r, i) => r[n] / r[i]); };
      const rec = i => i === n ? [[]] : rec(i + 1).flatMap(r => seeds.map(s => [s * (1 + .13 * i), ...r])); for (let x of rec(0)) { try { for (let k = 0; k < 60; k++) { const g = G(x), J = T.map(() => []); U.forEach((_, j) => { const h = 1e-6 * Math.max(1e-3, Math.abs(x[j])), y = [...x]; y[j] += h; const w = G(y); w.forEach((v, i) => J[i][j] = (v - g[i]) / h); }); const d = sv(J.slice(0, n), g.slice(0, n)); if (!d) break; x = x.map((v, i) => v - d[i]); if (d.every((v, i) => Math.abs(v) < 1e-13 * Math.max(1, Math.abs(x[i])))) break; } if (x.every(isFinite) && G(x).every((v, i) => { const m = { ...S.known }; U.forEach((u, i) => m[u] = x[i]); return Math.abs(v) <= 1e-9 * Math.max(1e-9, Math.abs(evalAt(T[i].l, m)) + Math.abs(evalAt(T[i].r, m))); }) && !found.some(y => y.every((v, i) => Math.abs(v - x[i]) < 1e-6 * Math.max(1, Math.abs(v))))) found.push(x.map(num)); } catch {} }
      if (!found.length) throw None('جربنا نقاط بداية كثيرة وما لقينا حل حقيقي', { keep: 1 }); numeric = true; o.steps.push({ kind: 'note', title: 'حل عددي', why: '', text: 'المجاهيل متداخلة وما تنعزل، فنستخدم طريقة نيوتن: نبدأ بتخمين، ونحسّنه إلى أن يصير الفرق بين الطرفين صفر.' }); o.notes.push('هذا حل عددي. لقينا كل الحلول القريبة من نقاط البداية، وممكن يوجد غيرها.');
      found.slice(0, 6).forEach((x, k) => { const sf = found.length > 1 ? S.sfx + (S.sfx ? '' : '_r') + (k + 1) : S.sfx, t = { ...S, sfx: sf, known: { ...S.known }, map: { ...S.map } }; U.forEach((u, i) => { const id = idOf(u, t); used.add(id); o.consts.push({ id, sym: symOf(id), value: x[i], name: u, source: 'من طريقة نيوتن' }); t.known[u] = x[i]; t.map[u] = id; }); sols.push(t); });
    }

    let none = null; try { run(eqs, { known: { ...V }, map: {}, sfx: '' }); } catch (e) { if (!e.none) throw e; none = e; }
    const X = all.filter(n => free.has(n)), oq = Q.filter(q => q.l);
    /* كل حل يرجع للمعادلات الأصلية. اللي ما يحققها ما ينعرض */
    const okS = S => oq.every(q => { try { const a = evalAt(q.l, S.known), b = evalAt(q.r, S.known); return a === b || Math.abs(a - b) <= 1e-6 * (mag(q.l, S.known) + mag(q.r, S.known)); } catch { return false; } }); const fin = X.length ? sols.filter(okS) : sols; if (X.length && !none && !fin.length) none = None('القيم اللي طلعت ما تحقق كل المعادلات، فما فيه حل');
    if (!none && oq.length && X.length) { const rows = fin.flatMap((S, k) => oq.map(q => ({ S, q, k }))), id = gen('Chk'); if (rows.length <= 24) { o.tables.push({ id, title: 'التحقق', cols: [fin.length > 1 ? 'الحل' : 'المعادلة', 'الطرف الأول', 'الطرف الثاني', 'متساويين؟'], rows: rows.map(({ q, k }, i) => [fin.length > 1 ? `الحل ${k + 1}${oq.length > 1 ? ` (${oq.indexOf(q) + 1})` : ''}` : `(${oq.indexOf(q) + 1})`, '', '', '']) }); o.steps.push({ kind: 'table', table: id, title: 'نتأكد من الحل', why: 'نرجع القيم للمعادلة الأصلية. لازم يطلع الطرفين نفس الرقم.', fills: rows.flatMap(({ S, q }, i) => [{ cell: `B${i + 1}`, expr: ex(q.l, S), ...(i ? {} : { how: 'نعوّض في الطرف الأول.' }) }, { cell: `C${i + 1}`, expr: ex(q.r, S), ...(i ? {} : { how: 'وفي الطرف الثاني.' }) }, { cell: `D${i + 1}`, expr: `abs(${id}.B${i + 1}-${id}.C${i + 1}) <= max(abs(${id}.B${i + 1}),abs(${id}.C${i + 1}),1/1000)/1000`, yes: 'نعم', no: 'لا' }]) }); } }
    if (!none && !X.length && oq.length) { const S = { map: {} }; oq.forEach((q, i) => { const a = gen('chkL' + (i + 1)), b = gen('chkR' + (i + 1)); o.steps.push({ kind: 'calc', id: a, sym: '\\text{LHS}', title: 'الطرف الأول', why: 'كل الأرقام معروفة، فنحسب كل طرف لحاله ونقارن.', expr: ex(q.l, S) }, { kind: 'calc', id: b, sym: '\\text{RHS}', title: 'الطرف الثاني', why: '', expr: ex(q.r, S) }, { kind: 'decision', title: 'هل الطرفين متساويين؟', why: 'نقارن الناتجين.', expr: `abs(${a}-${b}) <= max(abs(${a}),abs(${b}),1/1000)/1000`, yes: 'الطرفين متساويين، فالمعادلة صحيحة بهذي الأرقام.', no: 'الطرفين ما تساووا، فالمعادلة مو صحيحة بهذي الأرقام.' }); o.answers.push([a, 'الطرف الأول'], [b, 'الطرف الثاني']); }); }
    const order = X.sort((a, b) => 0), one1 = fin.length === 1; if (!none) for (const [k, S] of fin.entries()) for (const u of order) if (S.map[u]) { const id = S.map[u]; if (!o.answers.some(a => a[0] === id)) o.answers.push([id, one1 ? u : `${u} (الحل ${k + 1})`]); }
    const notes = [...new Set(o.notes.filter(Boolean))].join(' ');
    let concl; if (none) { concl = `**${none.message}.**`; if (!o.steps.length) o.steps.push({ kind: 'derive', title: 'المعادلة', why: 'نبدأ منها.', lines: oq.map(q => ({ latex: `${tx(q.l)} = ${tx(q.r)}`, why: 'من السؤال.' })) }); } else if (X.length) concl = fin.map((S, k) => `${one1 ? 'الجواب: ' : `الحل ${k + 1}: `}${order.filter(u => S.map[u]).map(u => `$${symOf(u)}$ يساوي [[${S.map[u]}]]`).join('، ')}`).join('. ') + '. ' + notes; else concl = o.answers.some(a => a[1] === 'الناتج') ? 'الناتج: ' + o.answers.filter(a => a[1] === 'الناتج').map(a => `[[${a[0]}]]`).join('، ') + '.' : 'قارنا الطرفين بالأرقام اللي كتبتها.';
    const lit = new Set; for (const id of Object.values(Object.assign({}, ...fin.map(S => S.map)))) lit.add(id); const usedK = JSON.stringify([o.steps, concl, o.answers]); o.consts = o.consts.filter(c => new RegExp(`(?<![A-Za-z0-9_])${c.id}(?![A-Za-z0-9_])`).test(usedK));
    const sol = { steps: o.steps, consts: o.consts, tables: o.tables.filter(t => usedK.includes(`"${t.id}"`) || usedK.includes(t.id + '.')), vary: [], answers: none ? [] : o.answers.map(([id, label]) => ({ id, label, book: null })), conclusion: concl };
    const L = wrap({ title: oq.length > 1 ? 'حل المعادلات' : oq.length ? 'حل المعادلة' : 'حساب مقدار', topic: 'Equation solver', q: lines(text).join('\n'), givens: given.map(n => ({ id: n, sym: symOf(n), name: n, value: V[n], unit: '', from: '' })), tables: [], req: sol.answers.length ? sol.answers.map(a => a.label) : ['حل المعادلة'] }, sol, { text, vals, opts }); L.sols = none ? [] : fin.map(S => Object.fromEntries(order.filter(u => u in S.known).map(u => [u, S.known[u]]))); if (none) { L.none = none.message; L.inf = !!none.inf; } L.numeric = numeric; return L;
  }

  /* ---------- المتباينات ---------- */
  function ineqLesson(text, Q, all, V, given, vals, opts) {
    if (Q.some(q => !q.ineq)) throw Error('خل المتباينة لحالها بدون معادلات. إذا هذا نموذج LP ابدأه بكلمة Max أو Min'); const U = all.filter(n => !(n in V)); if (U.length !== 1) throw Error(U.length ? `المتباينة فيها ${U.length} مجاهيل. اكتب قيم الباقي، أو ابدأ بـ Max أو Min إذا كان نموذج LP` : 'ما فيه مجهول في المتباينة');
    const u = U[0], s = symOf(u), P = Q.flatMap(q => q.ops.map((op, i) => ({ a: q.ineq[i], b: q.ineq[i + 1], op }))), at = (n, x) => evalAt(n, { ...V, [u]: x }), T = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' }, flip = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }, steps = [], tables = [], B = [];
    const put = (x, z) => { const y = B.find(y => Math.abs(y.x - x) <= 1e-7 * Math.max(1, Math.abs(x))); if (y) y.z = y.z || z; else B.push({ x, z }); };
    for (const p of P) { const ga = quick(p.a, V, u), gb = quick(p.b, V, u), f = x => ga(x) - gb(x), po = bent(p.a, p.b) ? null : polyOf(f), ls = [{ latex: `${tx(p.a)} ${T[p.op]} ${tx(p.b)}`, why: 'المتباينة.' }]; let R; if (po) { R = polyRoots(po.a); const a = po.a.map(num); if (po.d === 1) { ls.push({ latex: `${E.ntex(a[1])}\\,${s} ${T[p.op]} ${E.ntex(-a[0] || 0)}`, why: `نجمع حدود ${u} في طرف والأرقام في طرف.` }, { latex: `${s} ${T[a[1] < 0 ? flip[p.op] : p.op]} ${E.ntex(num(-a[0] / a[1]))}`, why: a[1] < 0 ? `نقسم على ${E.fmt(a[1])}. الرقم سالب، **فنقلب اتجاه المتباينة**.` : `نقسم على ${E.fmt(a[1])}، والاتجاه ما يتغير لأنه موجب.` }); } else if (po.d) ls.push({ latex: `${tx(p.a)} = ${tx(p.b)}\\ \\Rightarrow\\ ${R.length ? R.map(r => `${s} = ${E.ntex(num(r))}`).join(',\\ ') : '\\text{no real roots}'}`, why: 'نحلها أول كمعادلة عشان نعرف نقاط الحدود.' }); } else { const g = scan(f, x => Math.abs(ga(x)) + Math.abs(gb(x)), true); R = g.R; g.ed.forEach(x => put(x, false)); if (R.length + g.ed.length > 20) throw Error('المتباينة لها حدود كثيرة جداً (غالباً دالة دورية)'); ls.push({ latex: [...R.map(r => [r, 0]), ...g.ed.map(r => [r, 1])].sort((a, b) => a[0] - b[0]).map(([r]) => `${s} = ${E.ntex(num(r))}`).join(',\\ ') || '\\text{no boundary}', why: 'نقاط الحدود: وين يتساوى الطرفين، ووين تصير المتباينة غير معرّفة.' }); } R.forEach(x => put(x, true)); for (const n of [p.a, p.b]) E.walk(n, y => { if (y.t !== '/' || !count(y.a[1], u)) return; const h = quick(y.a[1], V, u), z = bent(y.a[1]) ? null : polyOf(h), w = z ? polyRoots(z.a) : scan(h, () => 1).R || []; w.forEach(x => { put(x, false); ls.push({ latex: `${tx(y.a[1])} \\ne 0\\ \\Rightarrow\\ ${s} \\ne ${E.ntex(num(x))}`, why: 'المقام ما يصير صفر، فهذي النقطة برا الحل.' }); }); }); steps.push({ kind: 'derive', title: P.length > 1 ? `الجزء ${P.indexOf(p) + 1}` : 'نجيب نقاط الحدود', why: 'الحل يتغير فقط عند هذي النقاط.', lines: ls }); }
    B.sort((a, b) => a.x - b.x); const holds = (x, edge) => P.every(p => { try { const a = at(p.a, x), b = at(p.b, x), e = (edge ? 1e-7 : 1e-12) * (mag(p.a, { ...V, [u]: x }) + mag(p.b, { ...V, [u]: x })); return p.op === '<' ? a < b - e : p.op === '>' ? a > b + e : p.op === '<=' ? a <= b + e : a >= b - e; } catch { return false; } });
    const seg = []; for (let i = 0; i <= B.length; i++) { const l = i ? B[i - 1].x : -Infinity, h = i < B.length ? B[i].x : Infinity, w = Math.max(1, Math.abs(isFinite(l) ? l : isFinite(h) ? h : 0) * .5), nice = m => { for (const q of [1, 2, 10, 100, 1000]) { const c = Math.round(m * q) / q; if (c > l && c < h) return c; } return m; }, x = nice(!isFinite(l) && !isFinite(h) ? 0 : !isFinite(l) ? h - w : !isFinite(h) ? l + w : (l + h) / 2); seg.push({ l, h, x, ok: holds(x) }); if (i < B.length) seg.push({ pt: B[i].x, x: B[i].x, ok: holds(B[i].x, true) }); }
    const fm = v => E.ntex(num(v)), lab = g => 'pt' in g ? `${u} = ${E.fmt(num(g.pt))}` : `${isFinite(g.l) ? E.fmt(num(g.l)) + ' < ' : ''}${u}${isFinite(g.h) ? ' < ' + E.fmt(num(g.h)) : ''}`; const id = 'Sign', pts = seg.filter(g => !('pt' in g));
    if (B.length) { const Pn = P.length; tables.push({ id, title: 'نجرب نقطة من كل فترة', cols: ['الفترة', `نجرب ${u}`, ...P.flatMap((_, i) => Pn > 1 ? [`الطرف الأول ${i + 1}`, `الطرف الثاني ${i + 1}`, `تحقق ${i + 1}`] : ['الطرف الأول', 'الطرف الثاني', 'تحقق؟'])], rows: pts.map(g => [lab(g), num(g.x), ...P.flatMap(() => ['', '', ''])]) }); const C = E.colL; steps.push({ kind: 'table', table: id, title: 'نفحص كل فترة', why: 'ناخذ أي رقم من الفترة ونعوّض. إذا تحقق، فالفترة كلها من الحل.', fills: pts.flatMap((g, r) => P.flatMap((p, i) => { const k = 2 + i * 3, w = r + 1, m = { [u]: `${id}.B${w}` }; let ok = true; try { at(p.a, g.x); at(p.b, g.x); } catch { ok = false; } return ok ? [{ cell: C(k) + w, expr: str(p.a, m) }, { cell: C(k + 1) + w, expr: str(p.b, m) }, { cell: C(k + 2) + w, expr: `${id}.${C(k)}${w} ${p.op} ${id}.${C(k + 1)}${w}`, yes: 'نعم', no: 'لا' }] : [{ cell: C(k) + w, text: 'غير معرّف' }, { cell: C(k + 1) + w, text: '–' }, { cell: C(k + 2) + w, text: 'لا' }]; })) }); }
    /* نجمع الفترات المتلاصقة */
    const out = []; for (const g of seg) { if (!g.ok) continue; const l = 'pt' in g ? g.pt : g.l, h = 'pt' in g ? g.pt : g.h, q = out.at(-1), pt = 'pt' in g; if (q && q.h === l && (q.hc || pt)) { q.h = h; q.hc = pt; } else out.push({ l, h, lc: pt, hc: pt }); }
    const itx = q => q.l === q.h ? `${s} = ${fm(q.l)}` : !isFinite(q.l) && !isFinite(q.h) ? `-\\infty < ${s} < \\infty` : !isFinite(q.l) ? `${s} ${q.hc ? '\\le' : '<'} ${fm(q.h)}` : !isFinite(q.h) ? `${s} ${q.lc ? '\\ge' : '>'} ${fm(q.l)}` : `${fm(q.l)} ${q.lc ? '\\le' : '<'} ${s} ${q.hc ? '\\le' : '<'} ${fm(q.h)}`;
    const ans = out.map(q => `$${itx(q)}$`).join(' أو '), concl = !out.length ? '**المتباينة ما لها حل:** ولا قيمة تحققها.' : out.length === 1 && !isFinite(out[0].l) && !isFinite(out[0].h) ? '**كل الأعداد الحقيقية** تحقق المتباينة.' : `الحل: ${ans}. ${B.some(b => b.z) ? (P.every(p => p.op.length > 1) ? 'نقاط الحدود داخلة في الحل لأن العلامة فيها يساوي.' : P.every(p => p.op.length === 1) ? 'نقاط الحدود مو داخلة لأن العلامة بدون يساوي.' : '') : ''}`;
    const L = wrap({ title: 'حل المتباينة', topic: 'Inequality solver', q: lines(text).join('\n'), givens: given.map(n => ({ id: n, sym: symOf(n), name: n, value: V[n], unit: '', from: '' })), tables: [], req: [`قيم ${u} اللي تحقق المتباينة`] }, { steps, consts: [], tables, vary: [], answers: [], conclusion: concl }, { text, vals, opts }); L.ineq = out.map(q => [q.l, q.h, q.lc, q.hc]); L.holds = holds; return L;
  }
  const wrap = (r, sol, calc) => ({ id: uid(), title: r.title, topic: r.topic, calls: 0, calc, read: { title: r.title, topic: r.topic, question: r.q, givens: r.givens, tables: r.tables, required: r.req, method: '', book_answer: '' }, sol });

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
  return { isModel, names, looks, build, model, clean, symOf, glued, unglue, _: { F, bnb, gomory, simplex } };
})();
const calcOk = t => { if (!t || typeof t !== 'string') return false; try { if (Solve.isModel(t)) { Solve.model(t); return true; } const n = Solve.names(t); return n.length > 0 && !Compile.compile(Solve.build(t)).errs.length; } catch { return false; } };
if (typeof module !== 'undefined') module.exports = Solve;
