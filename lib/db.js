'use strict';
// Tiny database adapter: PostgreSQL in production (DATABASE_URL + the "pg" package),
// built-in node:sqlite for local development and tests. SQL is written with $1, $2 … placeholders.

const PG_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, pass TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student', premium INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, premium_until TEXT, last_login TEXT, remind INTEGER NOT NULL DEFAULT 0, last_remind TEXT, ref_code TEXT, referred_by INTEGER);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf TEXT NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY, section TEXT NOT NULL, passage TEXT NOT NULL DEFAULT '', prompt TEXT NOT NULL,
  options TEXT NOT NULL, answer INTEGER NOT NULL, explanation TEXT NOT NULL DEFAULT '',
  premium INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0, test_no INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS attempts (
  id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, created_at TEXT NOT NULL, test_no INTEGER NOT NULL DEFAULT 1, parts TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task TEXT NOT NULL, body TEXT NOT NULL, words INTEGER NOT NULL, feedback TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL, reviewed_at TEXT, test_no INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, body TEXT NOT NULL,
  created_at TEXT NOT NULL, handled INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS codes (
  email TEXT NOT NULL, purpose TEXT NOT NULL, code_hash TEXT NOT NULL, data TEXT NOT NULL DEFAULT '',
  expires_at TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (email, purpose));
CREATE TABLE IF NOT EXISTS daily (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, day TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL,
  PRIMARY KEY (user_id, day));
CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind));
CREATE TABLE IF NOT EXISTS logins (
  id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
`;
// Columns added after the first release (Postgres databases created before them).
const PG_MIGRATIONS = `
ALTER TABLE questions ADD COLUMN IF NOT EXISTS test_no INTEGER NOT NULL DEFAULT 1;
ALTER TABLE attempts ADD COLUMN IF NOT EXISTS test_no INTEGER NOT NULL DEFAULT 1;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS test_no INTEGER NOT NULL DEFAULT 1;
CREATE INDEX IF NOT EXISTS questions_test ON questions (test_no, section, sort);
ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_until TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TEXT;
CREATE INDEX IF NOT EXISTS logins_user ON logins (user_id, created_at);
ALTER TABLE attempts ADD COLUMN IF NOT EXISTS parts TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS remind INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_remind TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS ref_code TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by INTEGER;
`;
const SQLITE_SCHEMA = PG_SCHEMA.replace(/SERIAL PRIMARY KEY/g, 'INTEGER PRIMARY KEY AUTOINCREMENT');

// Neon's copied strings end with "&channel_binding=require"; older pg versions reject that option.
const cleanUrl = (u) => (u ? u.replace(/[?&]channel_binding=[^&]*/g, (m) => (m[0] === '?' ? '?' : '')).replace(/\?&/, '?').replace(/\?$/, '') : u);

async function open(url = process.env.DATABASE_URL) {
  url = cleanUrl(url);
  if (url) {
    let pg;
    try { pg = require('pg'); } catch (e) { throw new Error('DATABASE_URL is set but the "pg" package is not installed'); }
    const ssl = /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false };
    const pool = new pg.Pool({ connectionString: url, ssl, max: 5 });
    await pool.query(PG_SCHEMA);
    await pool.query(PG_MIGRATIONS);
    return {
      kind: 'pg',
      async all(sql, params = []) { return (await pool.query(sql, params)).rows; },
      async get(sql, params = []) { return (await pool.query(sql, params)).rows[0]; },
      async run(sql, params = []) { await pool.query(sql, params); },
      async close() { await pool.end(); },
    };
  }
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(process.env.SQLITE_FILE || ':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SQLITE_SCHEMA);
  const prep = (sql) => db.prepare(sql.replace(/\$\d+/g, '?'));
  return {
    kind: 'sqlite',
    async all(sql, params = []) { return prep(sql).all(...params); },
    async get(sql, params = []) { return prep(sql).get(...params); },
    async run(sql, params = []) { prep(sql).run(...params); },
    async close() { db.close(); },
  };
}

module.exports = { open, cleanUrl };
