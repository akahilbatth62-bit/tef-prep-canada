'use strict';
process.env.ADMIN_EMAIL = 'boss@example.com';
process.env.SIGNUP_LIMIT = '100';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');
const { TESTS } = require('../lib/tests');

let server, base;
before(async () => {
  ({ server } = await createApp());
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

// Minimal cookie-keeping browser.
function browser() {
  const jar = {};
  const store = (res) => {
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';'); const i = pair.indexOf('=');
      const k = pair.slice(0, i), v = pair.slice(i + 1);
      if (/Max-Age=0/.test(c)) delete jar[k]; else jar[k] = v;
    }
  };
  const header = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
  const b = {
    jar,
    async get(path) { const res = await fetch(base + path, { headers: { cookie: header() }, redirect: 'manual' }); store(res); return { res, html: await res.text() }; },
    csrf(html) { const m = html.match(/name="_csrf" value="([a-f0-9]+)"/); return m && m[1]; },
    async post(path, data, csrf) {
      const body = new URLSearchParams({ _csrf: csrf ?? b.lastCsrf ?? '', ...data });
      const res = await fetch(base + path, { method: 'POST', body, headers: { cookie: header(), 'content-type': 'application/x-www-form-urlencoded' }, redirect: 'manual' });
      store(res); return { res, html: await res.text() };
    },
    async page(path) { const r = await b.get(path); b.lastCsrf = b.csrf(r.html) || b.lastCsrf; return r; },
  };
  return b;
}
async function signup(b, name, email, password = 'correct horse 1') {
  await b.page('/signup');
  return b.post('/signup', { name, email, password });
}

test('public pages render', async () => {
  for (const p of ['/', '/about-tef', '/pricing', '/nclc', '/contact', '/privacy', '/login', '/signup', '/tests']) {
    const { res, html } = await browser().get(p);
    assert.equal(res.status, 200, p);
    assert.match(html, /TEF Prep/);
  }
  const s = await browser().get('/static/style.css');
  assert.equal(s.res.status, 200);
  assert.equal((await browser().get('/nope')).res.status, 404);
});

test('practice pages need a login', async () => {
  const { res } = await browser().get('/tests/1/reading');
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/login');
});

test('POST without a valid CSRF token is rejected', async () => {
  const b = browser();
  await b.page('/signup');
  const r = await b.post('/signup', { name: 'X', email: 'x@example.com', password: 'longenough1' }, 'bad');
  assert.equal(r.res.status, 403);
});

test('signup, take Mock Test 1 reading and listening, scores saved to dashboard', async () => {
  const b = browser();
  const r = await signup(b, 'Ana Lopez', 'ana@example.com');
  assert.equal(r.res.status, 303);
  assert.equal(r.res.headers.get('location'), '/tests/1');
  assert.ok(b.jar.sid);
  for (const part of ['reading', 'listening']) {
    const page = await b.page(`/tests/1/${part}`);
    const ids = [...new Set([...page.html.matchAll(/name="q(\d+)"/g)].map((m) => m[1]))];
    assert.equal(ids.length, 40, `${part} has 40 questions`);
    const res = await b.post(`/tests/1/${part}`, {});
    assert.equal(res.res.status, 200);
    assert.match(res.html, /0 \/ 40/);
  }
  const dash = await b.page('/dashboard');
  assert.match(dash.html, /Mock 1/);
  for (const part of ['', '/writing', '/speaking']) assert.equal((await b.get('/tests/1' + part)).res.status, 200);
  assert.equal((await b.get('/tests/99')).res.status, 404);
  if (TESTS.length > 1) {
    const locked = await b.get('/tests/2/reading');
    assert.equal(locked.res.status, 303);
    assert.equal(locked.res.headers.get('location'), '/pricing');
  }
});

test('duplicate email and short password are refused', async () => {
  const b = browser();
  await signup(b, 'Ana Two', 'dup@example.com');
  const b2 = browser();
  const r = await signup(b2, 'Ana Three', 'dup@example.com');
  assert.equal(r.res.status, 400);
  const r2 = await signup(browser(), 'Short', 'short@example.com', 'abc');
  assert.equal(r2.res.status, 400);
});

