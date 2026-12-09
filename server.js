'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dbLib = require('./lib/db');
const auth = require('./lib/auth');
const V = require('./lib/views');
const { QUESTIONS, WRITING, SPEAKING } = require('./lib/content');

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
const taskTitle = (id) => (WRITING.find((t) => t.id === id) || { title: id }).title;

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
  await seed(db);

  const routes = [];
  const on = (method, pattern, handler, opts = {}) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '(\\d+)'; }) + '/?$');
    routes.push({ method, re, keys, handler, ...opts });
  };

  async function questionsFor(user, section) {
    const all = await db.all('SELECT * FROM questions WHERE section = $1 ORDER BY sort, id', [section]);
    const list = all.map((q) => ({ ...q, id: Number(q.id), answer: Number(q.answer), options: JSON.parse(q.options) }));
    const allowed = user.premium || user.role === 'admin' ? list : list.filter((q) => !Number(q.premium));
    return { allowed, locked: list.length - allowed.length };
  }

  /* public pages */
  on('GET', '/', async (ctx) => {
    const users = await db.get("SELECT COUNT(*) AS n FROM users WHERE role = 'student'");
    const qs = await db.get('SELECT COUNT(*) AS n FROM questions');
    return V.home(ctx, { users: Number(users.n), questions: Number(qs.n) });
  });
  on('GET', '/about-tef', (ctx) => V.aboutTef(ctx));
  on('GET', '/pricing', (ctx) => V.pricing(ctx));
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
  on('GET', '/signup', (ctx) => (ctx.user ? ctx.go('/dashboard') : V.authForm(ctx, 'signup')));
  on('GET', '/login', (ctx) => (ctx.user ? ctx.go('/dashboard') : V.authForm(ctx, 'login')));
  on('POST', '/signup', async (ctx) => {
    const name = clean(ctx.body.name, 80), email = clean(ctx.body.email, 200).toLowerCase(), password = String(ctx.body.password || '');
    if (!name || !validEmail(email)) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Please enter your name and a valid email.' } }, 'signup', { name, email }));
    if (password.length < 8 || password.length > 200) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Your password needs at least 8 characters.' } }, 'signup', { name, email }));
    if (auth.rateLimited('signup:' + ctx.ip, 10, 60 * 60e3)) return ctx.render(429, V.authForm({ ...ctx, flash: { type: 'err', text: 'Too many sign-ups from this connection. Try again later.' } }, 'signup', { name, email }));
    if (await db.get('SELECT id FROM users WHERE email = $1', [email])) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'An account with this email already exists. Try logging in.' } }, 'signup', { name, email }));
    const role = ADMIN_EMAIL && email === ADMIN_EMAIL ? 'admin' : 'student';
    const row = await db.get('INSERT INTO users (email, name, pass, role, premium, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [email, name, auth.hashPassword(password), role, role === 'admin' ? 1 : 0, now()]);
    return ctx.login(Number(row.id), role === 'admin' ? '/admin' : '/practice', `Welcome, ${name.split(' ')[0]}! Your account is ready.`);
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
  on('GET', '/dashboard', async (ctx) => {
    const attempts = await db.all('SELECT section, score, total, created_at FROM attempts WHERE user_id = $1 ORDER BY id DESC LIMIT 50', [ctx.user.id]);
    const subs = await db.all('SELECT * FROM submissions WHERE user_id = $1 ORDER BY id DESC', [ctx.user.id]);
    return V.dashboard(ctx, attempts.map((a) => ({ ...a, score: Number(a.score), total: Number(a.total) })), subs.map((s) => ({ ...s, taskTitle: taskTitle(s.task) })));
  }, { auth: true });
  on('GET', '/practice', async (ctx) => {
    const c = async (sec, free) => Number((await db.get(`SELECT COUNT(*) AS n FROM questions WHERE section = $1${free ? ' AND premium = 0' : ''}`, [sec])).n);
    return V.practiceHub(ctx, { reading: await c('reading'), listening: await c('listening'), freeReading: await c('reading', true), freeListening: await c('listening', true) });
  }, { auth: true });
  for (const section of ['reading', 'listening']) {
    on('GET', `/practice/${section}`, async (ctx) => {
      const { allowed, locked } = await questionsFor(ctx.user, section);
      return V.quiz(ctx, section, allowed, locked);
    }, { auth: true });
    on('POST', `/practice/${section}`, async (ctx) => {
      const { allowed } = await questionsFor(ctx.user, section);
      if (!allowed.length) return ctx.go(`/practice/${section}`);
      const graded = allowed.map((q) => {
        const raw = ctx.body['q' + q.id];
        const pick = raw === undefined || raw === '' ? -1 : Number(raw);
        return { q, pick, ok: pick === q.answer };
      });
      const score = graded.filter((g) => g.ok).length;
      await db.run('INSERT INTO attempts (user_id, section, score, total, created_at) VALUES ($1, $2, $3, $4, $5)', [ctx.user.id, section, score, graded.length, now()]);
      return V.quizResult(ctx, section, graded, score);
    }, { auth: true });
  }
  const unlocked = (ctx, list) => list.map((t) => ({ ...t, locked: t.premium && !(ctx.user.premium || ctx.user.role === 'admin') }));
  on('GET', '/practice/writing', async (ctx) => {
    const mine = await db.all('SELECT * FROM submissions WHERE user_id = $1 ORDER BY id DESC', [ctx.user.id]);
    return V.writing(ctx, unlocked(ctx, WRITING), mine.map((s) => ({ ...s, taskTitle: taskTitle(s.task) })));
  }, { auth: true });
  on('POST', '/practice/writing', async (ctx) => {
    const task = unlocked(ctx, WRITING).find((t) => t.id === ctx.body.task);
    const body = clean(ctx.body.body, 8000);
    if (!task || task.locked) return ctx.back('/practice/writing', 'err', 'This task is not available on your plan.');
    if (words(body) < 10) return ctx.back('/practice/writing', 'err', 'Write a bit more before submitting.');
    await db.run('INSERT INTO submissions (user_id, task, body, words, created_at) VALUES ($1, $2, $3, $4, $5)', [ctx.user.id, task.id, body, words(body), now()]);
    return ctx.back('/practice/writing', 'ok', ctx.user.premium ? 'Submitted! Your teacher feedback will appear on your dashboard.' : 'Submitted and saved to your dashboard. Upgrade to Premium for teacher feedback.');
  }, { auth: true });
  on('GET', '/practice/speaking', (ctx) => V.speaking(ctx, unlocked(ctx, SPEAKING)), { auth: true });

  /* admin */
  on('GET', '/admin', async (ctx) => {
    const n = async (sql) => Number((await db.get(sql)).n);
    return V.adminHome(ctx, {
      users: await n("SELECT COUNT(*) AS n FROM users WHERE role = 'student'"),
      premium: await n("SELECT COUNT(*) AS n FROM users WHERE role = 'student' AND premium = 1"),
      attempts: await n('SELECT COUNT(*) AS n FROM attempts'),
      questions: await n('SELECT COUNT(*) AS n FROM questions'),
      pendingSubs: await n("SELECT COUNT(*) AS n FROM submissions WHERE feedback = ''"),
      openMsgs: await n('SELECT COUNT(*) AS n FROM messages WHERE handled = 0'),
    });
  }, { admin: true });
  on('GET', '/admin/users', async (ctx) => V.adminUsers(ctx, await db.all('SELECT id, email, name, role, premium, active, created_at FROM users ORDER BY id DESC')), { admin: true });
  const studentOr404 = async (ctx, id) => {
    const u = await db.get('SELECT id, role, premium, active FROM users WHERE id = $1', [id]);
    if (!u || u.role === 'admin') { ctx.notFound(); return null; }
    return u;
  };
  on('POST', '/admin/users/:id/premium', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    await db.run('UPDATE users SET premium = $1 WHERE id = $2', [Number(u.premium) ? 0 : 1, u.id]);
    return ctx.back('/admin/users', 'ok', Number(u.premium) ? 'Premium removed.' : 'Premium activated.');
  }, { admin: true });
  on('POST', '/admin/users/:id/active', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    await db.run('UPDATE users SET active = $1 WHERE id = $2', [Number(u.active) ? 0 : 1, u.id]);
    if (Number(u.active)) await db.run('DELETE FROM sessions WHERE user_id = $1', [u.id]);
    return ctx.back('/admin/users', 'ok', Number(u.active) ? 'Account disabled.' : 'Account enabled.');
  }, { admin: true });
  on('POST', '/admin/users/:id/delete', async (ctx, p) => {
    const u = await studentOr404(ctx, p.id); if (!u) return;
    for (const t of ['sessions', 'attempts', 'submissions']) await db.run(`DELETE FROM ${t} WHERE user_id = $1`, [u.id]);
    await db.run('DELETE FROM users WHERE id = $1', [u.id]);
    return ctx.back('/admin/users', 'ok', 'User deleted.');
  }, { admin: true });

  on('GET', '/admin/questions', async (ctx) => V.adminQuestions(ctx, await db.all('SELECT id, section, prompt, premium, sort FROM questions ORDER BY section DESC, sort, id')), { admin: true });
  on('GET', '/admin/questions/new', (ctx) => V.adminQuestionForm(ctx, { section: 'reading', options: ['', '', '', ''], answer: 0, premium: 1, sort: 999 }), { admin: true });
  const readQuestion = (b) => {
    const q = { section: b.section === 'listening' ? 'listening' : 'reading', passage: clean(b.passage, 4000), prompt: clean(b.prompt, 500),
      options: [0, 1, 2, 3].map((j) => clean(b['o' + j], 300)), answer: Math.min(3, Math.max(0, Number(b.answer) || 0)),
      explanation: clean(b.explanation, 2000), premium: b.premium === '1' ? 1 : 0, sort: Number.isFinite(Number(b.sort)) ? Math.trunc(Number(b.sort)) : 999 };
    const ok = q.prompt && q.options.every(Boolean) && (q.section === 'reading' || q.passage);
    return ok ? q : null;
  };
  on('POST', '/admin/questions/new', async (ctx) => {
    const q = readQuestion(ctx.body);
    if (!q) return ctx.render(400, V.adminQuestionForm({ ...ctx, flash: { type: 'err', text: 'Fill in the question and all four answers (and the script for listening).' } }, { ...ctx.body, options: [0, 1, 2, 3].map((j) => ctx.body['o' + j]) }));
    await db.run('INSERT INTO questions (section, passage, prompt, options, answer, explanation, premium, sort) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [q.section, q.passage, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, q.premium, q.sort]);
    return ctx.back('/admin/questions', 'ok', 'Question added.');
  }, { admin: true });
  on('GET', '/admin/questions/:id', async (ctx, p) => {
    const x = await db.get('SELECT * FROM questions WHERE id = $1', [p.id]);
    if (!x) return ctx.notFound();
    return V.adminQuestionForm(ctx, { ...x, options: JSON.parse(x.options) });
  }, { admin: true });
  on('POST', '/admin/questions/:id', async (ctx, p) => {
    const q = readQuestion(ctx.body);
    if (!q) return ctx.render(400, V.adminQuestionForm({ ...ctx, flash: { type: 'err', text: 'Fill in the question and all four answers (and the script for listening).' } }, { ...ctx.body, id: p.id, options: [0, 1, 2, 3].map((j) => ctx.body['o' + j]) }));
    await db.run('UPDATE questions SET section = $1, passage = $2, prompt = $3, options = $4, answer = $5, explanation = $6, premium = $7, sort = $8 WHERE id = $9',
      [q.section, q.passage, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, q.premium, q.sort, p.id]);
    return ctx.back('/admin/questions', 'ok', 'Question saved.');
  }, { admin: true });
  on('POST', '/admin/questions/:id/delete', async (ctx, p) => {
    await db.run('DELETE FROM questions WHERE id = $1', [p.id]);
    return ctx.back('/admin/questions', 'ok', 'Question deleted.');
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

  on('GET', '/healthz', (ctx) => { ctx.res.writeHead(200, { 'Content-Type': 'text/plain' }); ctx.res.end('ok'); });

  /* request handler */
  async function handle(req, res) {
    const url = new URL(req.url, 'http://local');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    if (PROD) res.setHeader('Strict-Transport-Security', 'max-age=31536000');

    if (req.method === 'GET' && STATIC[url.pathname]) {
      const [file, type] = STATIC[url.pathname];
      staticCache[file] ||= fs.readFileSync(path.join(__dirname, 'public', file));
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' });
      return res.end(staticCache[file]);
    }

    const cookies = parseCookies(req.headers.cookie);
    const session = await auth.loadSession(db, cookies.sid);
    const ctx = {
      req, res, query: url.searchParams, path: url.pathname,
      ip: String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(),
      user: session ? session.user : null, sid: session ? session.sid : null,
      flash: readFlash(cookies.flash), csrf: session ? session.csrf : null,
      body: {}, done: false,
    };
    const outHeaders = {};
    if (ctx.flash) outHeaders['Set-Cookie'] = cookie('flash', '', 0);
    // Visitors without a session get an anonymous CSRF token in a cookie (double-submit).
    if (!ctx.csrf) {
      ctx.csrf = /^[a-f0-9]{64}$/.test(cookies.acsrf || '') ? cookies.acsrf : auth.token();
      if (cookies.acsrf !== ctx.csrf) outHeaders['Set-Cookie'] = [outHeaders['Set-Cookie'], cookie('acsrf', ctx.csrf, 86400)].filter(Boolean);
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
      const s = await auth.createSession(db, userId);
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
  const n = Number((await db.get('SELECT COUNT(*) AS n FROM questions')).n);
  if (n > 0) return;
  let sort = 10;
  for (const q of QUESTIONS) {
    await db.run('INSERT INTO questions (section, passage, prompt, options, answer, explanation, premium, sort) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [q.section, q.passage, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, q.premium, sort]);
    sort += 10;
  }
}

if (require.main === module) {
  createApp().then(({ server, db }) => {
    const port = Number(process.env.PORT) || 3000;
    server.listen(port, () => console.log(`TEF Prep running on port ${port} (${db.kind})`));
  }).catch((e) => { console.error(e); process.exit(1); });
}

module.exports = { createApp };
