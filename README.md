Tarang Learning Collective — Production Internship Board & Secure Application Portal

A full-stack web application combining an accessible, responsive frontend internship board with a hardened Node.js, Express, and SQLite (node:sqlite) REST API, deployed to production on Render.

Live Deployment & Walkthrough Video

• Live Application: https://internship-board-capstone.onrender.com
• Health Check: https://internship-board-capstone.onrender.com/api/health
• Readiness Check: https://internship-board-capstone.onrender.com/api/ready
• Walkthrough Video (Google Drive): https://drive.google.com/file/d/1r1VMyyUjc8HELaq5RS4JBMSTrxGY4brp/view?usp=drive_link

Setup & Run Locally

bash
npm install
npm run seed
npm start
Use code with caution.
Open http://localhost:3000 in your browser to browse internships and submit applications.

Automated Tests & Production Smoke Check

Run the full unit, security, and operational test suite (27 tests):
bash
npm test
Use code with caution.
Run the post-deploy smoke check against the live Render instance:
bash
node scripts/smoke-check.mjs https://internship-board-capstone.onrender.com
Use code with caution.
text
PASS  GET /api/health is 200
PASS  GET /api/ready is 200
PASS  list returns the envelope
PASS  unknown id is 404 with the error envelope
PASS  security headers present
PASS  home page loads in under 2 seconds

All checks passed
Use code with caution.

Production & Engineering Decisions

• SQLite Persistence Strategy: Deployed on Render's free tier (which uses an ephemeral disk across deploys). On startup, src/server.js checks if the internships table is empty and automatically seeds the 24 baseline listings from data/internships.json so the live demo is always populated immediately after deploy.
• Structured JSON Logging & PII Redaction: src/logger.js emits single-line JSON events with X-Request-Id tracing and automatically redacts sensitive fields (email, name, message, token, password, etc.) at any object depth, while logging req.path without query strings.
• Security Hardening: Enforces strict Content-Security-Policy, X-Content-Type-Options: nosniff, Referrer-Policy: no-referrer, X-Frame-Options: DENY, Permissions-Policy, parameterized ? SQL queries, shared client/server validation (shared/validate-application.js), and IP-based rate limiting (429 RATE_LIMITED).
• Resilient Client Fetching: public/fetch-json.js retries transient network errors and 5xx responses with exponential backoff without retrying 4xx client validation errors.
