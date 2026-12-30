'use strict';
const crypto = require('node:crypto');

const SESSION_DAYS = 14;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && crypto.timingSafeEqual(known, test);
}

const token = () => crypto.randomBytes(32).toString('hex');

// One device at a time: a new login marks the account's other sessions as replaced.
async function createSession(db, userId, { single = true } = {}) {
  if (single) await db.run("UPDATE sessions SET expires_at = 'replaced' WHERE user_id = $1", [userId]);
  const id = token();
  const csrf = token();
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await db.run('INSERT INTO sessions (id, user_id, csrf, expires_at) VALUES ($1, $2, $3, $4)', [id, userId, csrf, expires]);
  return { id, csrf };
}

async function loadSession(db, id) {
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;
  const row = await db.get(
    `SELECT s.id AS sid, s.csrf, s.expires_at, u.id, u.email, u.name, u.role, u.premium, u.premium_until, u.active
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = $1`, [id]);
  if (!row) return null;
  if (row.expires_at === 'replaced') {
    await db.run('DELETE FROM sessions WHERE id = $1', [id]);
    return { replaced: true };
  }
  if (row.expires_at < new Date().toISOString() || !Number(row.active)) {
    await db.run('DELETE FROM sessions WHERE id = $1', [id]);
    return null;
  }
  return {
    sid: row.sid, csrf: row.csrf,
    user: { id: Number(row.id), email: row.email, name: row.name, role: row.role, premiumUntil: row.premium_until || null,
      premium: !!Number(row.premium) && (!row.premium_until || row.premium_until > new Date().toISOString()) },
  };
}

async function destroySession(db, id) {
  if (id) await db.run('DELETE FROM sessions WHERE id = $1', [id]);
}

// Simple in-memory limiter for login attempts: 8 tries per 15 minutes per key.
const attempts = new Map();
function rateLimited(key, max = 8, windowMs = 15 * 60e3) {
  const now = Date.now();
  const list = (attempts.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  attempts.set(key, list);
  return list.length > max;
}
function resetLimit(key) { attempts.delete(key); }

module.exports = { hashPassword, verifyPassword, token, createSession, loadSession, destroySession, rateLimited, resetLimit };
