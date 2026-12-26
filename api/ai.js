// مقفلة افتراضياً. تتفعّل فقط إذا أضفت في Vercel: ANTHROPIC_API_KEY و KHATWA_CODE
import { createHash, timingSafeEqual } from 'node:crypto';
export const config = { maxDuration: 300 };
const URL_ = process.env.AI_URL || 'https://api.anthropic.com/v1/messages';
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const hits = new Map();
export default async function handler(req, res) {
  const key = process.env.ANTHROPIC_API_KEY, code = process.env.KHATWA_CODE, ready = !!(key && code && code.length >= 8);
  res.setHeader('cache-control', 'no-store');
  if (req.method === 'GET') return res.status(200).json({ ready });
  if (req.method !== 'POST') return res.status(405).end();
  if (!ready) return res.status(503).json({ error: 'off' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], now = Date.now(), h = (hits.get(ip) || []).filter(t => now - t < 60000); h.push(now); hits.set(ip, h); if (hits.size > 5000) hits.clear();
  if (h.length > 10) return res.status(429).end();
  let given = ''; try { given = decodeURIComponent(String(req.headers['x-code'] || '')); } catch {}
  if (!same(given, code)) return res.status(401).end();
  const { prompt, images = [], tier } = req.body || {};
  if (typeof prompt !== 'string' || !prompt || prompt.length > 250000 || !Array.isArray(images) || images.length > 8 || images.some(i => typeof i !== 'string')) return res.status(400).end();
  const ctl = new AbortController(); res.on('close', () => ctl.abort());
  try {
    const up = await fetch(URL_, { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: tier === 'complex' ? process.env.AI_MODEL_STRONG || 'claude-opus-5-6' : process.env.AI_MODEL || 'claude-sonnet-5-6', max_tokens: 32000, stream: true, messages: [{ role: 'user', content: [...images.map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: prompt }] }] }) });
    if (!up.ok) { console.error('AI', up.status, (await up.text()).slice(0, 300)); return res.status(up.status === 429 ? 429 : 502).end(); }
    res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8' }); for await (const c of up.body) res.write(c); res.end();
  } catch (e) { if (!res.headersSent) res.status(502); res.end(); }
}