test('login with wrong password fails, right password works', async () => {
  await signup(browser(), 'Login Test', 'login@example.com', 'my secret 123');
  const b = browser();
  await b.page('/login');
  const bad = await b.post('/login', { email: 'login@example.com', password: 'nope' });
  assert.equal(bad.res.status, 400);
  await b.page('/login');
  const good = await b.post('/login', { email: 'LOGIN@example.com', password: 'my secret 123' });
  assert.equal(good.res.status, 303);
  assert.equal(good.res.headers.get('location'), '/dashboard');
  await b.page('/dashboard');
  const out = await b.post('/logout', {});
  assert.equal(out.res.status, 303);
  assert.equal((await b.get('/dashboard')).res.status, 303);
});

test('students cannot open admin pages', async () => {
  const b = browser();
  await signup(b, 'Student', 'student@example.com');
  assert.equal((await b.get('/admin')).res.status, 404);
  await b.page('/dashboard');
  assert.equal((await b.post('/admin/users/1/premium', {})).res.status, 404);
});

test('admin email becomes admin; can grant premium, edit questions, give feedback', async () => {
  const s = browser();
  await signup(s, 'Pupil', 'pupil@example.com');
  await s.page('/tests/1/writing');
  const free = await s.post('/tests/1/writing', { section: 'A', body: 'Le chien est rentré chez lui après un long voyage dans la neige et le froid.' });
  assert.equal(free.res.status, 303);

  const a = browser();
  const r = await signup(a, 'Sahil', 'BOSS@example.com');
  assert.equal(r.res.headers.get('location'), '/admin');
  const users = await a.page('/admin/users');
  assert.match(users.html, /pupil@example.com/);
  const id = users.html.match(/\/admin\/users\/(\d+)\/premium[\s\S]*?pupil@example.com|pupil@example.com[\s\S]*?\/admin\/users\/(\d+)\/premium/);
  const uid = id[1] || id[2];
  const g = await a.post(`/admin/users/${uid}/premium`, {});
  assert.equal(g.res.status, 303);

  if (TESTS.length > 1) assert.equal((await s.get('/tests/2/reading')).res.status, 200, 'premium student opens test 2');

  // add a question
  await a.page('/admin/questions/new');
  const add = await a.post('/admin/questions/new', { test_no: '1', section: 'listening', passage: 'Bonjour à tous.', prompt: 'Que dit-on ?', o0: 'Bonjour', o1: 'Salut', o2: 'Allô', o3: 'Bonsoir', answer: '0', explanation: 'x', premium: '0', sort: '5' });
  assert.equal(add.res.status, 303);
  const list = await a.page('/admin/questions?test=1');
  assert.match(list.html, /Que dit-on/);
  const bad = await a.post('/admin/questions/new', { section: 'reading', prompt: '', o0: 'a', o1: 'b', o2: 'c', o3: 'd', answer: '0' });
  assert.equal(bad.res.status, 400);

  // feedback on the writing submission
  const subs = await a.page('/admin/submissions');
  const sid = subs.html.match(/action="\/admin\/submissions\/(\d+)"/)[1];
  await a.post(`/admin/submissions/${sid}`, { feedback: 'Très bien, attention aux accords.' });
  const dash = await s.page('/dashboard');
  assert.match(dash.html, /attention aux accords/);
});

