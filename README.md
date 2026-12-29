# Loan EMI Calculator

A loan EMI calculator built for the Credit Samadhaan Stage 2 task
(Backend Developer role), so it is built backend-first: a layered
Express API does the calculation, and a minimalist React UI sits on top.

Enter a loan amount, yearly interest rate and tenure in months. You get
the monthly EMI, total interest, total payment, a principal-vs-interest
breakdown, and a month-by-month repayment schedule.

Example: ₹5,00,000 at 12% for 60 months → EMI ₹11,122, total interest
₹1,67,333, total payment ₹6,67,333.

## Architecture

```
React UI (src/)  --POST /api/emi/calculate-->  Express API (server/)
                                                    |
routes -> controllers -> services -> src/emi.js (pure maths, shared)
```

- `server/routes/` — URL mapping only
- `server/controllers/` — HTTP in/out, no business logic
- `server/services/` — validation + business logic
- `src/emi.js` — EMI formula, validation and amortization schedule.
  Pure functions with no framework code, shared by the API and the UI,
  so both always agree on the numbers.
- `api/` — the same service exposed as Vercel serverless functions,
  so the deployed site has a working backend without a separate host.

## Backend practices used

- Layered architecture (routes / controllers / services), app factory
  separate from server startup so tests can import the app
- Field-by-field request validation: every problem reported at once,
  with `400` and per-field details; wrong types and out-of-range
  values rejected, never crashed on
- One error shape everywhere: `{ error: { code, message, details? } }`,
  central error handler, no stack traces leaked to clients
- Malformed JSON → `400`, oversized body → `413`, unknown route → `404`
- Security headers, `x-powered-by` disabled, JSON body size limit,
  CORS via env, per-IP rate limiting (`429`)
- Request IDs (`x-request-id`) echoed on every response
- Config from environment variables only (`.env.example`), health
  endpoint (`GET /api/health`), graceful shutdown on SIGTERM/SIGINT
- Tests over real HTTP for the API, unit tests for the maths

## API

```bash
curl -X POST http://localhost:4000/api/emi/calculate \
  -H 'content-type: application/json' \
  -d '{"amount": 500000, "annualRate": 12, "months": 60, "includeSchedule": true}'
```

```json
{
  "data": {
    "amount": 500000, "annualRate": 12, "months": 60,
    "emi": 11122, "totalInterest": 167333, "totalPayment": 667333,
    "schedule": [
      { "month": 1, "emi": 11122, "principal": 6122, "interest": 5000, "balance": 493878 }
    ]
  }
}
```

`includeSchedule` is optional. `GET /api/health` returns service status.

## How the maths works

EMI formula: `EMI = P × r × (1+r)^n / ((1+r)^n − 1)`, where P is the loan
amount, r is the monthly interest rate (yearly rate ÷ 12 ÷ 100) and n is
the number of months. A 0% rate simply splits the amount evenly. The
schedule charges interest on the remaining balance each month; the last
month clears the balance exactly, so rounding leaves nothing behind.

## Run it

```bash
npm install
npm run server   # API on http://localhost:4000
npm run dev      # UI on http://localhost:5173 (proxies /api to the server)
npm test         # unit + API tests
npm run build    # production UI build
```
