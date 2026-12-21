'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.join(__dirname, '..');
const SCHEMA = fs.readFileSync(path.join(ROOT, 'db', 'schema.sql'), 'utf8');
const COLUMNS = ['id', 'title', 'domain', 'mode', 'location', 'skills', 'openings', 'duration_weeks', 'apply_by',
  'applications_open', 'summary', 'team', 'organisation'];

function openDb(file = process.env.DB_FILE || path.join(ROOT, 'data', 'board.db')) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  return db;
}

function toRow(item) {
  return COLUMNS.map((c) => {
    if (c === 'skills') return JSON.stringify(item.skills || []);
    if (c === 'applications_open') return item.applications_open === false ? 0 : 1;
    return item[c] ?? (c === 'summary' || c === 'team' ? '' : c === 'organisation' ? 'Tarang Learning Collective' : null);
  });
}

function seed(db, records) {
  const insert = db.prepare(`INSERT INTO internships (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`);
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM applications; DELETE FROM internships;');
    for (const item of records) insert.run(...toRow(item));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return records.length;
}

module.exports = { openDb, seed, toRow, COLUMNS };
