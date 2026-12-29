import { useEffect, useMemo, useState } from 'react';
import { calculateEmi, buildSchedule } from './emi.js';

// Format money in Indian style, e.g. 1,00,000.
const rupees = (value) => '₹' + value.toLocaleString('en-IN');

export default function App() {
  const [amount, setAmount] = useState('500000');
  const [rate, setRate] = useState('12');
  const [months, setMonths] = useState('60');
  const [apiResult, setApiResult] = useState(null);
  const [showAllMonths, setShowAllMonths] = useState(false);

  const inputs = useMemo(
    () => ({ amount: Number(amount), annualRate: Number(rate), months: Number(months) }),
    [amount, rate, months],
  );

  // Instant local result so typing never feels laggy...
  const localResult = useMemo(
    () => calculateEmi(inputs.amount, inputs.annualRate, inputs.months),
    [inputs],
  );
  const schedule = useMemo(
    () => (localResult.error ? [] : buildSchedule(inputs.amount, inputs.annualRate, inputs.months).schedule),
    [inputs, localResult.error],
  );

  // ...then confirm the same numbers from the backend API.
  // If the API is unreachable (e.g. static preview), the local result stands.
  useEffect(() => {
    if (localResult.error) {
      setApiResult(null);
      return undefined;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/emi/calculate', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(inputs),
          signal: controller.signal,
        });
        const body = await response.json();
        if (response.ok) setApiResult(body.data);
      } catch {
        setApiResult(null); // offline / no backend: keep local numbers
      }
    }, 300); // debounce: one request after typing pauses

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [inputs, localResult.error]);

  const result = apiResult || localResult;
  const principalShare = result.error
    ? 0
    : Math.round((inputs.amount / result.totalPayment) * 100);
  const visibleSchedule = showAllMonths ? schedule : schedule.slice(0, 12);

  return (
    <main className="page">
      <section className="card">
        <p className="eyebrow">Credit Samadhaan</p>
        <h1>Loan EMI Calculator</h1>

        <div className="fields">
          <label>
            Loan amount
            <span className="input-wrap">
              <input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <span className="suffix">₹</span>
            </span>
          </label>

          <label>
            Interest rate
            <span className="input-wrap">
              <input type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
              <span className="suffix">% / yr</span>
            </span>
          </label>

          <label>
            Tenure
            <span className="input-wrap">
              <input type="number" min="1" step="1" value={months} onChange={(e) => setMonths(e.target.value)} />
              <span className="suffix">months</span>
            </span>
          </label>
        </div>

        {result.error ? (
          <p className="error" role="alert">{result.error}</p>
        ) : (
          <>
            <div className="headline">
              <span>Monthly EMI</span>
              <strong>{rupees(result.emi)}</strong>
            </div>

            <div className="bar" aria-hidden="true">
              <div className="bar-principal" style={{ width: `${principalShare}%` }} />
            </div>
            <div className="legend">
              <span><i className="dot dot-principal" />Principal {rupees(inputs.amount)}</span>
              <span><i className="dot dot-interest" />Interest {rupees(result.totalInterest)}</span>
            </div>

            <div className="rows">
              <div><span>Total interest</span><strong>{rupees(result.totalInterest)}</strong></div>
              <div><span>Total payment</span><strong>{rupees(result.totalPayment)}</strong></div>
            </div>

            <details className="schedule">
              <summary>Repayment schedule</summary>
              <table>
                <thead>
                  <tr><th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th></tr>
                </thead>
                <tbody>
                  {visibleSchedule.map((row) => (
                    <tr key={row.month}>
                      <td>{row.month}</td>
                      <td>{rupees(row.emi)}</td>
                      <td>{rupees(row.principal)}</td>
                      <td>{rupees(row.interest)}</td>
                      <td>{rupees(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {schedule.length > 12 && (
                <button type="button" className="toggle" onClick={() => setShowAllMonths(!showAllMonths)}>
                  {showAllMonths ? 'Show first 12 months' : `Show all ${schedule.length} months`}
                </button>
              )}
            </details>
          </>
        )}
      </section>
    </main>
  );
}
