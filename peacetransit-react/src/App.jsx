import { useState } from 'react'
import { CITIES, naira, today, dlabel, km, getTrips, taken, loadBookings, saveBooking } from './data'
import { pay, verify } from './paystack'

function Search({ q, setQ, onNext }) {
  const [err, setErr] = useState('')
  const set = k => e => setQ({ ...q, [k]: k === 'pax' ? +e.target.value : e.target.value })
  const submit = e => {
    e.preventDefault()
    if (q.from === q.to) return setErr('Choose two different cities.')
    if (!q.date || q.date < today()) return setErr('Pick today or a later date.')
    onNext()
  }
  const opts = Object.keys(CITIES).map(c => <option key={c}>{c}</option>)
  return (<>
    <section className="hero"><h1>Where to next?</h1><p>Pick your route, choose your seat, pay and go. Tickets live on your phone.</p></section>
    <form className="card" onSubmit={submit} noValidate><div className="row">
      <div><label htmlFor="from">From</label><select id="from" value={q.from} onChange={set('from')}>{opts}</select></div>
      <div><label htmlFor="to">To</label><select id="to" value={q.to} onChange={set('to')}>{opts}</select></div>
      <div className="full"><button type="button" className="swap" onClick={() => setQ({ ...q, from: q.to, to: q.from })}>Swap cities</button></div>
      <div><label htmlFor="date">Date</label><input id="date" type="date" min={today()} value={q.date} onChange={set('date')} /></div>
      <div><label htmlFor="pax">Passengers</label><select id="pax" value={q.pax} onChange={set('pax')}>{[1,2,3,4].map(n => <option key={n}>{n}</option>)}</select></div>
      <div className="full"><p className="err" role="alert">{err}</p><button className="btn" type="submit">Find buses</button></div>
    </div></form>
  </>)
}

function Results({ q, onBack, onPick }) {
  return (<>
    <button className="back" onClick={onBack}>Change search</button>
    <h2>{q.from} to {q.to}</h2>
    <p className="mute">{dlabel(q.date)} · {q.pax} passenger{q.pax > 1 ? 's' : ''} · about {km(q.from, q.to)} km</p>
    {getTrips(q).map(t => (
      <button key={t.id} className="trip" onClick={() => onPick(t)}>
        <div><span className="time">{t.t}</span> <span className="mute">to {t.arr}</span></div>
        <div className="price">{naira(t.price)}</div>
        <div className="mute">{t.dur} · <span className="tag">{t.c}</span></div>
        <div className="mute" style={{ textAlign: 'right' }}>per seat</div>
      </button>))}
  </>)
}

function Seats({ q, trip, seats, setSeats, onBack, onNext }) {
  const toggle = id => setSeats(s => s.includes(id) ? s.filter(x => x !== id) : s.length < q.pax ? [...s, id] : [...s.slice(1), id])
  const cells = []
  for (let r = 1; r <= 8; r++) ['A','B',null,'C','D'].forEach((c, i) => {
    if (!c) return cells.push(<span key={r + 'gap'} />)
    const id = r + c
    cells.push(<button key={id} className="seat" aria-pressed={seats.includes(id)} aria-label={`Seat ${id}`} disabled={taken(trip.id, id)} onClick={() => toggle(id)}>{id}</button>)
  })
  return (<>
    <button className="back" onClick={onBack}>Back to buses</button>
    <h2>Choose {q.pax > 1 ? `${q.pax} seats` : 'your seat'}</h2>
    <p className="mute">{trip.t} · {trip.c} · {dlabel(q.date)}</p>
    <div className="bus" aria-label="Bus seat map">{cells}</div>
    <div className="legend"><span>Open</span><span>Selected</span><span>Taken</span></div>
    <div className="card">
      <div className="sum"><span>Seats</span><b>{seats.join(', ') || 'None yet'}</b></div>
      <div className="sum"><span>Total</span><b>{naira(seats.length * trip.price)}</b></div>
      <button className="btn" disabled={seats.length !== q.pax} onClick={onNext}>Continue to payment</button>
    </div>
  </>)
}

