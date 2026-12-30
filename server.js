'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const dbLib = require('./lib/db');
const auth = require('./lib/auth');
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
  await seed(db);

  const routes = [];
  const on = (method, pattern, handler, opts = {}) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '(\\d+)'; }) + '/?$');
    routes.push({ method, re, keys, handler, ...opts });
  };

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
  on('GET', '/signup', (ctx) => (ctx.user ? ctx.go('/dashboard') : V.authForm(ctx, 'signup')));
  on('GET', '/login', (ctx) => (ctx.user ? ctx.go('/dashboard') : V.authForm(ctx, 'login')));
  on('POST', '/signup', async (ctx) => {
    const name = clean(ctx.body.name, 80), email = clean(ctx.body.email, 200).toLowerCase(), password = String(ctx.body.password || '');
    if (!name || !validEmail(email)) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Please enter your name and a valid email.' } }, 'signup', { name, email }));
    if (password.length < 8 || password.length > 200) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'Your password needs at least 8 characters.' } }, 'signup', { name, email }));
    if (auth.rateLimited('signup:' + ctx.ip, Number(process.env.SIGNUP_LIMIT) || 10, 60 * 60e3)) return ctx.render(429, V.authForm({ ...ctx, flash: { type: 'err', text: 'Too many sign-ups from this connection. Try again later.' } }, 'signup', { name, email }));
    if (await db.get('SELECT id FROM users WHERE email = $1', [email])) return ctx.render(400, V.authForm({ ...ctx, flash: { type: 'err', text: 'An account with this email already exists. Try logging in.' } }, 'signup', { name, email }));
    const role = ADMIN_EMAIL && email === ADMIN_EMAIL ? 'admin' : 'student';
    const row = await db.get('INSERT INTO users (email, name, pass, role, premium, created_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [email, name, auth.hashPassword(password), role, role === 'admin' ? 1 : 0, now()]);
    return ctx.login(Number(row.id), role === 'admin' ? '/admin' : '/tests/1', `Welcome, ${name.split(' ')[0]}! Your account is ready.`);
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
    const attempts = await db.all('SELECT section, score, total, created_at, test_no FROM attempts WHERE user_id = $1 ORDER BY id DESC LIMIT 50', [ctx.user.id]);
    const subs = await db.all('SELECT * FROM submissions WHERE user_id = $1 ORDER BY id DESC', [ctx.user.id]);
    return V.dashboard(ctx, attempts.map((a) => ({ ...a, score: Number(a.score), total: Number(a.total) })), subs.map((s) => ({ ...s, taskTitle: taskTitle(s.task) })));
  }, { auth: true });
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
      await db.run('INSERT INTO attempts (user_id, section, score, total, created_at, test_no) VALUES ($1, $2, $3, $4, $5, $6)', [ctx.user.id, section, score, graded.length, now(), t.n]);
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
  const GUIDES = { strategy: guideHtml('strategy.html'), models: guideHtml('models.html'), practice: guideHtml('practice.html'), corrections: guideHtml('corrections.html'), resources: guideHtml('resources.html') };
  on('GET', '/guides', (ctx) => V.guidesIndex(ctx));
  on('GET', '/guides/strategy', (ctx) => V.guidePage(ctx, 'TEF Canada strategy guide', GUIDES.strategy));
  on('GET', '/guides/practice', (ctx) => V.guidePage(ctx, 'Practice topics bank', GUIDES.practice));
  on('GET', '/guides/corrections', (ctx) => V.guidePage(ctx, 'Common corrections', GUIDES.corrections));
  on('GET', '/guides/resources', (ctx) => V.guidePage(ctx, 'Free study resources', GUIDES.resources));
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
      body: {}, done: false,
    };
    const outHeaders = {};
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
