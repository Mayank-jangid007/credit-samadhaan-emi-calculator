// Controllers only translate HTTP <-> service calls.
// No business logic and no maths here.
import { calculateLoan } from '../services/emi.service.js';

export function calculateEmiHandler(req, res, next) {
  try {
    const data = calculateLoan(req.body);
    res.status(200).json({ data });
  } catch (error) {
    next(error); // one central error handler formats every failure
  }
}

export function healthHandler(req, res) {
  res.status(200).json({
    data: {
      status: 'ok',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}
