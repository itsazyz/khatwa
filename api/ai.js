// قراءة الصور والحل والشرح. يحتاج KHATWA_CODE (رمز الدخول).
// المصدر: ANTHROPIC_API_KEY إذا موجود، وإلا بوابة Vercel AI Gateway بتصريح المشروع التلقائي (بدون مفتاح).
import { createHash, timingSafeEqual } from 'node:crypto';
export const config = { maxDuration: 300 };
const E = process.env, GW = E.AI_GATEWAY_URL || 'https://ai-gateway.vercel.sh', AN = E.ANTHROPIC_URL || 'https://api.anthropic.com';
const list = (v, d) => (v ? v.split(',').map(s => s.trim()).filter(Boolean) : d);
// نجرب بالترتيب: Claude يحتاج رصيد مدفوع، والباقي ضمن الرصيد المجاني الشهري
const STRONG = list(E.AI_MODELS_STRONG, ['anthropic/claude-sonnet-5.6', 'openai/gpt-5.1-thinking', 'openai/gpt-5-mini']);
const LIGHT = list(E.AI_MODELS_LIGHT, ['anthropic/claude-haiku-5.5', 'anthropic/claude-sonnet-5.6', 'openai/gpt-5-mini', 'google/gemini-2.5-flash']);
const MODEL = E.AI_MODEL || 'claude-sonnet-5-6';
// القراءة والشرح المبسط على نموذج أرخص 20 مرة، والحل على الأقوى. الأرقام يراجعها الطالب ويحسبها الكود
const CHEAP = E.AI_MODEL_CHEAP || 'claude-haiku-5-5';
// دولار لكل مليون توكن: [داخل، خارج]
const PRICE = [['haiku-5', .1, .5], ['haiku', 1, 5], ['sonnet-5', 2, 10], ['sonnet', 3, 15], ['opus-5-5', 4, 20], ['opus-5-6', 4, 20], ['opus', 5, 25]];
const usd = (m, i, o) => { const p = PRICE.find(q => m.includes(q[0])); return p ? (i * p[1] + o * p[2]) / 1e6 : null; };
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const hits = new Map(), blocked = new Map(); let avail = { at: 0, ok: false };
const token = req => req.headers['x-vercel-oidc-token'] || E.VERCEL_OIDC_TOKEN || '';