test('contact form saves a message the admin can see', async () => {
  const v = browser();
  await v.page('/contact');
  const r = await v.post('/contact', { name: 'Visitor', email: 'visit@example.com', body: "I'd like Premium" });
  assert.equal(r.res.status, 303);
  const a = browser();
  await a.page('/login');
  await a.post('/login', { email: 'boss@example.com', password: 'correct horse 1' });
  const m = await a.page('/admin/messages');
  assert.match(m.html, /I&#39;d like Premium/);
});

test('HTML is escaped', async () => {
  const b = browser();
  await signup(b, '<script>alert(1)</script>', 'xss@example.com');
  const d = await b.page('/dashboard');
  assert.doesNotMatch(d.html, /<script>alert/);
});

test('mock test 1 shows the TEF exam parts in order', async () => {
  const b = browser();
  await signup(b, 'Parts', 'parts@example.com');
  const r = await b.get('/tests/1/reading');
  const heads = [...r.html.matchAll(/<div class="parthead"><b>Partie ([A-E])/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['A', 'B', 'C', 'D', 'E']);
  assert.equal((r.html.match(/<fieldset class="q"/g) || []).length, 40);
  const l = await b.get('/tests/1/listening');
  assert.deepEqual([...l.html.matchAll(/<div class="parthead"><b>Partie ([A-D])/g)].map((m) => m[1]), ['A', 'B', 'C', 'D']);
});

test('an account works on one device at a time', async () => {
  const a = browser();
  await signup(a, 'Solo', 'solo@example.com');
  assert.equal((await a.get('/dashboard')).res.status, 200);
  const b = browser();
  await b.page('/login');
  await b.post('/login', { email: 'solo@example.com', password: 'correct horse 1' });
  assert.equal((await b.get('/dashboard')).res.status, 200);
  const kicked = await a.get('/dashboard');
  assert.equal(kicked.res.status, 303);
  assert.equal(kicked.res.headers.get('location'), '/login');
});

test('admin can give Premium with an end date and see login activity', async () => {
  const s = browser();
  await signup(s, 'Friend', 'friend@example.com');
  const adm = browser();
  await adm.page('/login');
  await adm.post('/login', { email: 'boss@example.com', password: 'correct horse 1' });
  const list = await adm.page('/admin/users');
  const row = list.html.split('<tr>').find((r) => r.includes('friend@example.com'));
  const id = row.match(/\/admin\/users\/(\d+)\/premium/)[1];
  assert.match(row, /1 logins/);
  await adm.post(`/admin/users/${id}/premium`, { months: '3' });
  const after = await adm.page('/admin/users');
  assert.match(after.html, /until \d{4}-\d{2}-\d{2}/);
  assert.equal((await s.get('/tests/2/reading')).res.status, 200);
  const hist = await adm.get(`/admin/users/${id}/logins`);
  assert.equal(hist.res.status, 200);
});

test('email code: sign-up verification and password reset', async () => {
  const mail = require('../lib/mail');
  process.env.MAIL_TEST = '1';
  try {
    const b = browser();
    await b.page('/signup');
    const r = await b.post('/signup', { name: 'Coded', email: 'coded@example.com', password: 'correct horse 1' });
    assert.match(r.html, /Check your email/);
    assert.equal((await b.get('/dashboard')).res.status, 303);
    const code = mail.outbox.at(-1).text.match(/code is: (\d{6})/)[1];
    b.lastCsrf = b.csrf(r.html) || b.lastCsrf;
    const bad = await b.post('/signup/verify', { email: 'coded@example.com', code: '000000' === code ? '111111' : '000000' });
    assert.match(bad.html, /not right/);
    const ok = await b.post('/signup/verify', { email: 'coded@example.com', code });
    assert.equal(ok.res.status, 303);
    assert.equal((await b.get('/dashboard')).res.status, 200);

    const c = browser();
    await c.page('/forgot');
    const f = await c.post('/forgot', { email: 'coded@example.com' });
    assert.match(f.html, /Reset your password/);
    const rc = mail.outbox.at(-1).text.match(/code is: (\d{6})/)[1];
    c.lastCsrf = c.csrf(f.html) || c.lastCsrf;
    const done = await c.post('/reset', { email: 'coded@example.com', code: rc, password: 'new horse 22' });
    assert.equal(done.res.status, 303);
    const d = browser();
    await d.page('/login');
    const li = await d.post('/login', { email: 'coded@example.com', password: 'new horse 22' });
    assert.equal(li.res.status, 303);
  } finally { delete process.env.MAIL_TEST; }
});

test('robots.txt, sitemap and SEO tags', async () => {
  const r = await fetch(base + '/robots.txt'); const t = await r.text();
  assert.match(t, /Sitemap: .*\/sitemap\.xml/);
  const sm = await (await fetch(base + '/sitemap.xml')).text();
  assert.match(sm, /<loc>[^<]*\/tests\/1<\/loc>/);
  assert.match(sm, /<loc>[^<]*\/guides\/practice<\/loc>/);
  const home = await (await fetch(base + '/')).text();
  assert.match(home, /<link rel="canonical"/);
  assert.match(home, /og:title/);
  const login = await (await fetch(base + '/login')).text();
  assert.match(login, /noindex/);
});

test('free level check works without an account', async () => {
  const b = browser();
  const { res, html } = await b.page('/diagnostic');
  assert.equal(res.status, 200);
  const ids = [...html.matchAll(/name="q(\d+)"/g)].map((m) => m[1]);
  const uniq = [...new Set(ids)];
  assert.equal(uniq.length, 10);
  const data = Object.fromEntries(uniq.map((id) => ['q' + id, '0']));
  const r = await b.post('/diagnostic', data);
  assert.equal(r.res.status, 200);
  assert.match(r.html, /Your level check/);
  assert.match(r.html, /NCLC|Below NCLC 4/);
  assert.match((await browser().get('/')).html, /href="\/diagnostic"/);
});

test('dashboard shows progress and weakest parts; speaking page has a recorder', async () => {
  const b = browser();
  await signup(b, 'Progress Pat', 'pat@example.com');
  const quiz = await b.page('/tests/1/reading');
  const ids = [...new Set([...quiz.html.matchAll(/name="q(\d+)"/g)].map((m) => m[1]))];
  await b.post('/tests/1/reading', Object.fromEntries(ids.map((id) => ['q' + id, '1'])));
  const d = await b.get('/dashboard');
  assert.match(d.html, /Score history/);
  assert.match(d.html, /class="trend"/);
  assert.match(d.html, /Partie A/);
  assert.match(d.html, /NCLC/);
  const sp = await b.get('/tests/1/speaking');
  assert.match(sp.html, /data-rec-start/);
});

test('daily practice counts a streak; guides and writing checker render', async () => {
  const b = browser();
  await signup(b, 'Daily Dee', 'dee@example.com');
  const d = await b.page('/daily');
  assert.equal(d.res.status, 200);
  const ids = [...new Set([...d.html.matchAll(/name="q(\d+)"/g)].map((m) => m[1]))];
  assert.equal(ids.length, 3);
  const r = await b.post('/daily', Object.fromEntries(ids.map((id) => ['q' + id, '0'])));
  assert.match(r.html, /1 day/);
  assert.match((await b.get('/dashboard')).html, /1-day streak/);
  for (const g of ['/guides/speaking-topics', '/guides/writing-section-b-example', '/guides/tef-vs-tcf']) {
    const { res, html } = await browser().get(g);
    assert.equal(res.status, 200, g); assert.match(html, /class="prose"/);
  }
  assert.match((await b.get('/tests/1/writing')).html, /data-check="B"/);
});

test('referral link gives the referrer a week of Premium; admin sees traffic', async () => {
  const a = browser();
  await signup(a, 'Ref Rita', 'rita@example.com');
  const dash = await a.get('/dashboard');
  const code = dash.html.match(/signup\?ref=([a-z0-9]+)/)[1];
  const friend = browser();
  await friend.page('/signup?ref=' + code);
  await friend.post('/signup', { name: 'Friend Fred', email: 'fred@example.com', password: 'correct horse 1' });
  const after = await a.get('/dashboard');
  assert.match(after.html, /<b>1<\/b> friend joined/);
  assert.match(after.html, /pill pro">Premium/);
  const admin = browser();
  await admin.page('/login');
  await admin.post('/login', { email: 'boss@example.com', password: 'correct horse 1' });
  const ah = await admin.get('/admin');
  assert.match(ah.html, /Visitors, last 7 days/);
  assert.match(ah.html, /joined through a referral link/);
});
