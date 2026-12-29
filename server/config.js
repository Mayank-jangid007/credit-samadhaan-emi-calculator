// All environment settings in one place. Nothing else reads process.env.
export const config = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  // Comma-separated list of allowed browser origins, or * for any.
  corsOrigin: process.env.CORS_ORIGIN || '*',
  rateLimit: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: Number(process.env.RATE_LIMIT_MAX) || 100,
  },
};
