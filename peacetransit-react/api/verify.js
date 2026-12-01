export default async function handler(req, res) {
  const ref = req.query.reference
  if (!ref) return res.status(400).json({ ok: false })
  try {
    const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    })
    const json = await r.json()
    res.status(200).json({ ok: json.status && json.data?.status === 'success' })
  } catch {
    res.status(502).json({ ok: false })
  }
}
