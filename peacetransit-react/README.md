# PeaceTransit

Inter-city bus booking for Nigeria. Search a route, pick seats on a seat map, pay with Paystack, and keep your ticket in the app.

**Live demo:** _add your Netlify link_

## Features
- Route search across 8 cities, with distance-based pricing
- Four daily departures, Standard and Executive classes
- Interactive seat map with taken seats and multi-passenger selection
- Form validation (Nigerian phone numbers, email)
- Paystack checkout (card, bank transfer, USSD) in test mode
- Server-side payment verification (Netlify Function)
- Tickets with booking reference, saved under My trips (localStorage)
- Responsive, accessible, dark mode

## Tech stack
React 18, Vite, Paystack Inline JS, Netlify Functions

## Run locally
```bash
npm install
cp .env.example .env     # add your Paystack test public key
npm run dev
```
Without a key, the app falls back to a simulated payment so the flow still works.

## Paystack setup (test mode)
1. Create a Paystack account and open Settings > API Keys & Webhooks.
2. Copy the **test public key** (`pk_test_...`) into `.env` as `VITE_PAYSTACK_PUBLIC_KEY`.
3. Use Paystack's test cards, for example `4084 0840 8408 4081`, any future expiry, CVV `408`.

## Deploy to Netlify
1. Push this repo to GitHub and import it in Netlify (build settings come from `netlify.toml`).
2. Add environment variables: `VITE_PAYSTACK_PUBLIC_KEY` and `PAYSTACK_SECRET_KEY` (test secret key).
3. After a successful payment, the app calls `/.netlify/functions/verify`, which confirms the transaction with Paystack before issuing the ticket.

## Known limitations / next steps
- Bookings, seat availability and tickets are stored in the browser. A real deployment needs a database (for example Supabase) so seats cannot be double-booked.
- Add a Paystack webhook to confirm payments even if the user closes the page.
- Add user accounts and email or SMS confirmation.
