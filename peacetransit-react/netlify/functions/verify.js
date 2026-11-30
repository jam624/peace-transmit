// GET /.netlify/functions/verify?reference=PT-XXXXXX
exports.handler = async (event) => {
  const ref = event.queryStringParameters?.reference
  if (!ref) return { statusCode: 400, body: JSON.stringify({ ok: false }) }
  try {
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    })
    const json = await res.json()
    return { statusCode: 200, body: JSON.stringify({ ok: json.status && json.data?.status === 'success', amount: json.data?.amount }) }
  } catch { return { statusCode: 502, body: JSON.stringify({ ok: false }) } }
}
