/* الواجهة لما يكون الذكاء الاصطناعي مقفل: المكتبة هي البداية */
if (window.WEB_AI) WEB_AI.then(on => {
  if (on) return; A.pane = 'nums'; document.querySelector('.lead h1').textContent = 'اكتب أرقامك، ونحلها معك خطوة خطوة'; document.querySelector('.lead p').textContent = `${Lib.all.length} قانون لطلاب الهندسة الصناعية. تشوف كل خطوة وكل رقم من وين جاء.`;
  $('foot').textContent = 'الأرقام تُحسب بالكود. قارن الطريقة والرموز بكتابك قبل الاختبار.';
  const go = () => { show('laws'); $('lawQ').value = $('nq').value; lawsView(); }; $('ngo').onclick = go; $('nq').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('npop').innerHTML = ['t1', 'slr', 'anova1', 'mtbf', 'cpm', 'eoq'].map(i => `<button type="button" data-n="${i}">${esc(Lib.by[i].title)}</button>`).join(''); $('npop').onclick = e => { if (e.target.dataset.n) lawForm({ id: e.target.dataset.n }); };
  const s = $('saved').querySelector('p'); if (s) s.textContent = 'ما حفظت أي درس للحين. اضغط «احفظ الدرس» في أي حل، وتلقاه هنا على هذا الجهاز.';
});
