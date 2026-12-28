/* خارج Claude: الذكاء الاصطناعي يشتغل فقط إذا كانت /api/ai جاهزة، وبرمز دخول. */
if (!window.claude) {
  const KEY = 'khatwa.code', err = (code, message) => ({ code, message });
  /* رمز الدخول: نطلبه في نافذة واضحة قبل القراءة، مو بعدها */
  let mem = ''; const Code = window.KhatwaCode = {
    get: () => { try { return localStorage.getItem(KEY) || mem; } catch { return mem; } }, set: v => { mem = v; try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} }, has: () => !!Code.get(), ensure: async () => Code.has() || Code.ask(),
    ask: msg => new Promise(ok => { const d = document.getElementById('code'), i = document.getElementById('codeI'), e = document.getElementById('codeE'); i.value = ''; e.textContent = msg || ''; d.returnValue = ''; d.querySelector('form').onsubmit = ev => { if (ev.submitter?.value === 'no') return; if (!i.value.trim()) { ev.preventDefault(); e.textContent = 'اكتب الرمز أول.'; i.focus(); } }; d.onclose = () => { if (d.returnValue === 'ok' && i.value.trim()) { Code.set(i.value.trim()); ok(true); } else ok(false); }; d.showModal(); i.focus(); }) };
  const b64 = b => new Promise((ok, no) => { const r = new FileReader; r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
  const small = async b => { const i = await createImageBitmap(b), k = Math.min(1, Math.sqrt(1.2e6 / (i.width * i.height))), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return b64(await new Promise(o => c.toBlob(o, 'image/jpeg', .85))); };
  /* نفس السؤال مرتين ما يندفع عليه مرتين: نحفظ آخر الردود على الجهاز */
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('khatwa.' + k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem('khatwa.' + k, JSON.stringify(v)); return true; } catch { return false; } };
  const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
  const keep = (k, t) => { let c = get('cache', []).filter(x => x[0] !== k); c.unshift([k, t]); c = c.slice(0, 24); while (c.length && !put('cache', c)) c = c.slice(0, c.length >> 1); }, drop = k => put('cache', get('cache', []).filter(x => x[0] !== k));
  const spent = (tier, d) => { const u = get('use', { usd: 0, n: 0, hit: 0, by: {} }); if (d == null) u.hit++; else { u.usd += d; u.n++; const b = u.by[tier] ||= [0, 0]; b[0]++; b[1] += d; } put('use', u); dispatchEvent(new Event('khatwa:use')); };
  const sample = async (prompt, o = {}) => {
    if (!await Code.ensure()) throw err('cancelled'); const code = Code.get(), tier = o.modelTier || 'read';
    const images = await Promise.all([].concat(o.images || []).map(small)); let res, text = ''; const key = await hash([tier, prompt, ...images].join('|')).catch(() => null), old = key && get('cache', []).find(x => x[0] === key);
    if (old) { spent(tier); o.onText?.({ text: old[1], delta: old[1] }); return { text: old[1], truncated: false, key }; }
    try {
      res = await fetch('/api/ai', { method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json', 'x-code': encodeURIComponent(code) }, body: JSON.stringify({ prompt, images, tier }) });
      if (res.status === 401) { Code.set(''); throw err('bad_code'); } if (res.status === 429) throw err('rate_limited'); if (res.status === 402) throw err('no_credit'); if (!res.ok) throw err('upstream_error');
      
      const rd = res.body.getReader(), td = new TextDecoder; let buf = '', done = false;
      for (;;) { const x = await rd.read(); if (x.done) break; buf += td.decode(x.value, { stream: true }); const L = buf.split('\n'); buf = L.pop(); for (const l of L) { if (!l.startsWith('data:')) continue; const e = JSON.parse(l.slice(5)); if (e.usd != null) spent(tier, e.usd); if (e.end === 'length') throw err('invalid_json'); if (e.end === 'refused') throw err('refused'); if (e.end === 'error') throw err('upstream_error'); if (e.end) done = true; if (e.t) { text += e.t; o.onText?.({ text, delta: e.t }); } } }
      if (!done) throw err('upstream_error'); if (!text.trim()) throw err('empty_completion');
      if (key) keep(key, text); return { text, truncated: false, key };
    } catch (e) { throw e?.name === 'AbortError' ? err('cancelled') : e?.code && typeof e.code === 'string' ? e : err('upstream_error'); }
  };
  sample.limits = async () => ({ maxPromptBytes: 262144, images: { maxCount: 8 } });
  sample.json = async (p, o) => { const { text, key } = await sample(p + '\n\nReply with the JSON value only.', o), t = text.replace(/^[\s\S]*?```(?:json)?\s*\n([\s\S]*?)```[\s\S]*$/, '$1'), a = t.search(/[{[]/), z = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')); try { return JSON.parse(t.slice(a, z + 1)); } catch { if (key) drop(key); throw { code: 'invalid_json', text }; } };
  const on = fetch('/api/ai').then(r => r.json()).then(j => j.ready === true).catch(() => false);
  let was = null; try { was = localStorage.getItem('khatwa.ai'); } catch {} document.body.classList.toggle('noai', was !== '1');
  on.then(y => { document.body.classList.toggle('noai', !y); try { localStorage.setItem('khatwa.ai', y ? '1' : '0'); } catch {} });
  window.claude = { use: async n => n === 'sample' && await on ? sample : null };
  window.WEB_AI = on;
}
