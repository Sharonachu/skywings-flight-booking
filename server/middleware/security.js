/**
 * SkyWings Security & Rate Limiting Middleware
 * Zero external dependency implementation utilizing standard Node.js runtime.
 */

// 1. Comprehensive HTTP Security Headers (Helmet Equivalent)
export function securityHeaders(req, res, next) {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');

  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  const cspDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:*",
    "frame-ancestors 'self'"
  ].join('; ');
  res.setHeader('Content-Security-Policy', cspDirectives);

  res.removeHeader('X-Powered-By');
  next();
}

// 2. In-Memory Sliding Window Rate Limiter
export function createRateLimiter({ windowMs = 60 * 1000, max = 100, message = 'Too many requests, please try again later.' }) {
  const ipRequests = new Map();

  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of ipRequests.entries()) {
      const valid = timestamps.filter(t => now - t < windowMs);
      if (valid.length === 0) {
        ipRequests.delete(ip);
      } else {
        ipRequests.set(ip, valid);
      }
    }
  }, 120000);
  if (cleanupInterval.unref) cleanupInterval.unref();

  return (req, res, next) => {
    const ip = req.ip || req.connection?.remoteAddress || 'unknown-ip';
    const now = Date.now();
    const timestamps = (ipRequests.get(ip) || []).filter(t => now - t < windowMs);

    if (timestamps.length >= max) {
      res.setHeader('Retry-After', Math.ceil(windowMs / 1000));
      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', 0);
      return res.status(429).json({ error: message });
    }

    timestamps.push(now);
    ipRequests.set(ip, timestamps);

    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - timestamps.length));
    next();
  };
}

// 3. Centralized Error Handling Middleware
export function errorHandler(err, req, res, next) {
  console.error('Unhandled Server Error:', err);
  const status = err.status || err.statusCode || 500;
  const message = status === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error occurred.'
    : err.message || 'An unexpected error occurred.';

  res.status(status).json({
    error: message,
    status
  });
}

// 4. API 404 Route Boundary
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'API route not found: ' + req.method + ' ' + req.originalUrl,
    status: 404
  });
}

export const apiNotFoundHandler = notFoundHandler;
