import { randomUUID } from 'node:crypto';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

// Small, dependency-free versions of the usual production middleware.

// Every request gets an id, echoed back so logs and responses can be matched.
export function requestId(req, res, next) {
  req.id = req.headers['x-request-id'] || randomUUID();
  res.setHeader('x-request-id', req.id);
  next();
}

// Basic security headers (what helmet sets, trimmed to what an API needs).
export function securityHeaders(req, res, next) {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'no-referrer');
  res.setHeader('cache-control', 'no-store');
  next();
}

export function cors(req, res, next) {
  res.setHeader('access-control-allow-origin', config.corsOrigin);
  res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
  res.setHeader('access-control-allow-headers', 'content-type, x-request-id');
  if (req.method === 'OPTIONS') return res.status(204).end();
  return next();
}

// Simple fixed-window rate limit per IP. In-memory is fine for one
// instance; a shared store (Redis) would be the next step at scale.
export function rateLimit({ windowMs, maxRequests }) {
  const hits = new Map(); // ip -> { count, resetAt }

  return (req, res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);

    if (!entry || now > entry.resetAt) {
      hits.set(req.ip, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      return next(new ApiError(429, 'RATE_LIMITED', 'Too many requests. Please slow down.'));
    }
    return next();
  };
}
