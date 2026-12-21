'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { openDb, seed } = require('./db');
const { createApp } = require('./app');
const { createLogger } = require('./logger');

const PORT = Number(process.env.PORT) || 3000;
const logger = createLogger({ level: process.env.LOG_LEVEL || 'info' });
const db = openDb();

// Auto-seed if database is empty (helpful on ephemeral cloud disks like Render)
const countRow = db.prepare('SELECT COUNT(*) AS n FROM internships').get();
if (!countRow || countRow.n === 0) {
  const seedPath = path.join(__dirname, '..', 'data', 'internships.json');
  if (fs.existsSync(seedPath)) {
    const raw = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    const records = Array.isArray(raw) ? raw : raw.internships || [];
    const seeded = seed(db, records);
    logger.info('db_seeded', { count: seeded });
  }
}

const app = createApp(db, { logger });
app.listen(PORT, () => {
  logger.info('server_started', { port: PORT });
});