async function ready(req) {
  if (!E.KHATWA_CODE || E.KHATWA_CODE.length < 8) return false;
  if (E.ANTHROPIC_API_KEY) {
    if (Date.now() - avail.at < (avail.ok ? 300000 : 20000)) return avail.ok;
    try { const r = await fetch(`${AN}/v1/models/${MODEL}`, { headers: { 'x-api-key': E.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' }, signal: AbortSignal.timeout(8000) }); avail = { at: Date.now(), ok: r.ok, why: r.status }; } catch { avail = { at: Date.now(), ok: false, why: 0 }; }
    return avail.ok;
  }
  const t = token(req); if (!t) return false;
  if (Date.now() - avail.at < (avail.ok ? 300000 : 20000)) return avail.ok;
  try { const r = await fetch(GW + '/v1/models?include_availability', { headers: { Authorization: `Bearer ${t}` }, signal: AbortSignal.timeout(8000) }), j = await r.json(); avail = { at: Date.now(), ok: j.request_context_availability?.http?.status === 'available' }; } catch { avail = { at: Date.now(), ok: false }; }
  return avail.ok;
}
async function* sse(body) { const td = new TextDecoder; let buf = ''; for await (const c of body) { buf += td.decode(c, { stream: true }); const L = buf.split('\n'); buf = L.pop(); for (const l of L) if (l.startsWith('data:')) { const d = l.slice(5).trim(); if (d && d !== '[DONE]') yield JSON.parse(d); } } }

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ready: await ready(req), key: !!E.ANTHROPIC_API_KEY, why: avail.why });
  if (req.method !== 'POST') return res.status(405).end();
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 60000); h.push(now); if (hits.size > 5000) hits.clear(); hits.set(ip, h);
  if (h.length > 10) return res.status(429).end();
  if (!await ready(req)) return res.status(503).end();
  let given = ''; try { given = decodeURIComponent(String(req.headers['x-code'] || '')); } catch {}
  if (!same(given, E.KHATWA_CODE)) return res.status(401).end();
  const { prompt, images = [], tier } = req.body || {};
  if (typeof prompt !== 'string' || !prompt || prompt.length > 250000 || !Array.isArray(images) || images.length > 8 || images.some(i => typeof i !== 'string')) return res.status(400).end();
  const ctl = new AbortController(); res.on('close', () => ctl.abort());
  const cheap = tier === 'read' || tier === 'ask', strong = !cheap && tier !== 'default', direct = !!E.ANTHROPIC_API_KEY;
  try {
    let up, last = 502, used = '';
    if (direct) {
      // القراءة والشرح المبسط بجهد تفكير منخفض (أسرع وأرخص)، والحل الكامل بجهد متوسط
      const body = { model: cheap ? CHEAP : tier === 'complex' ? E.AI_MODEL_STRONG || MODEL : MODEL, max_tokens: 32000, stream: true, output_config: { effort: tier === 'complex' ? 'medium' : 'low' }, messages: [{ role: 'user', content: [...images.map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: prompt }] }] };
      const post = b => fetch(AN + '/v1/messages', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-api-key': E.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify(b) });
      up = await post(body); if (up.status === 400) { console.error('retry without effort', (await up.text()).slice(0, 300)); delete body.output_config; up = await post(body); }
      if (cheap && [400, 403, 404].includes(up.status) && CHEAP !== MODEL) { console.error('cheap model failed', up.status); body.model = MODEL; up = await post(body); }
      used = body.model;
      if (!up.ok) { console.error('anthropic', up.status, (await up.text()).slice(0, 300)); return res.status([402, 429].includes(up.status) ? up.status : 502).end(); }
    } else {
      const all = strong ? STRONG : LIGHT, models = all.filter(m => !(blocked.get(m) > now)); up = null;
      for (const model of models.length ? models : all.slice(-1)) {
        const r = await fetch(GW + '/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', Authorization: `Bearer ${token(req)}` }, body: JSON.stringify({ model, stream: true, max_tokens: 32000, messages: [{ role: 'user', content: [...images.map(d => ({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + d } })), { type: 'text', text: prompt }] }] }) });
        if (r.ok) { up = r; console.log('model', model); break; }
        last = r.status; console.error('gateway', model, r.status, (await r.text()).slice(0, 300));
        if ([401, 400, 413].includes(r.status)) break; if ([402, 403, 404].includes(r.status)) blocked.set(model, now + 600000);
      }
      if (!up) return res.status([402, 429].includes(last) ? last : last === 403 ? 402 : 502).end();
    }
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8' }); const send = o => res.write(`data: ${JSON.stringify(o)}\n\n`); let end = '', first = 0, out = 0, inn = 0;
    for await (const e of sse(up.body)) {
      if (e.error || e.type === 'error') { console.error('stream', JSON.stringify(e).slice(0, 300)); end = 'error'; break; }
      const c = e.choices?.[0], t = direct ? e.delta?.text : c?.delta?.content, f = direct ? e.delta?.stop_reason : c?.finish_reason; const us = e.message?.usage || e.usage; if (us) { inn = Math.max(inn, (us.input_tokens || us.prompt_tokens || 0) + (us.cache_read_input_tokens || 0) + (us.cache_creation_input_tokens || 0)); out = Math.max(out, us.output_tokens || us.completion_tokens || 0); } if (t) { first ||= Date.now(); send({ t }); } if (f) end = ['max_tokens', 'length'].includes(f) ? 'length' : ['refusal', 'content_filter'].includes(f) ? 'refused' : 'stop';
    }
    console.log('timing', JSON.stringify({ tier: tier || 'read', images: images.length, firstMs: first - now, totalMs: Date.now() - now, model: used, in: inn, out, end })); const cost = usd(used, inn, out); if (cost != null && inn) send({ usd: +cost.toFixed(6) }); send({ end: end || 'error' }); res.end();
  } catch (e) { if (!ctl.signal.aborted) console.error('ai', e?.message); if (!res.headersSent) res.status(502); res.end(); }
}
