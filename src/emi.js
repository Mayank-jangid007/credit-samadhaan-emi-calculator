// Pure EMI maths, kept separate from React so it is easy to test.

// Check the three inputs and return a friendly error, or null if all good.
export function validateInputs(amount, annualRate, months) {
  if (!Number.isFinite(amount) || amount <= 0) return 'Enter a loan amount greater than 0.';
  if (amount > 100000000) return 'Loan amount looks too large. Please check it.';
  if (!Number.isFinite(annualRate) || annualRate < 0) return 'Interest rate cannot be negative.';
  if (annualRate > 100) return 'Interest rate looks too high. Please check it.';
  if (!Number.isInteger(months) || months <= 0) return 'Tenure must be at least 1 month.';
  if (months > 600) return 'Tenure cannot be more than 600 months (50 years).';
  return null;
}

// Standard EMI formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
// P = loan amount, r = monthly interest rate, n = number of months.
export function calculateEmi(amount, annualRate, months) {
  const error = validateInputs(amount, annualRate, months);
  if (error) return { error };

  const monthlyRate = annualRate / 12 / 100;

  // Zero interest is a simple split, and avoids dividing by zero.
  const emi = monthlyRate === 0
    ? amount / months
    : (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);

  const totalPayment = emi * months;
  const totalInterest = totalPayment - amount;

  return {
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayment: Math.round(totalPayment),
  };
}

// Month-by-month repayment table (amortization schedule).
// Each month: interest is charged on the remaining balance, the rest of
// the EMI repays principal. The last month clears whatever is left, so
// rounding never leaves a few rupees hanging.
export function buildSchedule(amount, annualRate, months) {
  const error = validateInputs(amount, annualRate, months);
  if (error) return { error };

  const { emi } = calculateEmi(amount, annualRate, months);
  const monthlyRate = annualRate / 12 / 100;
  let balance = amount;
  const schedule = [];

  for (let month = 1; month <= months; month += 1) {
    const interest = Math.round(balance * monthlyRate);
    const isLastMonth = month === months;
    const principal = isLastMonth ? balance : Math.min(emi - interest, balance);
    balance -= principal;
    schedule.push({
      month,
      emi: principal + interest,
      principal,
      interest,
      balance,
    });
  }

  return { schedule };
}
