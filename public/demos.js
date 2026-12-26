/* أمثلة جاهزة تشتغل بدون ذكاء اصطناعي، ومنها يشوف الزائر أسلوب الشرح. */
const DEMOS = [
  { id: 'demo-eoq', demo: 1, title: 'كمية الطلب الاقتصادية', topic: 'Inventory · EOQ', sort: 'قانون', read: {
    question: 'A company sells 1200 units per year. Each order costs $50 to place, and holding one unit in stock costs $3 per year. Find the economic order quantity and the number of orders per year.',
    givens: [{ id: 'D', sym: 'D', name: 'الطلب السنوي', value: 1200, unit: 'وحدة', from: '1200 units per year' }, { id: 'S', sym: 'S', name: 'تكلفة كل طلبية', value: 50, unit: 'دولار', from: '$50' }, { id: 'H', sym: 'H', name: 'تكلفة تخزين الوحدة بالسنة', value: 3, unit: 'دولار', from: '$3 per year' }],
    tables: [], required: ['الكمية اللي نطلبها كل مرة (EOQ)', 'عدد الطلبيات في السنة'], method: 'Economic Order Quantity (EOQ)' },
    sol: { steps: [
      { kind: 'formula', title: 'نختار القانون', why: 'المطلوب كمية توازن بين تكلفتين: تكلفة الطلب تقل إذا كبّرنا الطلبية، وتكلفة التخزين تزيد. القانون هذا يعطينا نقطة التوازن.', latex: 'Q^* = \\sqrt{\\dfrac{2DS}{H}}', terms: [{ tex: 'D', text: 'كم وحدة نحتاج بالسنة' }, { tex: 'S', text: 'كم نخسر كل ما طلبنا مرة' }, { tex: 'H', text: 'كم يكلفنا تخزين وحدة سنة كاملة' }] },
      { kind: 'calc', id: 'Q', sym: 'Q^*', title: 'نعوّض ونحسب كمية الطلب', why: 'كل رموز القانون معروفة عندنا، فنعوّض ونحل من الداخل للخارج: البسط، ثم القسمة، ثم الجذر.', expr: 'sqrt(2*D*S/H)', unit: 'وحدة', mean: 'يعني كل مرة نطلب، نطلب [[Q]] وحدة.' },
      { kind: 'calc', id: 'N', sym: 'N', title: 'نحسب عدد الطلبيات', why: 'نحتاج [[D]] وحدة بالسنة، وكل طلبية تجيب [[Q]]. نقسم ونعرف كم مرة نطلب.', expr: 'D/Q', unit: 'طلبيات بالسنة' }],
      answers: [{ id: 'Q', label: 'كمية الطلب الاقتصادية', book: 200 }, { id: 'N', label: 'عدد الطلبيات في السنة', book: 6 }], conclusion: 'نطلب **[[Q]] وحدة** كل مرة، ونكررها **[[N]] مرات** في السنة.', sanity: 'عند الكمية الصحيحة تتساوى التكلفتين: الطلب $6 \\times 50 = 300$ والتخزين $\\frac{200}{2} \\times 3 = 300$.', vary: ['D', 'S', 'H'] } },
  { id: 'demo-xbar', demo: 1, title: 'خريطة ضبط المتوسط', topic: 'Quality · X̄ chart', sort: 'جدول ورسم', read: {
    question: 'Five samples of 4 parts were taken from a machining process and the diameter (mm) was measured. Construct the X-bar control chart with 3-sigma limits and state whether the process is in control.',
    givens: [{ id: 'n', sym: 'n', name: 'حجم العينة', value: 4, unit: 'قطع', from: '4 parts' }],
    tables: [{ id: 'T1', title: 'قياسات القطر بالملّيمتر', cols: ['العينة', 'x₁', 'x₂', 'x₃', 'x₄'], rows: [[1, 50.2, 49.8, 50.1, 49.9], [2, 50.4, 50.0, 50.3, 50.1], [3, 49.7, 49.9, 50.0, 49.6], [4, 50.1, 50.5, 50.2, 50.0], [5, 49.9, 50.1, 50.3, 49.7]] }],
    required: ['حدود خريطة المتوسط', 'هل العملية تحت السيطرة؟'], method: 'X-bar and R chart' },
    sol: { tables: [{ id: 'T1', addCols: ['x̄', 'R'] }], steps: [
      { kind: 'table', table: 'T1', title: 'نكمّل الجدول', why: 'خريطة المتوسط ما تشتغل على القياسات نفسها، تشتغل على متوسط كل عينة ومداها. فنضيف عمودين.', fills: [{ range: 'F1:F5', expr: 'avg(T1.B{r}:E{r})', round: 3, how: 'المتوسط: نجمع القياسات الأربعة ونقسم على 4.' }, { range: 'G1:G5', expr: 'max(T1.B{r}:E{r}) - min(T1.B{r}:E{r})', round: 2, how: 'المدى: أكبر قياس ناقص أصغر قياس.' }] },
      { kind: 'calc', id: 'Xbb', sym: '\\bar{\\bar{x}}', title: 'خط المنتصف', why: 'خط المنتصف هو متوسط المتوسطات، يعني القيمة اللي المفروض تدور حولها العملية.', expr: 'avg(T1.F1:F5)', round: 3, unit: 'ملم', formula: '\\dfrac{\\sum \\bar{x}}{k}' },
      { kind: 'calc', id: 'Rb', sym: '\\bar{R}', title: 'متوسط المدى', why: 'المدى يقيس التشتت داخل كل عينة، ومتوسطه يحدد لنا كم نبعد الحدود عن المنتصف.', expr: 'avg(T1.G1:G5)', round: 3, unit: 'ملم', formula: '\\dfrac{\\sum R}{k}' },
      { kind: 'calc', id: 'A2', sym: 'A_2', title: 'نجيب الثابت من الجدول', why: 'هذا الثابت يحوّل متوسط المدى إلى مسافة 3 انحرافات معيارية، وقيمته تعتمد على حجم العينة فقط.', expr: 'ccA2(n)', mean: 'عند حجم عينة [[n]]، قيمة الثابت [[A2]].' },
      { kind: 'calc', id: 'UCL', sym: 'UCL', title: 'الحد الأعلى', why: 'نطلع من خط المنتصف لفوق بمسافة السماح.', expr: 'Xbb + A2*Rb', round: 3, unit: 'ملم' },
      { kind: 'calc', id: 'LCL', sym: 'LCL', title: 'الحد الأدنى', why: 'نفس المسافة، لكن لتحت.', expr: 'Xbb - A2*Rb', round: 3, unit: 'ملم' },
      { kind: 'chart', title: 'نرسم الخريطة', why: 'الرسم يوضح لنا بنظرة وحدة: هل فيه عينة طلعت برا الحدود؟', x: { label: 'رقم العينة' }, y: { label: 'متوسط العينة' }, series: [{ name: 'x̄', type: 'line', xs: 'T1.A1:A5', ys: 'T1.F1:F5', how: 'كل عينة نحط فوق رقمها نقطة عند متوسطها.' }], marks: [{ type: 'h', y: 'Xbb', label: 'CL', how: 'خط المنتصف عند [[Xbb]].' }, { type: 'h', y: 'UCL', label: 'UCL', how: 'الحد الأعلى عند [[UCL]].' }, { type: 'h', y: 'LCL', label: 'LCL', how: 'الحد الأدنى عند [[LCL]].' }] },
      { kind: 'calc', id: 'hi', sym: '\\bar{x}_{max}', title: 'أعلى نقطة', why: 'إذا أعلى نقطة تحت الحد الأعلى، كل النقاط اللي تحتها أكيد تحته.', expr: 'max(T1.F1:F5)', round: 3, unit: 'ملم' },
      { kind: 'calc', id: 'lo', sym: '\\bar{x}_{min}', title: 'أقل نقطة', why: 'نفس الفكرة من الجهة الثانية.', expr: 'min(T1.F1:F5)', round: 3, unit: 'ملم' },
      { kind: 'decision', title: 'نحكم من فوق', why: 'نقارن أعلى متوسط بالحد الأعلى.', expr: 'hi <= UCL', yes: 'ما فيه عينة تجاوزت الحد الأعلى.', no: 'فيه عينة تجاوزت الحد الأعلى، فالعملية خارج السيطرة.' },
      { kind: 'decision', title: 'نحكم من تحت', why: 'ونقارن أقل متوسط بالحد الأدنى.', expr: 'lo >= LCL', yes: 'ما فيه عينة نزلت عن الحد الأدنى.', no: 'فيه عينة نزلت عن الحد الأدنى، فالعملية خارج السيطرة.' }],
      answers: [{ id: 'UCL', label: 'الحد الأعلى' }, { id: 'Xbb', label: 'خط المنتصف' }, { id: 'LCL', label: 'الحد الأدنى' }], conclusion: 'حدود الخريطة من **[[LCL]]** إلى **[[UCL]]**. إذا كل المتوسطات بينهم، فالعملية تحت السيطرة.', varyTables: [], vary: [] } },
  { id: 'demo-bep', demo: 1, title: 'نقطة التعادل', topic: 'Engineering economy · Break-even', sort: 'رسم بياني', read: {
    question: 'A workshop has fixed costs of 24000 SAR per month. Each unit costs 35 SAR to make and sells for 75 SAR. How many units must be sold to break even? Show it on a graph.',
    givens: [{ id: 'FC', sym: 'FC', name: 'التكاليف الثابتة', value: 24000, unit: 'ريال', from: '24000 SAR per month' }, { id: 'v', sym: 'v', name: 'تكلفة صنع الوحدة', value: 35, unit: 'ريال', from: '35 SAR' }, { id: 'p', sym: 'p', name: 'سعر بيع الوحدة', value: 75, unit: 'ريال', from: '75 SAR' }],
    tables: [], required: ['عدد الوحدات عند التعادل', 'رسم بياني يوضحها'], method: 'Break-even analysis' },
    sol: { steps: [
      { kind: 'calc', id: 'm', sym: 'm', title: 'كم نكسب من كل وحدة؟', why: 'قبل ما نغطي التكاليف الثابتة، لازم نعرف كم يبقى لنا من بيع كل وحدة بعد تكلفتها.', expr: 'p - v', unit: 'ريال' },
      { kind: 'calc', id: 'Qb', sym: 'Q_{BE}', title: 'كم وحدة تغطي التكاليف الثابتة؟', why: 'كل وحدة تدفع [[m]] ريال من الإيجار والرواتب. نقسم التكاليف الثابتة عليها.', expr: 'FC/m', unit: 'وحدة' },
      { kind: 'calc', id: 'Rb', sym: 'R', title: 'الإيراد عند التعادل', why: 'نحتاج ارتفاع النقطة على الرسم.', expr: 'p*Qb', unit: 'ريال' },
      { kind: 'chart', title: 'نرسم الخطين', why: 'نقطة التعادل هي المكان اللي يتقاطع فيه الإيراد مع التكلفة.', x: { label: 'عدد الوحدات' }, y: { label: 'ريال' }, series: [{ name: 'التكلفة', fn: 'FC + v*x', from: '0', to: '1.7*Qb', how: 'خط التكلفة يبدأ من [[FC]] حتى لو ما بعنا شي، ويزيد [[v]] مع كل وحدة.' }, { name: 'الإيراد', fn: 'p*x', from: '0', to: '1.7*Qb', how: 'خط الإيراد يبدأ من الصفر ويزيد [[p]] مع كل وحدة، فهو أسرع صعود.' }], marks: [{ type: 'point', x: 'Qb', y: 'Rb', label: 'التعادل', how: 'هنا يلتقون: [[Qb]] وحدة و[[Rb]] ريال. قبلها خسارة، وبعدها ربح.' }] }],
      answers: [{ id: 'Qb', label: 'وحدات التعادل', book: 600 }], conclusion: 'لازم نبيع **[[Qb]] وحدة** بالشهر عشان نغطي كل التكاليف. من الوحدة اللي بعدها نبدأ نربح.', sanity: 'التكلفة عند هذي الكمية: $24000 + 35 \\times 600 = 45000$ وتساوي الإيراد $75 \\times 600 = 45000$.', vary: ['FC', 'v', 'p'] } }
];
if (typeof module !== 'undefined') module.exports = DEMOS;
