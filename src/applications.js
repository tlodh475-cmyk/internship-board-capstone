'use strict';
const express = require('express');
const { validateApplication } = require('../shared/validate-application');
const { fail, ok } = require('./app-helpers');
const { rateLimit } = require('./security');

function applicationsRouter(db, { limit = { windowMs: 10 * 60 * 1000, max: 50 }, logger } = {}) {
  const router = express.Router();

  router.post('/api/internships/:id/applications', rateLimit(limit), (req, res) => {
    const internshipId = req.params.id;
    const internship = db
      .prepare('SELECT id, applications_open FROM internships WHERE id = ?')
      .get(internshipId);

    if (!internship) {
      return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    }

    if (internship.applications_open === 0) {
      return fail(res, 409, 'APPLICATIONS_CLOSED', 'Applications are closed for this internship');
    }

    const result = validateApplication(req.body || {});
    if (!result.ok) {
      const details = Object.entries(result.errors).map(([field, message]) => ({ field, message }));
      return fail(res, 400, 'VALIDATION_ERROR', 'Some fields are not valid', details);
    }

    const { name, email, portfolio_url, message } = result.clean;

    try {
      const info = db
        .prepare(
          `INSERT INTO applications (internship_id, applicant_name, applicant_email, portfolio_url, message)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(internshipId, name, email, portfolio_url, message);

      const newId = Number(info.lastInsertRowid);
      const saved = db
        .prepare('SELECT id, internship_id, created_at FROM applications WHERE id = ?')
        .get(newId);

      if (logger) {
        logger.info('application_saved', {
          internship_id: internshipId,
          application_id: newId,
          request_id: req.id,
        });
      }

      return ok(res, saved, {}, 201);
    } catch (error) {
      if (error && typeof error.message === 'string' && error.message.includes('UNIQUE')) {
        return fail(res, 409, 'DUPLICATE_APPLICATION', 'You have already applied for this internship');
      }
      throw error;
    }
  });

  return router;
}

module.exports = { applicationsRouter };

