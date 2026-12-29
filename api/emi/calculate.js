// Vercel serverless version of POST /api/emi/calculate.
// Same service layer as the Express server, so behaviour is identical
// whether the API runs as a long-lived server or as a function.
import { calculateLoan } from '../../server/services/emi.service.js';
import { ApiError } from '../../server/utils/ApiError.js';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' },
    });
  }

  try {
    return res.status(200).json({ data: calculateLoan(req.body) });
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        error: { code: error.code, message: error.message, details: error.details },
      });
    }
    console.error(error);
    return res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
    });
  }
}
