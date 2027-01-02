'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dbLib = require('./lib/db');
const auth = require('./lib/auth');
const mail = require('./lib/mail');
const V = require('./lib/views');
const { TESTS, FREE_TESTS, byNumber, writingTask } = require('./lib/tests');

const PROD = process.env.NODE_ENV === 'production';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const STATIC = { '/static/style.css': ['style.css', 'text/css; charset=utf-8'], '/static/app.js': ['app.js', 'text/javascript; charset=utf-8'] };
const staticCache = {};

/* ---------- helpers ---------- */
function parseCookies(h = '') {
  const out = {};
  h.split(';').forEach((p) => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}
function cookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${PROD ? '; Secure' : ''}`;
}
function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(Object.assign(new Error('Body too large'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString('utf8')))));
    req.on('error', reject);
  });
}
const send = (res, status, html, headers = {}) => { res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers }); res.end(html); };
const redirect = (res, to, headers = {}) => { res.writeHead(303, { Location: to, ...headers }); res.end(); };
const clean = (s, max) => String(s ?? '').trim().slice(0, max);
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const now = () => new Date().toISOString();
const words = (t) => (String(t).trim().match(/\S+/g) || []).length;
const taskTitle = (key) => { const w = writingTask(key); return w ? `Mock test ${key.split('-')[0]} · ${w.title}` : key; };

// Flash messages travel in a short-lived signed cookie.
const FLASH_KEY = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
function flashCookie(type, text) {
  const v = Buffer.from(JSON.stringify({ type, text })).toString('base64url');
  const sig = crypto.createHmac('sha256', FLASH_KEY).update(v).digest('base64url');
  return cookie('flash', `${v}.${sig}`, 60);
}
function readFlash(raw) {
  if (!raw) return null;
  const [v, sig] = raw.split('.');
  const good = crypto.createHmac('sha256', FLASH_KEY).update(v || '').digest('base64url');
  if (!sig || sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { return JSON.parse(Buffer.from(v, 'base64url').toString('utf8')); } catch { return null; }
}

/* ---------- app ---------- */
async function createApp(options = {}) {
  const db = options.db || (await dbLib.open());
  if (!options.db && db.kind === 'pg' && process.env.MIGRATE_FROM_URL) {
    try { await require('./lib/migrate').copyFrom(process.env.MIGRATE_FROM_URL, process.env.DATABASE_URL); }
    catch (e) { console.error('[migrate] failed:', e.message); }
  }
  await seed(db);

  const routes = [];
  const on = (method, pattern, handler, opts = {}) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '(\\d+)'; }) + '/?$');
    routes.push({ method, re, keys, handler, ...opts });
  };

  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
  const track = async (kind) => { try { await db.run('INSERT INTO events (day, kind, n) VALUES ($1, $2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = events.n + 1', [today(), kind]); } catch (e) { /* stats never break a page */ } };
  const canOpen = (user, t) => !t.premium || (user && (user.premium || user.role === 'admin'));
  async function questions(n, section) {
    const rows = await db.all('SELECT * FROM questions WHERE test_no = $1 AND section = $2 ORDER BY sort, id', [n, section]);
    const t = byNumber(n);
    const partOf = (sort) => { const m = t && t.questions.find((x) => x.section === section && x.sort === Number(sort)); return m ? m.part : ''; };
    return rows.map((q) => ({ ...q, id: Number(q.id), answer: Number(q.answer), options: JSON.parse(q.options), part: partOf(q.sort) }));
  }
  async function bestScores(userId) {
    const rows = await db.all('SELECT test_no, section, MAX(score * 100 / total) AS best FROM attempts WHERE user_id = $1 GROUP BY test_no, section', [userId]);
    const out = {};
    rows.forEach((r) => { (out[Number(r.test_no)] ||= {})[r.section] = Number(r.best); });
    return out;
  }

  /* public pages */
  on('GET', '/', async (ctx) => {
    const users = await db.get("SELECT COUNT(*) AS n FROM users WHERE role = 'student'");
    const qs = await db.get('SELECT COUNT(*) AS n FROM questions');
    return V.home(ctx, { users: Number(users.n), questions: Number(qs.n), tests: TESTS.length });
  });
  on('GET', '/about-tef', (ctx) => V.aboutTef(ctx));
  on('GET', '/pricing', (ctx) => V.pricing(ctx, { premiumTests: TESTS.length - FREE_TESTS }));
  on('GET', '/nclc', (ctx) => V.nclc(ctx));
  on('GET', '/privacy', (ctx) => V.privacy(ctx));
  on('GET', '/contact', (ctx) => V.contact(ctx, ctx.query.get('topic')));
  on('POST', '/contact', async (ctx) => {
    const name = clean(ctx.body.name, 80), email = clean(ctx.body.email, 200).toLowerCase(), body = clean(ctx.body.body, 4000);
    if (!name || !validEmail(email) || !body) return ctx.back('/contact', 'err', 'Please fill in your name, a valid email and a message.');
    if (auth.rateLimited('contact:' + ctx.ip, 5, 60 * 60e3)) return ctx.back('/contact', 'err', 'Too many messages. Please try again later.');
    await db.run('INSERT INTO messages (name, email, body, created_at) VALUES ($1, $2, $3, $4)', [name, email, body, now()]);
    return ctx.back('/', 'ok', 'Thanks! Your message was sent. We usually reply within 24 hours.');
  });

  /* auth */
  on('GET', '/signup', (ctx) => {
    if (ctx.user) return ctx.go('/dashboard');
    const ref = String(ctx.query.get('ref') || '').toLowerCase();
    if (/^[a-z0-9]{6,10}$/.test(ref)) ctx.setCookie(cookie('ref', ref, 30 * 86400));
    return V.authForm(ctx, 'signup');
  });
  on('GET', '/login', (ctx) => (ctx.user ? ctx.go('/dashboard') : V.authForm(ctx, 'login')));
  // One-time email codes (sign-up verification and password reset).
  const sha = (x) => require('node:crypto').createHash('sha256').update(String(x)).digest('hex');
  const newCode = async (email, purpose, data = '') => {
    const code = String(require('node:crypto').randomInt(0, 1e6)).padStart(6, '0');
    await db.run('DELETE FROM codes WHERE email = $1 AND purpose = $2', [email, purpose]);
    await db.run('INSERT INTO codes (email, purpose, code_hash, data, expires_at, tries) VALUES ($1, $2, $3, $4, $5, 0)',
      [email, purpose, sha(code), data, new Date(Date.now() + 15 * 60e3).toISOString()]);
    return code;
  };
  // Returns the stored row when the code matches, otherwise an error message.
  const checkCode = async (email, purpose, code) => {
    const row = await db.get('SELECT * FROM codes WHERE email = $1 AND purpose = $2', [email, purpose]);
    if (!row || row.expires_at < now()) return { err: 'This code has expired. Ask for a new one.' };
    if (Number(row.tries) >= 5) return { err: 'Too many wrong codes. Ask for a new one.' };
    if (sha(String(code).replace(/\D/g, '')) !== row.code_hash) {
      await db.run('UPDATE codes SET tries = tries + 1 WHERE email = $1 AND purpose = $2', [email, purpose]);
      return { err: 'That code is not right. Check the email and try again.' };
    }
    await db.run('DELETE FROM codes WHERE email = $1 AND purpose = $2', [email, purpose]);
    return { row };
  };
  const createUser = async (ctx, name, email, passHash) => {
    const role = ADMIN_EMAIL && email === ADMIN_EMAIL ? 'admin' : 'student';
    const row = await db.get('INSERT INTO users (email, name, pass, role, premium, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [email, name, passHash, role, role === 'admin' ? 1 : 0, now()]);
    await track('signup');
    const code = String(ctx.cookies.ref || '');
    if (/^[a-z0-9]{6,10}$/.test(code)) {
      const ref = await db.get('SELECT id, premium, premium_until FROM users WHERE ref_code = $1 AND active = 1', [code]);
      const count = ref ? Number((await db.get('SELECT COUNT(*) AS n FROM users WHERE referred_by = $1', [ref.id])).n) : 0;
      if (ref && Number(ref.id) !== Number(row.id) && count < 12) {
        await db.run('UPDATE users SET referred_by = $1 WHERE id = $2', [ref.id, row.id]);
        const unlimited = Number(ref.premium) && !ref.premium_until;
        if (!unlimited) {
          const from = ref.premium_until && ref.premium_until > now() ? new Date(ref.premium_until) : new Date();
          await db.run('UPDATE users SET premium = 1, premium_until = $1 WHERE id = $2', [new Date(from.getTime() + 7 * 864e5).toISOString(), ref.id]);
        }
        await track('referral');
      }
      ctx.setCookie(cookie('ref', '', 0));
    }
    return ctx.login(Number(row.id), role === 'admin' ? '/admin' : '/tests/1', `Welcome, ${name.split(' ')[0]}! Your account is ready.`);
  };
  const sendSignupCode = async (email, name, passHash) => {
    const code = await newCode(email, 'signup', JSON.stringify({ name, pass: passHash }));
    return mail.send(email, `${code} is your TEF Prep Canada code`, `Bonjour ${name.split(' ')[0]},\n\nYour verification code is: ${code}\n\nIt expires in 15 minutes. If you didn't try to create an account, you can ignore this email.\n\nTEF Prep Canada`);
  };
  on('POST', '/signup', async (ctx) => {
    const name = clean(ctx.body.name, 80), email = clean(ctx.body.email, 200).toLowerCase(), password = String(ctx.body.password || '');
    if (!name || !validEmail(email)) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Please enter your name and a valid email.' } }, 'signup', { name, email }));
    if (password.length < 8 || password.length > 200) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Your password needs at least 8 characters.' } }, 'signup', { name, email }));
    if (auth.rateLimited('signup:' + ctx.ip, Number(process.env.SIGNUP_LIMIT) || 10, 60 * 60e3)) return ctx.render(429, V.authForm({ ...ctx, flash: { type: 'err', text: 'Too many sign-ups from this connection. Try again later.' } }, 'signup', { name, email }));
    if (await db.get('SELECT id FROM users WHERE email = $1', [email])) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'An account with this email already exists. Try logging in.' } }, 'signup', { name, email }));
    if (!mail.enabled()) return createUser(ctx, name, email, auth.hashPassword(password));
    if (!(await sendSignupCode(email, name, auth.hashPassword(password)))) return ctx.render(502, V.authForm({ ...ctx, flash: { type: 'err', text: "We couldn't send the email. Check the address and try again." } }, 'signup', { name, email }));
    return ctx.render(200, V.codeForm(ctx, 'signup', email));
  });
  on('POST', '/signup/verify', async (ctx) => {
    const email = clean(ctx.body.email, 200).toLowerCase();
    const r = await checkCode(email, 'signup', ctx.body.code);
    if (r.err) return ctx.render(400, V.codeForm({ ...ctx, flash: { type: 'err', text: r.err } }, 'signup', email));
    if (await db.get('SELECT id FROM users WHERE email = $1', [email])) return ctx.back('/login', 'ok', 'Your account already exists. Log in.');
    const d = JSON.parse(r.row.data);
    return createUser(ctx, d.name, email, d.pass);
  });
  on('POST', '/signup/resend', async (ctx) => {
    const email = clean(ctx.body.email, 200).toLowerCase();
    if (auth.rateLimited('resend:' + email, 3, 15 * 60e3)) return ctx.render(429, V.codeForm({ ...ctx, flash: { type: 'err', text: 'Please wait a few minutes before asking for another code.' } }, 'signup', email));
    const row = await db.get("SELECT data FROM codes WHERE email = $1 AND purpose = 'signup'", [email]);
    if (!row) return ctx.back('/signup', 'err', 'Please start again.');
    const d = JSON.parse(row.data);
    await sendSignupCode(email, d.name, d.pass);
    return ctx.render(200, V.codeForm({ ...ctx, flash: { type: 'ok', text: 'A new code is on its way.' } }, 'signup', email));
  });
  on('GET', '/forgot', (ctx) => (ctx.user ? ctx.go('/dashboard') : V.forgotForm(ctx)));
  on('POST', '/forgot', async (ctx) => {
    const email = clean(ctx.body.email, 200).toLowerCase();
    if (!mail.enabled()) return ctx.back('/contact?topic=password', 'err', 'Password reset by email is not set up yet. Send us a message and we will help you.');
    if (!validEmail(email)) return ctx.render(400, V.forgotForm({ ...ctx, flash: { type: 'err', text: 'Please enter a valid email.' } }));
    if (!auth.rateLimited('forgot:' + email, 3, 15 * 60e3)) {
      const u = await db.get('SELECT id, name, active FROM users WHERE email = $1', [email]);
      if (u && Number(u.active)) {
        const code = await newCode(email, 'reset');
        await mail.send(email, `${code} is your TEF Prep Canada reset code`, `Bonjour ${u.name.split(' ')[0]},\n\nYour password reset code is: ${code}\n\nIt expires in 15 minutes. If you didn't ask to reset your password, ignore this email; your password stays the same.\n\nTEF Prep Canada`);
      }
    }
    return ctx.render(200, V.codeForm(ctx, 'reset', email));
  });
  on('POST', '/reset', async (ctx) => {
    const email = clean(ctx.body.email, 200).toLowerCase(), password = String(ctx.body.password || '');
    if (password.length < 8 || password.length > 200) return ctx.render(400, V.codeForm({ ...ctx, flash: { type: 'err', text: 'Your new password needs at least 8 characters.' } }, 'reset', email));
    const r = await checkCode(email, 'reset', ctx.body.code);
    if (r.err) return ctx.render(400, V.codeForm({ ...ctx, flash: { type: 'err', text: r.err } }, 'reset', email));
    const u = await db.get('SELECT id FROM users WHERE email = $1', [email]);
    if (!u) return ctx.back('/login', 'err', 'Please try again.');
    await db.run('UPDATE users SET pass = $1 WHERE id = $2', [auth.hashPassword(password), u.id]);
    await db.run('DELETE FROM sessions WHERE user_id = $1', [u.id]);
    return ctx.login(Number(u.id), '/dashboard', 'Your password has been changed.');
  });
  on('POST', '/login', async (ctx) => {
    const email = clean(ctx.body.email, 200).toLowerCase(), password = String(ctx.body.password || '');
    const key = 'login:' + ctx.ip + ':' + email;
    if (auth.rateLimited(key)) return ctx.render(429, V.authForm({ ...ctx, flash: { type: 'err', text: 'Too many attempts. Wait 15 minutes and try again.' } }, 'login', { email }));
    const u = await db.get('SELECT id, pass, role, active FROM users WHERE email = $1', [email]);
    if (!u || !auth.verifyPassword(password, u.pass)) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Email or password is incorrect.' } }, 'login', { email }));
    if (!Number(u.active)) return ctx.render(403, V.authForm({ ...ctx, flash: { type: 'err', text: 'This account is disabled. Contact us for help.' } }, 'login', { email }));
    auth.resetLimit(key);
    if (ADMIN_EMAIL && email === ADMIN_EMAIL && u.role !== 'admin') await db.run("UPDATE users SET role = 'admin', premium = 1 WHERE id = $1", [u.id]);
    const isAdmin = u.role === 'admin' || (ADMIN_EMAIL && email === ADMIN_EMAIL);
    return ctx.login(Number(u.id), isAdmin ? '/admin' : '/dashboard');
  });
  on('POST', '/logout', async (ctx) => {
    await auth.destroySession(db, ctx.sid);
    return ctx.go('/', { 'Set-Cookie': cookie('sid', '', 0) });
  }, { auth: true });

  /* student */
  async function streak(userId) {
    const days = new Set((await db.all('SELECT day FROM daily WHERE user_id = $1 ORDER BY day DESC LIMIT 400', [userId])).map((r) => r.day));
    const d = new Date(today() + 'T12:00:00');
    if (!days.has(today())) d.setDate(d.getDate() - 1);
    let n = 0;
    while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
    return { n, doneToday: days.has(today()), total: days.size };
  }
  on('GET', '/dashboard', async (ctx) => {
    const attempts = await db.all('SELECT section, score, total, created_at, test_no, parts FROM attempts WHERE user_id = $1 ORDER BY id DESC LIMIT 50', [ctx.user.id]);
    const subs = await db.all('SELECT * FROM submissions WHERE user_id = $1 ORDER BY id DESC', [ctx.user.id]);
    let me = await db.get('SELECT ref_code, remind FROM users WHERE id = $1', [ctx.user.id]);
    if (!me.ref_code) {
      const code = require('node:crypto').randomBytes(6).toString('base64').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 7).padEnd(7, '7');
      await db.run('UPDATE users SET ref_code = $1 WHERE id = $2', [code, ctx.user.id]); me = { ...me, ref_code: code };
    }
    const refs = Number((await db.get('SELECT COUNT(*) AS n FROM users WHERE referred_by = $1', [ctx.user.id])).n);
    const extra = { streak: await streak(ctx.user.id), refLink: `${V.SITE_URL}/signup?ref=${me.ref_code}`, refs, remind: !!Number(me.remind), mailOn: mail.enabled() };
    return V.dashboard(ctx, attempts.map((a) => ({ ...a, score: Number(a.score), total: Number(a.total) })), subs.map((s) => ({ ...s, taskTitle: taskTitle(s.task) })), (TESTS[0] && TESTS[0].parts) || {}, extra);
  }, { auth: true });
  on('POST', '/dashboard/remind', async (ctx) => {
    const on = ctx.body.remind === '1' ? 1 : 0;
    await db.run('UPDATE users SET remind = $1 WHERE id = $2', [on, ctx.user.id]);
    return ctx.back('/dashboard', 'ok', on ? 'Done. We will email you a short reminder on mornings you have not practised yet.' : 'Daily reminder emails are off.');
  }, { auth: true });

  /* daily practice: 3 questions a day, same set all day */
  async function dailySet(user) {
    const pool = { reading: [], listening: [] };
    for (const t of TESTS.filter((x) => canOpen(user, x))) for (const sec of ['reading', 'listening']) for (const q of await questions(t.n, sec)) if (q.passage) pool[sec].push(q);
    let h = 0; for (const ch of `${user.id}|${today()}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pick = (arr, k) => { const out = []; let x = h; for (let i = 0; i < k && arr.length; i++) { x = (x * 1103515245 + 12345) >>> 0; const q = arr[x % arr.length]; if (!out.includes(q)) out.push(q); } return out; };
    return [...pick(pool.reading, 2), ...pick(pool.listening, 1)];
  }
  on('GET', '/daily', async (ctx) => {
    const done = await db.get('SELECT score, total FROM daily WHERE user_id = $1 AND day = $2', [ctx.user.id, today()]);
    return V.daily(ctx, await dailySet(ctx.user), await streak(ctx.user.id), done ? { score: Number(done.score), total: Number(done.total) } : null);
  }, { auth: true });
  on('POST', '/daily', async (ctx) => {
    const list = await dailySet(ctx.user);
    const graded = list.map((q) => { const raw = ctx.body['q' + q.id]; const pick = raw === undefined || raw === '' ? -1 : Number(raw); return { q, pick, ok: pick === q.answer }; });
    const score = graded.filter((g) => g.ok).length;
    const had = await db.get('SELECT 1 AS x FROM daily WHERE user_id = $1 AND day = $2', [ctx.user.id, today()]);
    if (!had) { await db.run('INSERT INTO daily (user_id, day, score, total) VALUES ($1, $2, $3, $4)', [ctx.user.id, today(), score, graded.length]); await track('daily'); }
    return V.dailyResult(ctx, graded, score, await streak(ctx.user.id));
  }, { auth: true });

  /* morning reminder emails (9 AM Toronto), only for people who opted in and haven't practised today */
  async function sendReminders() {
    if (!mail.enabled()) return 0;
    const hour = Number(new Date().toLocaleString('en-CA', { timeZone: 'America/Toronto', hour: 'numeric', hour12: false }));
    if (hour < 9 || hour > 11) return 0;
    const d = today();
    const due = await db.all(`SELECT u.id, u.email, u.name FROM users u WHERE u.remind = 1 AND u.active = 1 AND (u.last_remind IS NULL OR u.last_remind < $1)
      AND NOT EXISTS (SELECT 1 FROM daily x WHERE x.user_id = u.id AND x.day = $1) LIMIT 200`, [d]);
    for (const u of due) {
      await db.run('UPDATE users SET last_remind = $1 WHERE id = $2', [d, u.id]);
      try {
        await mail.send(u.email, 'Your 3 TEF questions for today', `Bonjour ${u.name.split(' ')[0]},\n\nYour daily practice is ready: 3 quick TEF Canada questions, about 3 minutes.\n\n${V.SITE_URL}/daily\n\nKeep your streak going!\n\nTo stop these emails, turn off reminders on your dashboard: ${V.SITE_URL}/dashboard\n\nTEF Prep Canada`);
      } catch (e) { console.error('[remind]', e.message); }
    }
    return due.length;
  }
  if (!options.db && process.env.NODE_ENV === 'production') setInterval(() => sendReminders().catch((e) => console.error('[remind]', e.message)), 15 * 60e3).unref();
  /* free level check: 10 questions from Mock Test 1, no account needed */
  const DIAG = { reading: { A: 2, B: 2, C: 1, D: 1 }, listening: { A: 1, B: 1, C: 1, D: 1 } };
  async function diagQuestions() {
    const out = [];
    for (const section of ['reading', 'listening']) {
      const want = { ...DIAG[section] };
      for (const q of await questions(1, section)) if (q.passage && want[q.part] > 0) { want[q.part]--; out.push(q); }
    }
    return out;
  }
  on('GET', '/diagnostic', async (ctx) => V.diagnostic(ctx, await diagQuestions()));
  on('POST', '/diagnostic', async (ctx) => {
    const list = await diagQuestions();
    const graded = list.map((q) => { const raw = ctx.body['q' + q.id]; const pick = raw === undefined || raw === '' ? -1 : Number(raw); return { q, pick, ok: pick === q.answer }; });
    await track('diagnostic');
    return V.diagnosticResult(ctx, graded);
  });
  on('GET', '/practice', (ctx) => ctx.go('/tests'));
  on('GET', '/tests', async (ctx) => V.testsList(ctx, TESTS, ctx.user ? await bestScores(ctx.user.id) : {}));
  const openTest = (ctx, n) => {
    const t = byNumber(n);
    if (!t) { ctx.notFound(); return null; }
    if (!canOpen(ctx.user, t)) { ctx.back('/pricing', 'err', `Mock test ${t.n} is a Premium test. Upgrade to unlock it.`); return null; }
    return t;
  };
  on('GET', '/tests/:n', async (ctx, p) => {
    const t = openTest(ctx, p.n); if (!t) return;
    const subs = Number((await db.get('SELECT COUNT(*) AS n FROM submissions WHERE user_id = $1 AND test_no = $2', [ctx.user.id, t.n])).n);
    return V.testHub(ctx, t, (await bestScores(ctx.user.id))[t.n], subs);
  }, { auth: true });
  for (const section of ['reading', 'listening']) {
    on('GET', `/tests/:n/${section}`, async (ctx, p) => {
      const t = openTest(ctx, p.n); if (!t) return;
      return V.quiz(ctx, t, section, await questions(t.n, section));
    }, { auth: true });
    on('POST', `/tests/:n/${section}`, async (ctx, p) => {
      const t = openTest(ctx, p.n); if (!t) return;
      const list = await questions(t.n, section);
      if (!list.length) return ctx.go(`/tests/${t.n}`);
      const graded = list.map((q) => {
        const raw = ctx.body['q' + q.id];
        const pick = raw === undefined || raw === '' ? -1 : Number(raw);
        return { q, pick, ok: pick === q.answer };
      });
      const score = graded.filter((g) => g.ok).length;
      const parts = {};
      graded.forEach((g) => { const k = g.q.part || '?'; (parts[k] ||= [0, 0])[1]++; if (g.ok) parts[k][0]++; });
      await db.run('INSERT INTO attempts (user_id, section, score, total, created_at, test_no, parts) VALUES ($1, $2, $3, $4, $5, $6, $7)', [ctx.user.id, section, score, graded.length, now(), t.n, JSON.stringify(parts)]);
      await track('test');
      return V.quizResult(ctx, t, section, graded, score);
    }, { auth: true });
  }
  on('GET', '/tests/:n/writing', async (ctx, p) => {
    const t = openTest(ctx, p.n); if (!t) return;
    const mine = await db.all('SELECT * FROM submissions WHERE user_id = $1 AND test_no = $2 ORDER BY id DESC', [ctx.user.id, t.n]);
    return V.writing(ctx, t, mine.map((s) => ({ ...s, taskTitle: taskTitle(s.task) })));
  }, { auth: true });
  on('POST', '/tests/:n/writing', async (ctx, p) => {
    const t = openTest(ctx, p.n); if (!t) return;
    const task = t.writing.find((w) => w.section === ctx.body.section);
    const body = clean(ctx.body.body, 8000);
    if (!task) return ctx.back(`/tests/${t.n}/writing`, 'err', 'Please choose Section A or B.');
    if (words(body) < 10) return ctx.back(`/tests/${t.n}/writing`, 'err', 'Write a bit more before submitting.');
    await db.run('INSERT INTO submissions (user_id, task, body, words, created_at, test_no) VALUES ($1, $2, $3, $4, $5, $6)', [ctx.user.id, task.key, body, words(body), now(), t.n]);
    return ctx.back(`/tests/${t.n}/writing`, 'ok', ctx.user.premium ? 'Submitted! Your teacher feedback will appear on your dashboard.' : 'Submitted and saved to your dashboard. Upgrade to Premium for teacher feedback.');
  }, { auth: true });
  on('GET', '/tests/:n/speaking', (ctx, p) => { const t = openTest(ctx, p.n); if (!t) return; return V.speaking(ctx, t); }, { auth: true });

  /* admin */
  on('GET', '/admin', async (ctx) => {
    const n = async (sql) => Number((await db.get(sql)).n);
    return V.adminHome(ctx, {
      users: await n("SELECT COUNT(*) AS n FROM users WHERE role = 'student'"),
      premium: await n("SELECT COUNT(*) AS n FROM users WHERE role = 'student' AND premium = 1"),
      attempts: await n('SELECT COUNT(*) AS n FROM attempts'),
      questions: await n('SELECT COUNT(*) AS n FROM questions'),
      events: await db.all('SELECT day, kind, n FROM events WHERE day >= $1 ORDER BY day DESC', [new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10)]),
      referrals: await n('SELECT COUNT(*) AS n FROM users WHERE referred_by IS NOT NULL'),
      pendingSubs: await n("SELECT COUNT(*) AS n FROM submissions WHERE feedback = ''"),
      openMsgs: await n('SELECT COUNT(*) AS n FROM messages WHERE handled = 0'),
    });
  }, { admin: true });
  on('GET', '/admin/users', async (ctx) => {
    const users = await db.all('SELECT id, email, name, role, premium, premium_until, active, created_at, last_login FROM users ORDER BY id DESC');
    const since = new Date(Date.now() - 7 * 864e5).toISOString();
    const rows = await db.all('SELECT user_id, ip, device FROM logins WHERE created_at > $1', [since]);
    const act = {};
    for (const r of rows) { const a = (act[r.user_id] ||= { logins: 0, ips: new Set(), devices: new Set() }); a.logins++; a.ips.add(r.ip); a.devices.add(r.device); }
    for (const u of users) { const a = act[u.id]; u.week = a ? { logins: a.logins, places: a.ips.size, devices: a.devices.size } : { logins: 0, places: 0, devices: 0 }; }
    return V.adminUsers(ctx, users);
  }, { admin: true });
  on('GET', '/admin/users/:id/logins', async (ctx, p) => {
    const u = await db.get('SELECT id, name, email FROM users WHERE id = $1', [p.id]);
    if (!u) return ctx.notFound();
    return V.adminLogins(ctx, u, await db.all('SELECT ip, device, created_at FROM logins WHERE user_id = $1 ORDER BY id DESC LIMIT 100', [u.id]));
  }, { admin: true });
  const studentOr404 = async (ctx, id) => {
    const u = await db.get('SELECT id, role, premium, active FROM users WHERE id = $1', [id]);
    if (!u || u.role === 'admin') { ctx.notFound(); return null; }
    return u;
  };
  on('POST', '/admin/users/:id/premium', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    const months = Number(ctx.body.months);
    if (ctx.body.action === 'remove') {
      await db.run('UPDATE users SET premium = 0, premium_until = NULL WHERE id = $1', [u.id]);
      return ctx.back('/admin/users', 'ok', 'Premium removed.');
    }
    const until = [1, 3, 6, 12].includes(months) ? new Date(Date.now() + months * 30.44 * 864e5).toISOString() : null;
    await db.run('UPDATE users SET premium = 1, premium_until = $1 WHERE id = $2', [until, u.id]);
    return ctx.back('/admin/users', 'ok', until ? `Premium activated until ${until.slice(0, 10)}.` : 'Premium activated with no end date.');
  }, { admin: true });
  on('POST', '/admin/users/:id/active', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    await db.run('UPDATE users SET active = $1 WHERE id = $2', [Number(u.active) ? 0 : 1, u.id]);
    if (Number(u.active)) await db.run('DELETE FROM sessions WHERE user_id = $1', [u.id]);
    return ctx.back('/admin/users', 'ok', Number(u.active) ? 'Account disabled.' : 'Account enabled.');
  }, { admin: true });
  on('POST', '/admin/users/:id/logout', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    await db.run('DELETE FROM sessions WHERE user_id = $1', [u.id]);
    return ctx.back('/admin/users', 'ok', 'Logged out of every device.');
  }, { admin: true });
  on('POST', '/admin/users/:id/delete', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    for (const t of ['sessions', 'attempts', 'submissions']) await db.run(`DELETE FROM ${t} WHERE user_id = $1`, [u.id]);
    await db.run('DELETE FROM users WHERE id = $1', [u.id]);
    return ctx.back('/admin/users', 'ok', 'User deleted.');
  }, { admin: true });

  on('GET', '/admin/questions', async (ctx) => {
    const nums = (await db.all('SELECT DISTINCT test_no FROM questions ORDER BY test_no')).map((r) => Number(r.test_no));
    const cur = Number(ctx.query.get('test')) || nums[0] || 1;
    const list = await db.all('SELECT id, section, prompt, sort FROM questions WHERE test_no = $1 ORDER BY section DESC, sort, id', [cur]);
    return V.adminQuestions(ctx, list, nums.length ? nums : [1], cur);
  }, { admin: true });
  on('GET', '/admin/questions/new', (ctx) => V.adminQuestionForm(ctx, { test_no: Number(ctx.query.get('test')) || 1, section: 'reading', options: ['', '', '', ''], answer: 0, sort: 999 }), { admin: true });
  const readQuestion = (b) => {
    const q = { section: b.section === 'listening' ? 'listening' : 'reading', passage: clean(b.passage, 4000), prompt: clean(b.prompt, 500),
      options: [0, 1, 2, 3].map((j) => clean(b['o' + j], 300)), answer: Math.min(3, Math.max(0, Number(b.answer) || 0)),
      explanation: clean(b.explanation, 2000), sort: Number.isFinite(Number(b.sort)) ? Math.trunc(Number(b.sort)) : 999,
      test_no: Math.min(99, Math.max(1, Math.trunc(Number(b.test_no)) || 1)) };
    q.premium = q.test_no > FREE_TESTS ? 1 : 0;
    return q.prompt && q.options.every(Boolean) ? q : null;
  };
  on('POST', '/admin/questions/new', async (ctx) => {
    const q = readQuestion(ctx.body);
    if (!q) return ctx.render(400, V.adminQuestionForm({ ...ctx, flash: { type: 'err', text: 'Fill in the question and all four answers (and the script for listening).' } }, { ...ctx.body, options: [0, 1, 2, 3].map((j) => ctx.body['o' + j]) }));
    await db.run('INSERT INTO questions (section, passage, prompt, options, answer, explanation, premium, sort, test_no) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
      [q.section, q.passage, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, q.premium, q.sort, q.test_no]);
    return ctx.back(`/admin/questions?test=${q.test_no}`, 'ok', 'Question added.');
  }, { admin: true });
  on('GET', '/admin/questions/:id', async (ctx, p) => {
    const x = await db.get('SELECT * FROM questions WHERE id = $1', [p.id]);
    if (!x) return ctx.notFound();
    return V.adminQuestionForm(ctx, { ...x, options: JSON.parse(x.options) });
  }, { admin: true });
  on('POST', '/admin/questions/:id', async (ctx, p) => {
    const q = readQuestion(ctx.body);
    if (!q) return ctx.render(400, V.adminQuestionForm({ ...ctx, flash: { type: 'err', text: 'Fill in the question and all four answers (and the script for listening).' } }, { ...ctx.body, id: p.id, options: [0, 1, 2, 3].map((j) => ctx.body['o' + j]) }));
    await db.run('UPDATE questions SET section = $1, passage = $2, prompt = $3, options = $4, answer = $5, explanation = $6, premium = $7, sort = $8, test_no = $9 WHERE id = $10',
      [q.section, q.passage, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, q.premium, q.sort, q.test_no, p.id]);
    return ctx.back(`/admin/questions?test=${q.test_no}`, 'ok', 'Question saved.');
  }, { admin: true });
  on('POST', '/admin/questions/:id/delete', async (ctx, p) => {
    const q = await db.get('SELECT test_no FROM questions WHERE id = $1', [p.id]);
    await db.run('DELETE FROM questions WHERE id = $1', [p.id]);
    return ctx.back(`/admin/questions?test=${q ? q.test_no : 1}`, 'ok', 'Question deleted.');
  }, { admin: true });

  on('GET', '/admin/submissions', async (ctx) => {
    const subs = await db.all("SELECT s.*, u.name, u.email, u.premium FROM submissions s JOIN users u ON u.id = s.user_id ORDER BY CASE WHEN s.feedback = '' THEN 0 ELSE 1 END, s.id DESC LIMIT 100");
    return V.adminSubmissions(ctx, subs.map((s) => ({ ...s, taskTitle: taskTitle(s.task) })));
  }, { admin: true });
  on('POST', '/admin/submissions/:id', async (ctx, p) => {
    await db.run('UPDATE submissions SET feedback = $1, reviewed_at = $2 WHERE id = $3', [clean(ctx.body.feedback, 6000), now(), p.id]);
    return ctx.back('/admin/submissions', 'ok', 'Feedback saved. The student sees it on their dashboard.');
  }, { admin: true });
  on('GET', '/admin/messages', async (ctx) => V.adminMessages(ctx, await db.all('SELECT * FROM messages ORDER BY handled, id DESC LIMIT 200')), { admin: true });
  on('POST', '/admin/messages/:id', async (ctx, p) => {
    await db.run('UPDATE messages SET handled = CASE WHEN handled = 1 THEN 0 ELSE 1 END WHERE id = $1', [p.id]);
    return ctx.back('/admin/messages', 'ok', 'Message updated.');
  }, { admin: true });

  const guideHtml = (f) => fs.readFileSync(path.join(__dirname, 'content', 'guides', f), 'utf8');
  const GUIDES = { strategy: guideHtml('strategy.html'), models: guideHtml('models.html'), practice: guideHtml('practice.html'), corrections: guideHtml('corrections.html'), resources: guideHtml('resources.html'), speaking: guideHtml('speaking-topics.html'), sectionB: guideHtml('writing-section-b-example.html'), tefTcf: guideHtml('tef-vs-tcf.html') };
  on('GET', '/guides', (ctx) => V.guidesIndex(ctx));
  on('GET', '/guides/strategy', (ctx) => V.guidePage(ctx, 'TEF Canada strategy guide', GUIDES.strategy));
  on('GET', '/guides/practice', (ctx) => V.guidePage(ctx, 'Practice topics bank', GUIDES.practice));
  on('GET', '/guides/corrections', (ctx) => V.guidePage(ctx, 'Common corrections', GUIDES.corrections));
  on('GET', '/guides/resources', (ctx) => V.guidePage(ctx, 'Free study resources', GUIDES.resources));
  on('GET', '/guides/speaking-topics', (ctx) => V.guidePage(ctx, 'TEF Canada speaking topics 2027', GUIDES.speaking, 'TEF Canada speaking topics for 2027: the ad types in Sections A and B, question starters, how to present an ad and answer objections, with French and English.'));
  on('GET', '/guides/writing-section-b-example', (ctx) => V.guidePage(ctx, 'TEF Canada writing Section B example', GUIDES.sectionB, 'A complete TEF Canada writing Section B example: a model letter to the editor with English translation, the paragraph structure and the connectors examiners reward.'));
  on('GET', '/guides/tef-vs-tcf', (ctx) => V.guidePage(ctx, 'TEF Canada vs TCF Canada', GUIDES.tefTcf, 'TEF Canada vs TCF Canada: how the two IRCC-approved French tests compare in format, scoring and tasks, and how to choose the right one for Express Entry.'));
  on('GET', '/guides/model-answers', (ctx) => {
    if (!(ctx.user.premium || ctx.user.role === 'admin')) return ctx.back('/pricing', 'err', 'The model answers library is part of Premium.');
    return V.guidePage(ctx, 'Model answers library', GUIDES.models);
  }, { auth: true });
  on('GET', '/healthz', (ctx) => { ctx.res.writeHead(200, { 'Content-Type': 'text/plain' }); ctx.res.end('ok'); });

  /* request handler */
  async function handle(req, res) {
    const url = new URL(req.url, 'http://local');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    if (PROD) res.setHeader('Strict-Transport-Security', 'max-age=31536000');

    if (req.method === 'GET' && url.pathname === '/google19c157e4e8e9283a.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('google-site-verification: google19c157e4e8e9283a.html');
    }
    if (req.method === 'GET' && url.pathname === '/robots.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' });
      return res.end(`User-agent: *\nDisallow: /admin\nDisallow: /dashboard\nAllow: /\n\nSitemap: ${V.SITE_URL}/sitemap.xml\n`);
    }
    if (req.method === 'GET' && url.pathname === '/sitemap.xml') {
      const pages = ['/', '/diagnostic', '/tests', '/guides/speaking-topics', '/guides/writing-section-b-example', '/guides/tef-vs-tcf', ...TESTS.map((t) => `/tests/${t.n}`), '/guides', '/guides/strategy', '/guides/practice', '/guides/corrections', '/guides/resources', '/about-tef', '/nclc', '/pricing', '/signup', '/contact', '/privacy'];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${V.SITE_URL}${p}</loc><priority>${p === '/' ? '1.0' : p.startsWith('/tests') || p.startsWith('/guides') ? '0.8' : '0.5'}</priority></url>`).join('\n')}\n</urlset>\n`;
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400' });
      return res.end(xml);
    }
    if (req.method === 'GET' && STATIC[url.pathname]) {
      const [file, type] = STATIC[url.pathname];
      staticCache[file] ||= fs.readFileSync(path.join(__dirname, 'public', file));
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' });
      return res.end(staticCache[file]);
    }

    const cookies = parseCookies(req.headers.cookie);
    let session = await auth.loadSession(db, cookies.sid);
    const replaced = !!(session && session.replaced);
    if (replaced) session = null;
    const ctx = {
      req, res, query: url.searchParams, path: url.pathname,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(),
      user: session ? session.user : null, sid: session ? session.sid : null,
      flash: readFlash(cookies.flash), csrf: session ? session.csrf : null,
      body: {}, done: false, cookies,
    };
    const outHeaders = {};
    ctx.setCookie = (c) => { outHeaders['Set-Cookie'] = [].concat(outHeaders['Set-Cookie'] || [], c); };
    if (ctx.flash) outHeaders['Set-Cookie'] = cookie('flash', '', 0);
    if (replaced) {
      outHeaders['Set-Cookie'] = [cookie('sid', '', 0), flashCookie('err', 'You were logged out because your account was signed in on another device. Each account works on one device at a time.')];
      if (req.method === 'GET') return redirect(res, '/login', outHeaders);
    }
    // Visitors without a session get an anonymous CSRF token in a cookie (double-submit).
    if (!ctx.csrf) {
      ctx.csrf = /^[a-f0-9]{64}$/.test(cookies.acsrf || '') ? cookies.acsrf : auth.token();
      if (cookies.acsrf !== ctx.csrf) outHeaders['Set-Cookie'] = [outHeaders['Set-Cookie'], cookie('acsrf', ctx.csrf, 86400)].filter(Boolean);
    }
    if (req.method === 'GET' && !url.pathname.startsWith('/admin') && !(ctx.user && ctx.user.role === 'admin') && !/bot|crawl|spider|uptime/i.test(String(req.headers['user-agent'] || ''))) {
      const d = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
      if (cookies.vd !== d) { ctx.setCookie(cookie('vd', d, 2 * 86400)); db.run('INSERT INTO events (day, kind, n) VALUES ($1, $2, 1) ON CONFLICT (day, kind) DO UPDATE SET n = events.n + 1', [d, 'visit']).catch(() => {}); }
    }
    const merge = (h = {}) => {
      const set = [].concat(outHeaders['Set-Cookie'] || [], h['Set-Cookie'] || []);
      return { ...outHeaders, ...h, ...(set.length ? { 'Set-Cookie': set } : {}) };
    };
    ctx.render = (status, html, h) => { ctx.done = true; send(res, status, html, merge(h)); };
    ctx.go = (to, h) => { ctx.done = true; redirect(res, to, merge(h)); };
    ctx.back = (to, type, text) => ctx.go(to, { 'Set-Cookie': flashCookie(type, text) });
    ctx.notFound = () => ctx.render(404, V.errorPage(ctx, 404, "We couldn't find that page."));
    ctx.login = async (userId, to, welcome) => {
      if (ctx.sid) await auth.destroySession(db, ctx.sid);
      const who = await db.get('SELECT role FROM users WHERE id = $1', [userId]);
      const s = await auth.createSession(db, userId, { single: !who || who.role !== 'admin' });
      const ua = String(ctx.req.headers['user-agent'] || '');
      const device = /iphone|ipad/i.test(ua) ? 'iPhone/iPad' : /android/i.test(ua) ? 'Android' : /mac os/i.test(ua) ? 'Mac' : /windows/i.test(ua) ? 'Windows' : /linux/i.test(ua) ? 'Linux' : 'Other';
      const browser = /edg\//i.test(ua) ? 'Edge' : /chrome\//i.test(ua) ? 'Chrome' : /firefox\//i.test(ua) ? 'Firefox' : /safari\//i.test(ua) ? 'Safari' : '';
      await db.run('INSERT INTO logins (user_id, ip, device, created_at) VALUES ($1, $2, $3, $4)', [userId, ctx.ip.slice(0, 64), `${device}${browser ? ' · ' + browser : ''}`, now()]);
      await db.run('UPDATE users SET last_login = $1 WHERE id = $2', [now(), userId]);
      const set = [cookie('sid', s.id, 14 * 86400), cookie('acsrf', '', 0)];
      if (welcome) set.push(flashCookie('ok', welcome));
      ctx.go(to, { 'Set-Cookie': set });
    };

    const route = routes.find((r) => r.method === req.method && r.re.test(url.pathname));
    if (!route) {
      const exists = routes.some((r) => r.re.test(url.pathname));
      return exists ? ctx.render(405, V.errorPage(ctx, 405, 'That action is not allowed.')) : ctx.notFound();
    }
    if ((route.auth || route.admin) && !ctx.user) return ctx.go('/login', { 'Set-Cookie': flashCookie('err', 'Please log in first.') });
    if (route.admin && ctx.user.role !== 'admin') return ctx.notFound();
    if (req.method === 'POST') {
      ctx.body = await readBody(req);
      const sent = String(ctx.body._csrf || '');
      if (sent.length !== ctx.csrf.length || !crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(ctx.csrf))) {
        return ctx.render(403, V.errorPage(ctx, 403, 'Your form expired. Go back, refresh the page and try again.'));
      }
    }
    const params = {};
    const m = url.pathname.match(route.re);
    route.keys.forEach((k, i) => { params[k] = Number(m[i + 1]); });
    const html = await route.handler(ctx, params);
    if (!ctx.done && typeof html === 'string') ctx.render(200, html);
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (!res.headersSent) {
        const status = err.status || 500;
        send(res, status, V.errorPage({ user: null, csrf: '' }, status, status === 413 ? 'That submission is too long.' : 'Please try again in a moment.'));
      }
      if (!err.status) console.error(err);
    });
  });
  return { server, db };
}

async function seed(db) {
  // One-time cleanup of the first release's loose practice questions.
  if (!(await db.get("SELECT v FROM meta WHERE k = 'mocktests'"))) {
    await db.run('DELETE FROM questions');
    await db.run("INSERT INTO meta (k, v) VALUES ('mocktests', '1')");
  }
  // Load any mock test that is not in the database yet (admin edits are never overwritten).
  for (const t of TESTS) {
    const have = Number((await db.get('SELECT COUNT(*) AS n FROM questions WHERE test_no = $1', [t.n])).n);
    // When a test file changes, reload that test's questions from the file.
    const key = `testver_${t.n}`, ver = await db.get('SELECT v FROM meta WHERE k = $1', [key]);
    if (have > 0 && ver && ver.v === t.version) continue;
    await db.run('DELETE FROM questions WHERE test_no = $1', [t.n]);
    if (ver) await db.run('UPDATE meta SET v = $1 WHERE k = $2', [t.version, key]); else await db.run('INSERT INTO meta (k, v) VALUES ($1, $2)', [key, t.version]);
    for (const q of t.questions) {
      await db.run('INSERT INTO questions (section, passage, prompt, options, answer, explanation, premium, sort, test_no) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [q.section, q.passage, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, t.premium ? 1 : 0, q.sort, t.n]);
    }
  }
}

if (require.main === module) {
  createApp().then(({ server, db }) => {
    const port = Number(process.env.PORT) || 3000;
    server.listen(port, () => console.log(`TEF Prep running on port ${port} (${db.kind})`));
  }).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { createApp };
