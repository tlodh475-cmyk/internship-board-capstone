'use strict';

function rateLimit({ windowMs = 10 * 60 * 1000, max = 5, now = Date.now } = {}) {
  const hits = new Map();

  return function limiter(req, res, next) {
    const currentTime = now();

    if (hits.size > 100) {
      for (const [key, entry] of hits.entries()) {
        if (entry.resetAt <= currentTime) hits.delete(key);
      }
    }

    const ip = req.ip || 'unknown';
    let entry = hits.get(ip);

    if (!entry || entry.resetAt <= currentTime) {
      entry = { count: 0, resetAt: currentTime + windowMs };
      hits.set(ip, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - currentTime) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        status: 'error',
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please try again later.',
        },
      });
    }

    next();
  };
}

function securityHeaders() {
  return function headers(req, res, next) {
    res.set(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
    );
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('X-Frame-Options', 'DENY');
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  };
}

module.exports = { rateLimit, securityHeaders };

