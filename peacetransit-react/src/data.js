export const CITIES = { Lagos:[6.52,3.38], Ibadan:[7.38,3.95], 'Benin City':[6.34,5.63], Abuja:[9.08,7.4], Enugu:[6.46,7.55], 'Port Harcourt':[4.82,7.03], Owerri:[5.48,7.03], Kano:[12,8.52] }
const TIMES = [['06:00','Standard',0],['09:30','Executive',.35],['14:00','Standard',0],['20:00','Executive',.35]]
export const naira = n => '₦' + n.toLocaleString('en-NG')
export const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,10) }
export const dlabel = d => new Date(d + 'T12:00').toLocaleDateString('en-NG', { weekday:'short', day:'numeric', month:'short' })
export function km(a, b) { const [p,q] = CITIES[a], [r,s] = CITIES[b]; return Math.round(Math.hypot((p-r)*111, (q-s)*111*Math.cos((p+r)*Math.PI/360)) * 1.25) }
export function getTrips({ from, to, date }) {
  const d = km(from, to), hrs = d / 62
  return TIMES.map(([t, c, m], i) => {
    const [h, mi] = t.split(':').map(Number)
    const e = new Date(2000, 0, 1, h, mi + Math.round(hrs * 60))
    return { id: `${from}${to}${date}${i}`, t, c, price: Math.round((4000 + d * 14) * (1 + m) / 100) * 100, dur: `${Math.floor(hrs)}h ${Math.round(hrs % 1 * 60)}m`, arr: e.toTimeString().slice(0,5) }
  })
}
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
// Demo only: in production, taken seats come from your database.
export const taken = (id, seat) => hash(id + seat) % 4 === 0
export const loadBookings = () => { try { return JSON.parse(localStorage.getItem('pt_bookings') || '[]') } catch { return [] } }
export const saveBooking = b => { try { localStorage.setItem('pt_bookings', JSON.stringify([b, ...loadBookings()].slice(0, 20))) } catch {} }