function Pay({ q, trip, seats, onBack, onPaid }) {
  const [f, setF] = useState({ nm: '', ph: '', em: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const total = seats.length * trip.price
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const submit = e => {
    e.preventDefault()
    const ph = f.ph.replace(/\s/g, '')
    if (f.nm.trim().length < 3) return setErr('Enter the passenger’s full name.')
    if (!/^(\+234|0)\d{10}$/.test(ph)) return setErr('Enter a Nigerian phone number, like 08030000000.')
    if (!/^\S+@\S+\.\S+$/.test(f.em.trim())) return setErr('Enter a valid email address.')
    setErr(''); setBusy(true)
    const ref = 'PT-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    pay({
      email: f.em.trim(), amount: total, ref,
      metadata: { name: f.nm.trim(), phone: ph, route: `${q.from}-${q.to}`, seats },
      onCancel: () => { setBusy(false); setErr('Payment was cancelled. You can try again.') },
      onSuccess: async (reference) => {
        if (!(await verify(reference))) { setBusy(false); return setErr('We could not confirm your payment. If you were charged, contact support with ref ' + reference) }
        const b = { ref: reference, nm: f.nm.trim(), from: q.from, to: q.to, date: q.date, t: trip.t, c: trip.c, seats, total }
        saveBooking(b); onPaid(b)
      },
    })
  }
  return (<>
    <button className="back" onClick={onBack}>Back to seats</button>
    <h2>Passenger and payment</h2>
    <form className="card" onSubmit={submit} noValidate><div className="row">
      <div className="full"><label htmlFor="nm">Full name</label><input id="nm" autoComplete="name" value={f.nm} onChange={set('nm')} /></div>
      <div><label htmlFor="ph">Phone</label><input id="ph" type="tel" inputMode="tel" placeholder="0803 000 0000" autoComplete="tel" value={f.ph} onChange={set('ph')} /></div>
      <div><label htmlFor="em">Email</label><input id="em" type="email" autoComplete="email" value={f.em} onChange={set('em')} /></div>
      <div className="full">
        <div className="sum"><span>{seats.length} seat{seats.length > 1 ? 's' : ''} ({seats.join(', ')})</span><b>{naira(total)}</b></div>
        <p className="err" role="alert">{err}</p>
        <button className="btn" type="submit" disabled={busy}>{busy ? <><span className="spin" />Waiting for payment</> : `Pay ${naira(total)}`}</button>
      </div>
    </div></form>
  </>)
}

function Ticket({ b }) {
  const bars = [...b.ref].map((c, i) => <b key={i} style={{ width: 2 + c.charCodeAt(0) % 4 }} />)
  return (
    <div className="ticket">
      <div className="top"><div className="mute" style={{ color: 'inherit', opacity: .8 }}>{dlabel(b.date)} · {b.t}</div><h2>{b.from} to {b.to}</h2></div>
      <div className="mid">
        <div><div className="mute">Passenger</div><b>{b.nm}</b></div><div><div className="mute">Class</div><b>{b.c}</b></div>
        <div><div className="mute">Seats</div><b>{b.seats.join(', ')}</b></div><div><div className="mute">Paid</div><b>{naira(b.total)}</b></div>
      </div>
      <div className="bot"><div className="bars" aria-hidden="true">{bars}{bars}{bars}</div><b>{b.ref}</b><div className="mute">Show this at the terminal. Arrive 30 minutes early.</div></div>
    </div>)
}

export default function App() {
  const [view, setView] = useState('book')
  const [step, setStep] = useState('search')
  const [q, setQ] = useState({ from: 'Lagos', to: 'Abuja', date: today(), pax: 1 })
  const [trip, setTrip] = useState(null)
  const [seats, setSeats] = useState([])
  const [booking, setBooking] = useState(null)
  const go = s => { setStep(s); window.scrollTo(0, 0) }
  const restart = () => { setView('book'); go('search') }
  const trips = loadBookings()

  return (
    <div className="wrap">
      <header>
        <div className="logo">Peace<i>Transit</i></div>
        <nav aria-label="Main">
          <button aria-pressed={view === 'book'} onClick={() => setView('book')}>Book</button>
          <button aria-pressed={view === 'trips'} onClick={() => setView('trips')}>My trips</button>
        </nav>
      </header>
      <main>
        {view === 'trips' ? (<>
          <section className="hero"><h1>My trips</h1></section>
          {trips.length ? trips.map(b => <Ticket key={b.ref} b={b} />) : <><div className="card">No trips yet. Book your first bus and your ticket will show up here.</div><button className="btn" onClick={restart}>Find buses</button></>}
        </>) : step === 'search' ? <Search q={q} setQ={setQ} onNext={() => go('results')} />
        : step === 'results' ? <Results q={q} onBack={() => go('search')} onPick={t => { setTrip(t); setSeats([]); go('seats') }} />
        : step === 'seats' ? <Seats q={q} trip={trip} seats={seats} setSeats={setSeats} onBack={() => go('results')} onNext={() => go('pay')} />
        : step === 'pay' ? <Pay q={q} trip={trip} seats={seats} onBack={() => go('seats')} onPaid={b => { setBooking(b); go('done') }} />
        : (<>
          <section className="hero"><h1>You’re booked.</h1><p>Payment received. Your ticket is saved under My trips.</p></section>
          <Ticket b={booking} /><button className="btn alt" onClick={restart}>Book another trip</button>
        </>)}
      </main>
      <footer>© 2026 Peace Mass Transit</footer>
    </div>)
}
