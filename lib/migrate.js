'use strict';
// One-time copy from an old PostgreSQL database (MIGRATE_FROM_URL) into the current one (DATABASE_URL).
// Runs only when the current database has no users yet, so it is safe to leave the variable set for a deploy or two.

const TABLES = ['users', 'sessions', 'questions', 'attempts', 'submissions', 'messages', 'meta', 'codes', 'logins', 'daily', 'events'];
const SERIAL = ['users', 'questions', 'attempts', 'submissions', 'messages', 'logins'];

async function copyFrom(fromUrl, toUrl, log = console.log) {
  const { cleanUrl } = require('./db');
  fromUrl = cleanUrl(fromUrl); toUrl = cleanUrl(toUrl);
  if (!fromUrl || !toUrl || fromUrl === toUrl) return { skipped: 'no source' };
  const pg = require('pg');
  const ssl = (u) => (/localhost|127\.0\.0\.1/.test(u) ? false : { rejectUnauthorized: false });
  const src = new pg.Pool({ connectionString: fromUrl, ssl: ssl(fromUrl), max: 2 });
  const dst = new pg.Pool({ connectionString: toUrl, ssl: ssl(toUrl), max: 2 });
  try {
    const have = Number((await dst.query('SELECT COUNT(*) AS n FROM users')).rows[0].n);
    if (have > 0) { log(`[migrate] skipped: new database already has ${have} users`); return { skipped: 'target has data' }; }
    const client = await dst.connect();
    const counts = {};
    try {
      await client.query('BEGIN');
      await client.query(`TRUNCATE ${TABLES.join(', ')} RESTART IDENTITY CASCADE`);
      for (const t of TABLES) {
        const { rows } = await src.query(`SELECT * FROM ${t}`);
        counts[t] = rows.length;
        if (!rows.length) continue;
        const cols = Object.keys(rows[0]);
        for (let i = 0; i < rows.length; i += 200) {
          const chunk = rows.slice(i, i + 200);
          const vals = [];
          const tuples = chunk.map((r, j) => `(${cols.map((c, k) => { vals.push(r[c]); return `$${j * cols.length + k + 1}`; }).join(',')})`);
          await client.query(`INSERT INTO ${t} (${cols.map((c) => `"${c}"`).join(',')}) VALUES ${tuples.join(',')}`, vals);
        }
      }
      for (const t of SERIAL) {
        await client.query(`SELECT setval(pg_get_serial_sequence('${t}', 'id'), COALESCE((SELECT MAX(id) FROM ${t}), 0) + 1, false)`);
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
    log('[migrate] copied ' + Object.entries(counts).map(([t, n]) => `${t}=${n}`).join(' '));
    return { copied: counts };
  } finally {
    await src.end();
    await dst.end();
  }
}

module.exports = { copyFrom };
