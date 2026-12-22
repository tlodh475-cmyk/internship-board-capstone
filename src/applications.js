'use strict';
const express = require('express');
const { validateApplication } = require('../shared/validate-application');
const { fail, ok } = require('./app-helpers');
const { rateLimit } = require('./security');

/**
 * POST /api/internships/:id/applications
 * 201 { status: "ok", data: { id, internship_id, created_at } }
 * 400 VALIDATION_ERROR (details: [{ field, message }]), 404 NOT_FOUND,
 * 409 APPLICATIONS_CLOSED or DUPLICATE_APPLICATION, 429 RATE_LIMITED
 */
function applicationsRouter(db, { limit = { windowMs: 10 * 60 * 1000, max: 50 }, logger } = {}) {
  const router = express.Router();

  router.post('/api/internships/:id/applications', rateLimit(limit), (req, res) => {
    // TODO 1: look up the internship with a ? placeholder -> 404 if missing
    // TODO 2: applications_open === 0 -> 409 APPLICATIONS_CLOSED
    // TODO 3: const result = validateApplication(req.body || {}); not ok -> 400 with details built from result.errors
    // TODO 4: INSERT with placeholders, using result.clean. A UNIQUE error means the same email already
    //         applied (the column is COLLATE NOCASE) -> 409 DUPLICATE_APPLICATION. Hint: error.message includes 'UNIQUE'.
    // TODO 5: log one line WITHOUT the name, email, URL or message, e.g. "application saved internship=INT-101 id=7"
    return fail(res, 501, 'NOT_IMPLEMENTED', 'Not built yet');
  });

  return router;
}

module.exports = { applicationsRouter };
