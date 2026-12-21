'use strict';
const express = require('express');

/**
 * GET /health -> 200 { status: "ok", data: { uptime_s, version } }        (is the process alive?)
 * GET /ready  -> 200 { status: "ok", data: { db: "ok" } } when SELECT 1 works,
 *                503 { status: "error", error: { code: "NOT_READY", message } } when it throws.
 */
function healthRouter(db, { version = process.env.APP_VERSION || 'dev' } = {}) {
  const router = express.Router();

  router.get('/health', (req, res) => {
    return res.status(200).json({
      status: 'ok',
      data: {
        uptime_s: Math.round(process.uptime()),
        version,
      },
    });
  });

  router.get('/ready', (req, res) => {
    try {
      db.prepare('SELECT 1').get();
      return res.status(200).json({
        status: 'ok',
        data: { db: 'ok' },
      });
    } catch (error) {
      return res.status(503).json({
        status: 'error',
        error: {
          code: 'NOT_READY',
          message: 'Database is not available',
        },
      });
    }
  });

  return router;
}

module.exports = { healthRouter };

