// Opens Paystack checkout (card, bank transfer, USSD). Without a key it falls back to a simulated payment.
export function pay({ email, amount, ref, metadata, onSuccess, onCancel }) {
  const key = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY
  if (!key || !window.PaystackPop) { setTimeout(() => onSuccess(ref, true), 1500); return }
  window.PaystackPop.setup({
    key, email, ref, metadata, currency: 'NGN',
    amount: amount * 100, // Paystack uses kobo
    channels: ['card', 'bank_transfer', 'ussd'],
    callback: r => onSuccess(r.reference, false),
    onClose: onCancel,
  }).openIframe()
}
// Confirms the payment with Paystack via a Netlify function that holds the secret key.
export async function verify(reference) {
  if (!import.meta.env.PROD) return true // local dev has no function running
  try { const r = await fetch(`/.netlify/functions/verify?reference=${encodeURIComponent(reference)}`); return (await r.json()).ok === true } catch { return false }
}
