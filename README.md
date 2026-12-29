# Loan EMI Calculator

A small React web component built for the Credit Samadhaan Stage 2 task.

Enter a loan amount, yearly interest rate and tenure in months. The page
shows the monthly EMI, total interest and total payment, updating live as
you type. Invalid inputs show a clear message instead of a wrong result.

## How it works

EMI formula: `EMI = P × r × (1+r)^n / ((1+r)^n − 1)`, where P is the loan
amount, r is the monthly interest rate (yearly rate ÷ 12 ÷ 100) and n is
the number of months. A 0% rate simply splits the amount evenly.

Example: ₹5,00,000 at 12% for 60 months gives an EMI of ₹11,122 and total
interest of ₹1,67,333.

## Files

- `src/App.jsx` — the calculator UI
- `src/emi.js` — EMI maths and input validation, kept separate so it can be tested
- `tests/emi.test.js` — tests for the formula and validation

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```
