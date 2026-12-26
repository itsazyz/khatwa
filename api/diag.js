// مؤقت: يعرض أسماء النماذج المتاحة لهذا الحساب، ويُحذف بعد الفحص
export default async function handler(req, res) {
  const t = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN; if (!t) return res.status(200).json({ token: false });
  const r = await fetch('https://ai-gateway.vercel.sh/v1/models?include_availability', { headers: { Authorization: `Bearer ${t}` } }), j = await r.json().catch(() => ({}));
  const L = (j.data || []).filter(m => (m.tags || []).includes('vision') && m.type === 'language');
  res.status(200).json({ status: r.status, account: j.request_context_availability, eligible: L.filter(m => m.model_eligibility?.status === 'eligible').map(m => `${m.id} ${m.pricing?.input}/${m.pricing?.output}`), claude: L.filter(m => m.id.startsWith('anthropic/') && !m.id.endsWith('-batch')).map(m => `${m.id}: ${m.model_eligibility?.status} ${m.model_eligibility?.reason || ''}`) });
}
