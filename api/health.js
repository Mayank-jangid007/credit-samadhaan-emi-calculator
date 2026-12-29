// Vercel serverless version of GET /api/health.
export default function handler(req, res) {
  res.status(200).json({
    data: { status: 'ok', timestamp: new Date().toISOString() },
  });
}
