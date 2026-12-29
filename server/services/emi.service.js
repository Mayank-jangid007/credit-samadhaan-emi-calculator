// Business logic lives here, not in the controller.
// It reuses the same pure maths module as the frontend (src/emi.js),
// so the API and the UI can never disagree on a number.
import { calculateEmi, buildSchedule, validateInputs } from '../../src/emi.js';
import { ApiError } from '../utils/ApiError.js';

// Validate the request body field by field, so the client gets
// every problem at once instead of one error per retry.
export function validateCalculateBody(body) {
  const details = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object.');
  }

  for (const field of ['amount', 'annualRate', 'months']) {
    if (body[field] === undefined) details[field] = `${field} is required.`;
    else if (typeof body[field] !== 'number') details[field] = `${field} must be a number.`;
  }
  if (body.includeSchedule !== undefined && typeof body.includeSchedule !== 'boolean') {
    details.includeSchedule = 'includeSchedule must be true or false.';
  }
  if (Object.keys(details).length > 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Please fix the highlighted fields.', details);
  }

  // Range checks (amount > 0, tenure within limits, ...) from the shared core.
  const rangeError = validateInputs(body.amount, body.annualRate, body.months);
  if (rangeError) {
    throw new ApiError(400, 'VALIDATION_ERROR', rangeError);
  }
}

export function calculateLoan(body) {
  validateCalculateBody(body);

  const { amount, annualRate, months, includeSchedule } = body;
  const result = calculateEmi(amount, annualRate, months);

  const data = {
    amount,
    annualRate,
    months,
    emi: result.emi,
    totalInterest: result.totalInterest,
    totalPayment: result.totalPayment,
  };

  if (includeSchedule) {
    data.schedule = buildSchedule(amount, annualRate, months).schedule;
  }

  return data;
}
