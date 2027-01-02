'use strict';
const { NCLC, PRICING, TEACHER, nclcLevel } = require('./content');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const date = (iso) => (iso ? new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'America/Toronto' }) : '');
const csrfField = (ctx) => `<input type="hidden" name="_csrf" value="${esc(ctx.csrf)}">`;

const ASSET_V = require('node:crypto').createHash('sha1').update(['style.css', 'app.js'].map((f) => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'public', f))).join('')).digest('hex').slice(0, 10);
const SITE_URL = (process.env.SITE_URL || 'https://tef-prep-canada.onrender.com').replace(/\/$/, '');
const PRIVATE = /^\/(admin|dashboard|login|forgot|reset|signup\/|attempts|results)/;
function layout(ctx, { title, path = '', body, description = 'Free TEF Canada practice tests for reading, listening, writing and speaking, with sample answers, scores and your NCLC level. Built for Canadian immigration and citizenship.' }) {
  const u = ctx.user;
  const link = (href, label) => `<a href="${href}"${path === href || (href !== '/' && path.startsWith(href)) ? ' aria-current="page"' : ''}>${label}</a>`;
  const right = u
    ? `${link('/dashboard', 'Dashboard')}${u.role === 'admin' ? link('/admin', 'Admin') : ''}<form method="post" action="/logout">${csrfField(ctx)}<button type="submit">Log out</button></form>`
    : `${link('/login', 'Log in')}<a class="btn red small" href="/signup">Sign up free</a>`;
  const flash = ctx.flash ? `<div class="wrap"><div class="flash ${ctx.flash.type === 'err' ? 'err' : 'ok'}" role="status">${esc(ctx.flash.text)}</div></div>` : '';
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · TEF Prep Canada</title>
<meta name="description" content="${esc(description)}">
${PRIVATE.test(ctx.path || path) ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE_URL}${esc(ctx.path || path || '/')}">`}
${process.env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}">` : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="TEF Prep Canada">
<meta property="og:title" content="${esc(title)} · TEF Prep Canada"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE_URL}${esc(ctx.path || path || '/')}"><meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/style.css?v=${ASSET_V}"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%231c1a16'/%3E%3Cpath d='M9 22l7-13 7 13' stroke='%23d4af37' stroke-width='3' fill='none'/%3E%3C/svg%3E">
</head><body>
<header class="top"><div class="wrap"><a class="logo" href="/">TEF Prep <span>Canada</span></a>
<nav class="nav" aria-label="Main">${link('/tests', 'Mock tests')}${link('/guides', 'Guides')}${link('/nclc', 'NCLC calculator')}${link('/about-tef', 'About the TEF')}${link('/pricing', 'Pricing')}${right}</nav></div></header>
<main>${flash ? `<div class="band" style="padding-bottom:0">${flash}</div>` : ''}${body}</main>
<footer class="site"><div class="wrap"><span>© ${new Date().getFullYear()} TEF Prep Canada · Practice items are written for this site and are not official TEF Canada items.</span><span><a href="/contact">Contact</a> · <a href="/about-tef">About the TEF</a> · <a href="/privacy">Privacy</a></span></div></footer>
<script src="/static/app.js?v=${ASSET_V}" defer></script></body></html>`;
}

function home(ctx, stats) {
  const skills = [
    ['#8a6516', 'Reading', 'Compréhension écrite', '40 questions in 60 minutes. Notices, emails, articles and opinion pieces.'],
    ['#d4af37', 'Listening', 'Compréhension orale', '40 questions in 40 minutes. Messages, announcements and interviews.'],
    ['#b8892f', 'Writing', 'Expression écrite', '2 tasks in 60 minutes: continue a news story, then argue an opinion.'],
    ['#e2c054', 'Speaking', 'Expression orale', '2 tasks in 15 minutes: ask for information, then convince someone.'],
  ];
  return layout(ctx, { title: 'Free TEF Canada practice tests with NCLC scores', path: '/', description: 'Practise for the TEF Canada with full mock tests in the real exam format: reading, listening with audio, writing and speaking with sample answers. Free to start, scores shown as NCLC levels.', body: `
<section class="hero band"><div class="wrap">
  <div>
    <h1>Pass the TEF Canada. <span>Reach NCLC 7 and up.</span></h1>
    <p>Timed practice for all four skills, instant scoring with explanations, writing feedback from a teacher, and a calculator that turns your TEF score into NCLC levels for Express Entry.</p>
    <div class="cta"><a class="btn red" href="/tests">${ctx.user ? 'Go to my mock tests' : 'Try Mock Test 1 free'}</a><a class="btn ghost" href="/diagnostic">Free 10-minute level check</a></div>
    <p class="tiny" style="margin-top:16px">${stats.tests} full mock tests · ${stats.questions} reading and listening questions</p>
  </div>
  <svg class="dial" viewBox="-50 -10 400 320" role="img" aria-label="Four TEF skills around a target of NCLC 7">
    <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6516"/><stop offset=".35" stop-color="#f7e48e"/><stop offset=".5" stop-color="#fff8d2"/><stop offset=".7" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6516"/></linearGradient><linearGradient id="g2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a57d1c"/><stop offset=".45" stop-color="#f3d977"/><stop offset=".6" stop-color="#fffbe0"/><stop offset="1" stop-color="#b8892f"/></linearGradient></defs>
    <circle cx="150" cy="150" r="128" class="d-halo"/>
    <g fill="none" stroke-width="22" stroke-linecap="round">
      <path d="M150 34a116 116 0 0 1 116 116" stroke="url(#g1)"/><path d="M266 150a116 116 0 0 1-116 116" stroke="url(#g2)"/>
      <path d="M150 266a116 116 0 0 1-116-116" stroke="url(#g1)"/><path d="M34 150a116 116 0 0 1 116-116" stroke="url(#g2)"/></g>
    <circle cx="150" cy="150" r="78" class="d-core" stroke="url(#g1)" stroke-width="3"/>
    <text x="150" y="142" text-anchor="middle" class="d-sub" font-family="Inter" font-size="16">Objectif</text>
    <text x="150" y="178" text-anchor="middle" class="d-main" font-family="Outfit" font-weight="800" font-size="40">NCLC 7</text>
    <g class="d-lab" font-family="Inter" font-size="14" font-weight="600"><text x="246" y="54">Lire</text><text x="246" y="257">Écouter</text><text x="54" y="257" text-anchor="end">Écrire</text><text x="54" y="54" text-anchor="end">Parler</text></g>
  </svg>
</div></section>
<section class="band"><div class="wrap">
  <h2>Practise every part of the exam</h2>
  <div class="grid g4">${skills.map(([c, en, fr, d]) => `<div class="card skill"><h3><span class="skill-dot" style="background:${c}"></span>${en}</h3><p class="muted tiny" style="margin:0 0 6px">${fr}</p><p style="margin:0">${d}</p></div>`).join('')}</div>
</div></section>
${teacherScores()}
<section class="band" style="background:var(--card);border-block:1px solid var(--line)"><div class="wrap grid g2" style="align-items:start">
  <div><h2>How it works</h2>
  <ol class="steps"><li><div><b>Create a free account</b><br><span class="muted">Your scores and writing are saved to your dashboard.</span></div></li>
  <li><div><b>Practise under exam timing</b><br><span class="muted">Every answer comes with an explanation in plain language.</span></div></li>
  <li><div><b>Get writing feedback</b><br><span class="muted">Submit your texts and a teacher marks them with comments.</span></div></li>
  <li><div><b>Track your NCLC level</b><br><span class="muted">See where you stand against the NCLC 7 cut-offs before exam day.</span></div></li></ol></div>
  <div><h2>Questions</h2>
  <details><summary>Is this the official TEF Canada?</summary><p>No. The TEF Canada is run by the CCI Paris Île-de-France. Our practice items are written to match its format so you can train under the same conditions.</p></details>
  <details><summary>What score do I need for Express Entry?</summary><p>Most French-language draws ask for NCLC 7 in all four skills. Use the <a href="/nclc">NCLC calculator</a> to convert your scores.</p></details>
  <details><summary>What do I get with Premium?</summary><p>Every full mock test in the TEF Canada format, plus teacher feedback on your writing. See <a href="/pricing">Pricing</a>.</p></details>
  <details><summary>Do I need to install anything?</summary><p>No. It works in any browser on your phone or computer. Listening uses your device's French voice.</p></details></div>
</div></section>
<section class="band"><div class="narrow" style="text-align:center"><h2>Start practising today</h2><p class="muted">Free account, no card needed.</p><a class="btn red" href="${ctx.user ? '/tests' : '/signup'}">${ctx.user ? 'Go to my mock tests' : 'Create my free account'}</a></div></section>` });
}


function teacherScores(title = "Your teacher's TEF Canada results") {
  const t = TEACHER;
  return `<section class="band" id="teacher"><div class="wrap">
  <h2>${esc(title)}</h2>
  <p class="muted">${esc(t.name)} wrote these practice materials and marks every Premium writing submission. Official TEF Canada results, session of ${esc(t.session)}, valid until ${esc(t.validUntil)}.</p>
  <div class="grid g4" style="margin-top:18px">${t.scores.map((x) => `<div class="card result">
    <span class="tiny muted">${esc(x.fr)}</span><h3 style="margin:2px 0 10px">${esc(x.skill)}</h3>
    <div class="big">${x.score}<span class="tiny muted"> / 699</span></div>
    <div class="meter" aria-hidden="true"><span style="width:${((x.score / 699) * 100).toFixed(1)}%"></span></div>
    <div class="row-actions" style="margin-top:10px"><span class="pill pro">NCLC ${x.nclc}</span><span class="pill">CEFR ${esc(x.cefr)}</span></div></div>`).join('')}</div>
  </div></section>`;
}


function guidesIndex(ctx) {
  const pro = ctx.user && (ctx.user.premium || ctx.user.role === 'admin');
  return layout(ctx, { title: 'TEF Canada study guides and practice topics', path: '/guides', description: 'Free TEF Canada guides: exam strategy, writing and speaking topics with sample answers, common French mistakes and study resources.', body: `
<section class="band"><div class="wrap">
  <h1>Study guides</h1><p class="muted">Written by ${esc(TEACHER.name)}, who scored NCLC 9 in writing on the TEF Canada.</p>
  <div class="grid g2" style="margin-top:18px">
    <a class="card" href="/guides/strategy" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">TEF strategy guide</h3><p class="muted" style="margin:0">The themes of Sections A and B, a worked example paragraph by paragraph with English, and the podcasts and websites for listening and reading.</p></a>
    <a class="card" href="/guides/practice" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">Practice topics bank</h3><p class="muted" style="margin:0">Writing prompts for Sections A and B, plus full speaking scripts: 12+ questions per Section A topic and counter-arguments for Section B, all with English.</p></a>
    <a class="card" href="/guides/corrections" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">Common corrections</h3><p class="muted" style="margin:0">The mistakes a TEF coach corrects most in writing and speaking, and how to fix them.</p></a>
    <a class="card" href="/guides/resources" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">Free study resources</h3><p class="muted" style="margin:0">Newspapers, simulations, meetups and vocabulary habits for reading, listening and speaking.</p></a>
    <a class="card" href="/guides/speaking-topics" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">TEF Canada speaking topics 2027</h3><p class="muted" style="margin:0">The kinds of ads you get in Sections A and B, with example questions, openings and how to answer objections.</p></a>
    <a class="card" href="/guides/writing-section-b-example" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">Writing Section B: full example</h3><p class="muted" style="margin:0">A complete opinion letter to an editor, paragraph by paragraph, with the structure and connectors examiners look for.</p></a>
    <a class="card" href="/guides/tef-vs-tcf" style="text-decoration:none;color:inherit"><span class="pill">Free</span><h3 style="margin-top:10px">TEF Canada vs TCF Canada</h3><p class="muted" style="margin:0">How the two IRCC-approved French tests differ in format and scoring, and how to choose.</p></a>
    <a class="card" href="${pro ? '/guides/model-answers' : '/pricing'}" style="text-decoration:none;color:inherit"><span class="pill pro">${pro ? 'Premium' : '🔒 Premium'}</span><h3 style="margin-top:10px">Model answers library</h3><p class="muted" style="margin:0">16 Section A news stories and 17 Section B opinion letters, sorted by exam theme, each paragraph with its English translation and key vocabulary.</p></a>
  </div>
</div></section>` });
}

function guidePage(ctx, title, html, description) {
  // Section links from each <h2 id> so long guides are easy to move around in.
  const links = [...html.matchAll(/<h2 id="([^"]+)"(?: data-nav="([^"]+)")?>([^<]+)<\/h2>/g)].map((m) => `<a href="#${m[1]}">${m[2] || m[3]}</a>`).join('');
  const hasEn = html.includes('class="en');
  const bar = links || hasEn ? `<nav class="gbar">${links}${hasEn ? '<button type="button" class="ghost" data-toggle-en>Hide English</button>' : ''}</nav>` : '';
  return layout(ctx, { title: `${title} · TEF Canada`, path: '/guides', description: description || `${title} for the TEF Canada French exam: free, practical help for reading, listening, writing and speaking.`, body: `<section class="band"><div class="narrow"><p class="tiny"><a href="/guides">← All guides</a></p><h1>${esc(title)}</h1>${bar}<div class="prose">${html}</div></div></section>` });
}

function aboutTef(ctx) {
  const rows = [10, 9, 8, 7, 6, 5, 4].map((lv) => `<tr><td>NCLC ${lv}</td>${NCLC[lv].map((v, k) => `<td class="num">${v}${lv === 10 ? '–699' : `–${lv === 10 ? 699 : NCLC[lv + 1][k] - 1}`}</td>`).join('')}</tr>`).join('');
  return layout(ctx, { title: 'What is the TEF Canada? Format, scoring and NCLC', path: '/about-tef', description: 'How the TEF Canada works: the four sections, timing, how scores convert to NCLC levels, and what you need for Express Entry and citizenship.', body: `
<section class="band"><div class="narrow">
  <h1>About the TEF Canada</h1>
  <p>The Test d'évaluation de français (TEF) Canada measures your French for Canadian immigration and citizenship. IRCC converts each of your four scores into an NCLC level (Niveaux de compétence linguistique canadiens).</p>
  <h2>The four tests</h2>
  <div class="scroll"><table><thead><tr><th>Test</th><th>Format</th><th class="num">Time</th></tr></thead><tbody>
  <tr><td>Compréhension écrite (reading)</td><td>40 multiple-choice questions</td><td class="num">60 min</td></tr>
  <tr><td>Compréhension orale (listening)</td><td>40 multiple-choice questions</td><td class="num">40 min</td></tr>
  <tr><td>Expression écrite (writing)</td><td>2 tasks: continue a news story (80+ words) and give an argued opinion (200+ words)</td><td class="num">60 min</td></tr>
  <tr><td>Expression orale (speaking)</td><td>2 tasks with an examiner: ask for information, then convince</td><td class="num">15 min</td></tr></tbody></table></div>
  <h2 style="margin-top:32px">Score to NCLC (tests after Dec 10, 2023)</h2>
  <div class="scroll"><table><thead><tr><th>Level</th><th class="num">Reading</th><th class="num">Writing</th><th class="num">Listening</th><th class="num">Speaking</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="tiny muted">Source: IRCC language test equivalency charts. Always check the current table on canada.ca before you apply.</p>
  <a class="btn red" href="/nclc">Convert my scores</a>
</div></section>${teacherScores('Our teacher\'s results')}` });
}

function pricing(ctx, stats) {
  const pro = ctx.user && ctx.user.premium;
  return layout(ctx, { title: 'Pricing: free and Premium TEF practice', path: '/pricing', description: 'Start TEF Canada practice for free. Premium unlocks every mock test and the model answers library.', body: `
<section class="band"><div class="wrap">
  <h1>Simple pricing</h1><p class="muted">Start free. Upgrade when you want the full question bank and writing feedback.</p>
  <div class="grid g2" style="margin-top:20px">
    <div class="card plan"><h3>Free</h3><div class="price">$0</div>
      <ul><li>Mock Test 1, complete: 40 reading, 40 listening, writing A+B, speaking A+B</li><li>Instant scores with explanations</li><li>NCLC calculator and score history</li></ul>
      <a class="btn ghost" href="${ctx.user ? '/tests/1' : '/signup'}">${ctx.user ? 'Take Mock Test 1' : 'Sign up free'}</a></div>
    <div class="card plan pro"><h3>Premium</h3><div class="price">${esc(PRICING.premiumPrice)}</div><p class="muted" style="margin:0">${esc(PRICING.premiumTerm)}</p>
      <ul><li>${stats.premiumTests} more full mock tests in the TEF Canada format (${stats.premiumTests * 40} reading + ${stats.premiumTests * 40} listening questions)</li><li>Writing and speaking Sections A and B for every test</li><li>Teacher feedback on every writing submission</li><li>Model answers library for Sections A and B</li><li>Priority help by message</li></ul>
      ${pro ? '<span class="pill pro">You have Premium</span>' : `<a class="btn red" href="/contact?topic=premium">Get Premium</a><p class="tiny muted">Send us a message from the contact page. We reply with payment details (Interac e-Transfer) and activate your account within 24 hours.</p>`}</div>
  </div>
</div></section>` });
}

function authShell(ctx, title, path, inner) {
  return layout(ctx, { title, path, body: `<section class="band"><div class="narrow" style="max-width:440px"><div class="card auth">${inner}</div></div></section>` });
}

function authForm(ctx, mode, values = {}) {
  const signup = mode === 'signup';
  return authShell(ctx, signup ? 'Sign up' : 'Log in', signup ? '/signup' : '/login', `
  <h1>${signup ? 'Create your free account' : 'Welcome back'}</h1>
  <p class="muted tiny">${signup ? 'Mock Test 1 is free. We will email you a 6-digit code to confirm your address.' : 'Log in to continue your practice.'}</p>
  <form method="post" action="/${mode}">${csrfField(ctx)}
    ${signup ? `<label class="f" for="name">Name</label><input id="name" name="name" autocomplete="name" required maxlength="80" value="${esc(values.name)}">` : ''}
    <label class="f" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200" value="${esc(values.email)}">
    <div class="pwrow"><label class="f" for="password">Password</label>${signup ? '' : '<a class="tiny" href="/forgot">Forgot password?</a>'}</div>
    <input id="password" name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required minlength="${signup ? 8 : 1}" maxlength="200">
    ${signup ? '<p class="tiny muted" style="margin:6px 0 0">At least 8 characters.</p>' : ''}
    <button class="red" type="submit" style="width:100%;margin-top:18px">${signup ? 'Create account' : 'Log in'}</button>
  </form>
  <div class="auth-alt"><span>${signup ? 'Already have an account?' : 'New here?'}</span>
    <a class="btn ghost" href="${signup ? '/login' : '/signup'}" style="width:100%">${signup ? 'Log in' : 'Create a free account'}</a></div>`);
}

function codeForm(ctx, purpose, email) {
  const reset = purpose === 'reset';
  return authShell(ctx, reset ? 'Reset password' : 'Confirm your email', reset ? '/login' : '/signup', `
  <h1>${reset ? 'Reset your password' : 'Check your email'}</h1>
  <p class="muted">${reset ? `If an account exists for <b>${esc(email)}</b>, we just sent it a 6-digit code.` : `We sent a 6-digit code to <b>${esc(email)}</b>.`} It expires in 15 minutes. Check your spam folder if you don't see it.</p>
  <form method="post" action="${reset ? '/reset' : '/signup/verify'}">${csrfField(ctx)}<input type="hidden" name="email" value="${esc(email)}">
    <label class="f" for="code">6-digit code</label>
    <input id="code" name="code" class="codein" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" maxlength="7" required autofocus>
    ${reset ? '<label class="f" for="password">New password</label><input id="password" name="password" type="password" autocomplete="new-password" required minlength="8" maxlength="200"><p class="tiny muted" style="margin:6px 0 0">At least 8 characters.</p>' : ''}
    <button class="red" type="submit" style="width:100%;margin-top:18px">${reset ? 'Change my password' : 'Confirm and create my account'}</button>
  </form>
  <div class="auth-alt">${reset
    ? '<a class="btn ghost" href="/forgot" style="width:100%">Send a new code</a>'
    : `<form method="post" action="/signup/resend">${csrfField(ctx)}<input type="hidden" name="email" value="${esc(email)}"><button class="ghost" type="submit" style="width:100%">Send a new code</button></form>`}
    <a class="tiny" href="${reset ? '/login' : '/signup'}">${reset ? '← Back to log in' : '← Use a different email'}</a></div>`);
}

function forgotForm(ctx) {
  return authShell(ctx, 'Forgot password', '/login', `
  <h1>Forgot your password?</h1>
  <p class="muted">Enter your email and we will send you a code to choose a new password.</p>
  <form method="post" action="/forgot">${csrfField(ctx)}
    <label class="f" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200">
    <button class="red" type="submit" style="width:100%;margin-top:18px">Send me a code</button>
  </form>
  <div class="auth-alt"><a class="tiny" href="/login">← Back to log in</a></div>`);
}

const pct = (s, t) => (t ? Math.round((s / t) * 100) : 0);
const testLocked = (ctx, t) => t.premium && !(ctx.user && (ctx.user.premium || ctx.user.role === 'admin'));

function testsList(ctx, tests, best) {
  return layout(ctx, { title: 'TEF Canada mock tests online', path: '/tests', description: 'Full TEF Canada mock tests in the real exam structure: 40 reading and 40 listening questions per test, plus writing and speaking tasks with sample answers.', body: `
<section class="band"><div class="wrap">
  <h1>Mock tests</h1>
  <p class="muted">Each mock test follows the TEF Canada format: 40 reading questions (60 min), 40 listening questions (40 min), writing Sections A and B, and speaking Sections A and B. Mock Test 1 is free; Premium unlocks the other ${tests.length - 1}.</p>
  <div class="grid g3" style="margin-top:18px">${tests.map((t) => {
    const locked = testLocked(ctx, t); const b = best[t.n] || {};
    return `<a class="card testcard${locked ? ' locked' : ''}" href="${locked ? '/pricing' : `/tests/${t.n}`}">
      <div class="row-actions" style="justify-content:space-between"><h3 style="margin:0">Mock test ${t.n}</h3>${t.premium ? `<span class="pill pro">${locked ? '🔒 Premium' : 'Premium'}</span>` : '<span class="pill">Free</span>'}</div>
      <p class="muted tiny" style="margin:8px 0 10px">40 reading · 40 listening · writing A+B · speaking A+B</p>
      <div class="grid g2" style="gap:8px"><div><span class="tiny muted">Reading best</span><b class="mini">${b.reading != null ? b.reading + '%' : '–'}</b></div><div><span class="tiny muted">Listening best</span><b class="mini">${b.listening != null ? b.listening + '%' : '–'}</b></div></div>
    </a>`; }).join('')}</div>
</div></section>` });
}

function testHub(ctx, t, best, subs) {
  const part = (href, h, fr, d, extra = '') => `<a class="card" href="${href}" style="text-decoration:none;color:inherit"><span class="tiny muted">${fr}</span><h3>${h}</h3><p class="muted" style="margin:0">${d}</p>${extra}</a>`;
  const b = best || {};
  return layout(ctx, { title: `Mock test ${t.n}`, path: '/tests', body: `
<section class="band"><div class="wrap">
  <p class="tiny"><a href="/tests">← All mock tests</a></p>
  <h1>Mock test ${t.n}</h1>
  <p class="muted">Do the parts in exam order, or practise one skill at a time. Each part has its own timer.</p>
  <div class="grid g2" style="margin-top:18px">
    ${part(`/tests/${t.n}/reading`, 'Reading', 'Compréhension écrite', '40 questions · 60 minutes', b.reading != null ? `<p class="tiny" style="margin:8px 0 0">Best score: <b>${b.reading}%</b></p>` : '')}
    ${part(`/tests/${t.n}/listening`, 'Listening', 'Compréhension orale', '40 questions · 40 minutes', b.listening != null ? `<p class="tiny" style="margin:8px 0 0">Best score: <b>${b.listening}%</b></p>` : '')}
    ${part(`/tests/${t.n}/writing`, 'Writing', 'Expression écrite', 'Section A (80+ words) and Section B (200+ words) · 60 minutes', subs ? `<p class="tiny" style="margin:8px 0 0">${subs} submitted</p>` : '')}
    ${part(`/tests/${t.n}/speaking`, 'Speaking', 'Expression orale', 'Section A (5 min) and Section B (10 min)')}
  </div>
</div></section>` });
}

// Heading shown when a new exam part starts (e.g. "Partie B · Phrases et textes lacunaires").
const PICS = require('../content/pictures');
const SAMPLES = require('../content/samples');
function sample(n, key, label) {
  const pairs = (SAMPLES[n] || {})[key];
  if (!pairs) return '';
  const words = key[0] === 'W' ? ` · ${pairs.map((p) => p[0]).join(' ').split(/\s+/).length} mots` : '';
  return `<div class="prose sample"><details class="story"><summary><b>${label}</b>${words}<span class="en"> · French with English under each line</span></summary>${pairs.map(([fr, en]) => `<div class="bi"><p class="fr">${esc(fr)}</p><p class="en">${esc(en)}</p></div>`).join('')}</details></div>`;
}
const isPics = (opts) => opts.every((o) => /^Image : /.test(o));
function scene(o, small) {
  const d = o.replace(/^Image : /, '');
  return `<span class="scene${small ? ' sm' : ''}" role="img" aria-label="${esc(d)}">${esc(PICS[d] || '🖼️')}</span>`;
}
function listenHelp() {
  return `<div class="card pl-help"><b>How the audio works</b>
  <p class="tiny" style="margin:6px 0 0">Press ▶ to hear each recording read in French by your device. ⏮ and ⏭ jump one sentence back or forward at any point, ↺ starts again, and you can slow it down. The transcript stays hidden until you open it. In the real exam you hear each recording once, so for exam practice listen once without the transcript, answer, then check.</p>
  <label class="tiny" style="display:block;margin-top:10px">Voice <select id="pl-voice" aria-label="French voice"><option value="">Best French voice on this device</option></select></label></div>`;
}
function player(script, n, open) {
  return `<div class="player" data-script="${esc(script)}">
  <div class="pl-row"><button type="button" data-pl="prev" class="ghost" aria-label="Back one sentence" title="Back one sentence">⏮</button><button type="button" data-pl="play" class="red">▶ ${n ? `Recording ${n}` : 'Play'}</button><button type="button" data-pl="next" class="ghost" aria-label="Forward one sentence" title="Forward one sentence">⏭</button><button type="button" data-pl="restart" class="ghost" aria-label="Start again" title="Start again">↺</button>
  <select data-pl="rate" aria-label="Speed"><option value="0.8">Slow</option><option value="0.95" selected>Normal</option><option value="1.1">Fast</option></select><span class="pl-pos tiny muted"></span></div>
  <button type="button" data-pl="tr" class="linkish tiny">${open ? 'Hide transcript' : 'Show transcript'}</button>
  <div class="pl-tr"${open ? '' : ' hidden'}></div></div>`;
}

function partHead(t, section, x, prev) {
  if (!x.part || (prev && prev.part === x.part)) return '';
  const p = (t.parts && t.parts[section] && t.parts[section][x.part]) || {};
  return `<div class="parthead"><b>Partie ${esc(x.part)} · ${esc(p.title || '')}</b>${p.help ? `<span>${esc(p.help)}</span>` : ''}</div>`;
}

function quiz(ctx, t, section, questions) {
  const listening = section === 'listening';
  const minutes = listening ? 40 : 60;
  let audio = 0;
  return layout(ctx, { title: `Mock test ${t.n} · ${listening ? 'Listening' : 'Reading'}`, path: '/tests', body: `
<section class="band"><div class="narrow">
  <p class="tiny"><a href="/tests/${t.n}">← Mock test ${t.n}</a></p>
  <h1>${listening ? 'Compréhension orale' : 'Compréhension écrite'}</h1>
  <div class="bar sticky-bar"><span class="muted">${questions.length} questions · ${minutes} minutes</span><span class="timer" id="t1" data-timer="${minutes * 60}"></span><button type="button" data-timer-for="t1">Start timer</button></div>
  ${listening ? listenHelp() : ''}
  <form method="post" action="/tests/${t.n}/${section}">${csrfField(ctx)}
  ${questions.map((x, i) => `${partHead(t, section, x, questions[i - 1])}${x.passage ? (listening ? player(x.passage, ++audio) : `<div class="doc">${esc(x.passage)}</div>`) : ''}
    <fieldset class="q" style="margin-inline:0"><legend style="font-weight:600;padding:0">${i + 1}. ${esc(x.prompt)}</legend>
    ${isPics(x.options) ? `<div class="pics">${x.options.map((o, j) => `<label class="pic"><input type="radio" name="q${x.id}" value="${j}">${scene(o)}<span class="pic-n">Image ${'ABCD'[j]}</span></label>`).join('')}</div>`
      : x.options.map((o, j) => `<label><input type="radio" name="q${x.id}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
  <button class="red" type="submit">Submit and see my score</button></form>
</div></section>` });
}

function quizResult(ctx, t, section, graded, score) {
  const p = pct(score, graded.length);
  const msg = p >= 80 ? 'Excellent: this is the range of strong NCLC 7+ candidates.' : p >= 65 ? 'Good base. Review the explanations below and redo this part in a few days.' : 'Keep going: read every explanation, then try the next mock test.';
  return layout(ctx, { title: 'Results', path: '/tests', body: `
<section class="band"><div class="narrow">
  <p class="tiny"><a href="/tests/${t.n}">← Mock test ${t.n}</a></p>
  <h1>Your results</h1>
  <div class="score"><b>${score} / ${graded.length} · ${p}%</b>${msg}</div>
  ${graded.map((g, i) => `${partHead(t, section, g.q, graded[i - 1] && graded[i - 1].q)}${g.q.passage ? (section === 'listening' ? player(g.q.passage, null, true) : `<div class="doc">${esc(g.q.passage)}</div>`) : ''}
   <div class="q"><p>${i + 1}. ${esc(g.q.prompt)}</p>
   ${g.q.options.map((o, j) => `<label class="${j === g.q.answer ? 'right' : j === g.pick ? 'wrong' : ''}">${j === g.q.answer ? '✓' : j === g.pick ? '✗' : '·'} ${isPics(g.q.options) ? `${scene(o, true)} Image ${'ABCD'[j]} : ` : ''}${esc(o.replace(/^Image : /, ''))}</label>`).join('')}
   <div class="why">${esc(g.q.explanation)}</div></div>`).join('')}
  <div class="row-actions"><a class="btn red" href="/tests/${t.n}">Back to mock test ${t.n}</a><a class="btn ghost" href="/dashboard">My dashboard</a></div>
</div></section>` });
}

function writing(ctx, t, mine) {
  return layout(ctx, { title: `Mock test ${t.n} · Writing`, path: '/tests', body: `
<section class="band"><div class="narrow">
  <p class="tiny"><a href="/tests/${t.n}">← Mock test ${t.n}</a></p>
  <h1>Expression écrite</h1><p class="muted">60 minutes for both sections. ${ctx.user.premium ? 'Your teacher marks each submission and adds comments on your dashboard.' : 'Premium members get teacher feedback on every submission.'}</p>
  <div class="bar"><span class="muted">Total time</span><span class="timer" id="wt" data-timer="3600"></span><button type="button" data-timer-for="wt">Start 60-minute timer</button></div>
  ${t.writing.map((w, i) => `
   <form class="card" method="post" action="/tests/${t.n}/writing" style="margin:18px 0">${csrfField(ctx)}<input type="hidden" name="section" value="${w.section}">
    <h3>${esc(w.title)}</h3><p>${esc(w.prompt)}</p><p class="tiny muted">Suggested ${w.minutes} minutes · at least ${w.min} words</p>
    <textarea name="body" required maxlength="8000" data-min="${w.min}" data-count="wc${i}" data-check="${w.section}" data-max="${w.section === 'B' ? 300 : 120}" aria-label="${esc(w.title)}" placeholder="Écrivez ici…"></textarea>
    <div class="wcheck" id="wcheck${i}" aria-live="polite"></div>
    <div class="bar"><span class="count" id="wc${i}"></span><button class="red" type="submit">Submit Section ${w.section}</button></div>
    <ul class="checklist">${w.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>${sample(t.n, 'W' + w.section, 'Sample answer (open after you write yours)')}</form>`).join('')}
  ${mine.length ? `<h2 style="margin-top:28px">My submissions for this test</h2>${submissionList(mine)}` : ''}
</div></section>` });
}

function submissionList(list) {
  return list.map((s) => `<details class="card" style="margin:10px 0"><summary>${esc(s.taskTitle)} · ${s.words} words · ${date(s.created_at)} ${s.feedback ? '<span class="pill pro">Feedback ready</span>' : '<span class="pill">Waiting for review</span>'}</summary>
   <p style="white-space:pre-wrap">${esc(s.body)}</p>${s.feedback ? `<div class="card" style="background:var(--soft)"><b>Teacher feedback</b><p style="white-space:pre-wrap;margin:6px 0 0">${esc(s.feedback)}</p></div>` : ''}</details>`).join('');
}

function speaking(ctx, t) {
  return layout(ctx, { title: `Mock test ${t.n} · Speaking`, path: '/tests', body: `
<section class="band"><div class="narrow">
  <p class="tiny"><a href="/tests/${t.n}">← Mock test ${t.n}</a></p>
  <h1>Expression orale</h1><p class="muted">In the exam an examiner plays the other person. Record yourself right here, listen back, and compare with the sample script. Record as many takes as you like.</p>
  ${t.speaking.map((s, i) => `<div class="card" style="margin:18px 0"><h3>${esc(s.title)}</h3><p>${esc(s.prompt)}</p>
   <div class="bar"><span class="timer" id="st${i}" data-timer="${s.seconds}"></span><button type="button" data-timer-for="st${i}">Start</button></div>
   <div class="rec" data-max="${s.seconds}"><div class="rec-bar"><button type="button" class="red" data-rec-start>● Record my answer</button><button type="button" data-rec-stop disabled>■ Stop</button><span class="rec-time" aria-live="off">0:00</span></div>
    <p class="rec-msg tiny muted" aria-live="polite">Press record, answer out loud as if the examiner were there, then listen back. Recordings stay on this device and are never uploaded.</p><ol class="rec-takes"></ol></div>
   <ul class="checklist">${s.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>${sample(t.n, 'S' + s.section, s.section === 'A' ? 'Sample script: opening, 12+ questions, closing' : 'Sample script: presenting the topic, then answering 6 objections')}</div>`).join('')}
</div></section>` });
}

function nclc(ctx) {
  const names = ['Compréhension écrite (reading)', 'Expression écrite (writing)', 'Compréhension orale (listening)', 'Expression orale (speaking)'];
  return layout(ctx, { title: 'TEF to NCLC score calculator', path: '/nclc', description: 'Convert your TEF Canada scores to NCLC (CLB) levels for reading, listening, writing and speaking. Free calculator.', body: `
<section class="band"><div class="narrow">
  <h1>TEF Canada → NCLC calculator</h1><p class="muted">Enter your TEF Canada scores out of 699 to see your NCLC level in each skill. Uses IRCC's table for tests taken after December 10, 2023.</p>
  <div class="grid g2">${names.map((n, k) => `<div><label class="f" for="nclc-${k}">${n}</label><input id="nclc-${k}" type="number" min="0" max="699" inputmode="numeric" placeholder="e.g. 470"></div>`).join('')}</div>
  <div class="grid g4 out" id="nclc-out" style="margin-top:20px" aria-live="polite"></div>
  <script type="application/json" id="nclc-table">${JSON.stringify(NCLC)}</script>
  <p class="tiny muted">Source: IRCC language test equivalency charts. Always confirm on canada.ca.</p>
</div></section>` });
}

function contact(ctx, topic) {
  const preset = topic === 'premium' ? "Hi, I'd like to get Premium." : topic === 'password' ? 'Hi, I forgot my password. My account email is: ' : '';
  return layout(ctx, { title: 'Contact', path: '/contact', body: `
<section class="band"><div class="narrow" style="max-width:560px">
  <div class="card"><h1 style="font-size:34px">Contact us</h1><p class="muted">Questions, Premium, or help with your account. We usually reply within 24 hours.</p>
  <form method="post" action="/contact">${csrfField(ctx)}
    <label class="f" for="cn">Name</label><input id="cn" name="name" required maxlength="80" value="${esc(ctx.user ? ctx.user.name : '')}">
    <label class="f" for="ce">Email</label><input id="ce" name="email" type="email" required maxlength="200" value="${esc(ctx.user ? ctx.user.email : '')}">
    <label class="f" for="cb">Message</label><textarea id="cb" name="body" required maxlength="4000" style="min-height:140px">${esc(preset)}</textarea>
    <button class="red" type="submit" style="margin-top:14px">Send message</button></form></div>
</div></section>` });
}

function privacy(ctx) {
  return layout(ctx, { title: 'Privacy', path: '/privacy', body: `
<section class="band"><div class="narrow"><h1>Privacy</h1>
<p>We store your name, email, a securely hashed password, your practice scores, your writing submissions and any messages you send us. We use them only to run your account and give you feedback. We do not sell or share your data.</p>
<p>A single cookie keeps you logged in. To delete your account and data, send us a message from the <a href="/contact">contact page</a>.</p></div></section>` });
}

const est = (section, p) => nclcLevel(section === 'reading' ? 0 : 2, Math.round(p * 6.99));
function trendChart(attempts) {
  const W = 640, H = 220, L = 34, R = 12, T = 14, B = 26;
  const cols = { reading: '#8a6516', listening: '#d4af37' };
  const y = (p) => T + (H - T - B) * (1 - p / 100);
  const lines = ['reading', 'listening'].map((sec) => {
    const pts = attempts.filter((a) => a.section === sec).slice(0, 12).reverse();
    if (!pts.length) return '';
    const x = (i) => (pts.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (pts.length - 1));
    const d = pts.map((a, i) => `${x(i).toFixed(1)},${y(pct(a.score, a.total)).toFixed(1)}`).join(' ');
    return `<polyline points="${d}" fill="none" stroke="${cols[sec]}" stroke-width="3" stroke-linejoin="round"/>` +
      pts.map((a, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(pct(a.score, a.total)).toFixed(1)}" r="4.5" fill="${cols[sec]}"><title>${sec === 'reading' ? 'Reading' : 'Listening'} · Mock ${a.test_no} · ${pct(a.score, a.total)}% · ${date(a.created_at)}</title></circle>`).join('');
  }).join('');
  const grid = [0, 25, 50, 75, 100].map((p) => `<line x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L - 6}" y="${y(p) + 4}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity=".6">${p}%</text>`).join('');
  const goal = `<line x1="${L}" x2="${W - R}" y1="${y(62)}" y2="${y(62)}" stroke="#c9a227" stroke-dasharray="6 5"/><text x="${W - R}" y="${y(62) - 6}" text-anchor="end" font-size="11" fill="#a57d1c">about NCLC 7</text>`;
  return `<svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score history for reading and listening">${grid}${goal}${lines}<text x="${L}" y="${H - 6}" font-size="11" fill="currentColor" fill-opacity=".6">Oldest</text><text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="11" fill="currentColor" fill-opacity=".6">Latest</text></svg>`;
}
function weakSpots(attempts, partTitles) {
  const agg = {};
  attempts.forEach((a) => { let parts = {}; try { parts = a.parts ? JSON.parse(a.parts) : {}; } catch (e) {} Object.entries(parts).forEach(([k, [c, t]]) => { const key = a.section + '|' + k; (agg[key] ||= [0, 0]); agg[key][0] += c; agg[key][1] += t; }); });
  const rows = Object.entries(agg).filter(([, [, t]]) => t >= 3).map(([key, [c, t]]) => { const [sec, part] = key.split('|'); return { sec, part, p: pct(c, t), c, t, title: ((partTitles[sec] || {})[part] || {}).title || '' }; }).sort((a, b) => a.p - b.p);
  if (!rows.length) return '<p class="muted">Finish a reading or listening test and your weakest exam parts show up here.</p>';
  return `<div class="parts">${rows.map((r) => `<div class="prow${r === rows[0] ? ' worst' : ''}"><div><b>${r.sec === 'reading' ? 'Reading' : 'Listening'} · Partie ${esc(r.part)}</b> <span class="muted tiny">${esc(r.title)}</span></div><div class="meter"><span style="width:${r.p}%"></span></div><span class="tiny">${r.p}% · ${r.c}/${r.t} right</span></div>`).join('')}</div><p class="tiny muted">Start with the top one. Redo that part in a new mock test and read every explanation.</p>`;
}
function dashboard(ctx, attempts, subs, partTitles = {}, extra = {}) {
  const skill = (sec, name, fr) => {
    const mine = attempts.filter((a) => a.section === sec);
    if (!mine.length) return `<div class="card kpi"><span class="muted tiny">${fr}</span><h3>${name}</h3><p class="muted">No attempts yet.</p><a class="btn ghost small" href="/tests/1/${sec}">Start</a></div>`;
    const last = pct(mine[0].score, mine[0].total), best = Math.max(...mine.map((a) => pct(a.score, a.total)));
    const prev = mine[1] ? pct(mine[1].score, mine[1].total) : null, lv = est(sec, last);
    return `<div class="card kpi"><span class="muted tiny">${fr}</span><h3>${name}</h3><b class="big">NCLC ${lv >= 4 ? lv : '< 4'}</b><span class="tiny muted">estimate from your latest test</span>
      <p style="margin:10px 0 0">Latest <b>${last}%</b>${prev !== null ? ` <span class="tiny ${last >= prev ? 'up' : 'down'}">${last >= prev ? '▲' : '▼'} ${Math.abs(last - prev)} pts</span>` : ''} · Best <b>${best}%</b> · ${mine.length} test${mine.length > 1 ? 's' : ''}</p></div>`;
  };
  return layout(ctx, { title: 'Dashboard', path: '/dashboard', body: `
<section class="band"><div class="wrap">
  <h1>Bonjour, ${esc(ctx.user.name.split(' ')[0])}</h1>
  <p>${ctx.user.premium ? '<span class="pill pro">Premium</span>' : '<span class="pill">Free plan</span> · <a href="/pricing">Upgrade to Premium</a>'} · <a href="/tests">Mock tests</a></p>
  ${extra.streak ? `<div class="card daily-card"><div><span class="muted tiny">Daily practice</span><h2 style="font-size:26px;margin:2px 0">${extra.streak.n ? `${extra.streak.n}-day streak` : 'Start a streak today'}</h2><p class="muted" style="margin:0">${extra.streak.doneToday ? "Today's 3 questions are done. Come back tomorrow." : '3 quick questions, about 3 minutes.'}</p></div>
   <div class="row-actions">${extra.streak.doneToday ? '<a class="btn ghost" href="/daily">See today\'s answers</a>' : '<a class="btn red" href="/daily">Do today\'s 3 questions</a>'}
   ${extra.mailOn ? `<form method="post" action="/dashboard/remind" style="margin:0">${csrfField(ctx)}<input type="hidden" name="remind" value="${extra.remind ? '0' : '1'}"><button type="submit" class="ghost small">${extra.remind ? 'Turn off reminder emails' : 'Email me a daily reminder'}</button></form>` : ''}</div></div>` : ''}
  <div class="grid g4" style="margin-top:16px">${skill('reading', 'Reading', 'Compréhension écrite')}${skill('listening', 'Listening', 'Compréhension orale')}
   <div class="card kpi"><span class="muted tiny">Expression écrite</span><h3>Writing</h3><b class="big">${subs.length}</b><span class="tiny muted">text${subs.length === 1 ? '' : 's'} submitted · ${subs.filter((s) => s.feedback).length} with feedback</span></div>
   <div class="card kpi"><span class="muted tiny">Expression orale</span><h3>Speaking</h3><p class="muted" style="margin:8px 0">Record yourself on any speaking page and listen back.</p><a class="btn ghost small" href="/tests/1/speaking">Practise speaking</a></div></div>
  <div class="grid g2" style="align-items:start;margin-top:16px">
   <div class="card"><h2 style="font-size:24px">Score history</h2>${attempts.length ? `<p class="tiny"><span class="key" style="background:#8a6516"></span> Reading <span class="key" style="background:#d4af37;margin-left:10px"></span> Listening</p>${trendChart(attempts)}` : '<p class="muted">Your scores appear here after your first test.</p>'}</div>
   <div class="card"><h2 style="font-size:24px">Weakest parts</h2>${weakSpots(attempts, partTitles)}</div>
  </div>
  <p class="tiny muted">NCLC estimates are rough: they scale your percentage to the TEF 699-point scale. The real TEF weights questions by difficulty.</p>
  ${extra.refLink ? `<div class="card refer"><div><span class="muted tiny">Refer a friend</span><h2 style="font-size:24px;margin:2px 0">Give a friend free practice, get a free week of Premium</h2><p class="muted" style="margin:0 0 10px">When a friend signs up with your link, you get 7 days of Premium added. ${extra.refs ? `<b>${extra.refs}</b> friend${extra.refs === 1 ? '' : 's'} joined so far.` : ''}</p>
   <div class="copyrow"><input id="reflink" readonly value="${esc(extra.refLink)}" aria-label="Your referral link"><button type="button" class="red" data-copy="reflink">Copy link</button></div></div></div>` : ''}
  <div class="grid g2" style="align-items:start;margin-top:16px">
   <div class="card"><h2 style="font-size:24px">Recent scores</h2>${attempts.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Test</th><th>Part</th><th class="num">Score</th></tr></thead><tbody>${attempts.slice(0, 30).map((a) => `<tr><td>${date(a.created_at)}</td><td><a href="/tests/${a.test_no}">Mock ${a.test_no}</a></td><td>${a.section === 'reading' ? 'Reading' : 'Listening'}</td><td class="num">${a.score} / ${a.total} · ${pct(a.score, a.total)}%</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No scores yet. <a href="/tests/1">Start Mock Test 1</a>.</p>'}</div>
   <div class="card"><h2 style="font-size:24px">My writing</h2>${subs.length ? submissionList(subs) : '<p class="muted">No submissions yet. <a href="/tests/1/writing">Write your first text</a>.</p>'}</div>
  </div>
</div></section>` });
}

function daily(ctx, questions, st, done) {
  let audio = 0;
  return layout(ctx, { title: 'Daily practice', path: '/dashboard', body: `
<section class="band"><div class="narrow">
  <p class="tiny"><a href="/dashboard">← Dashboard</a></p>
  <h1>Today's 3 questions</h1>
  <p class="muted">${st.n ? `You're on a <b>${st.n}-day streak</b>. ` : ''}${done ? `You already did today's set: ${done.score} / ${done.total}. You can try again for practice, but only your first try counts.` : 'Two reading questions and one listening question, picked fresh every day.'}</p>
  <form method="post" action="/daily">${csrfField(ctx)}
  ${questions.map((x, i) => `${x.section === 'listening' ? player(x.passage, ++audio) : `<div class="doc">${esc(x.passage)}</div>`}
    <fieldset class="q" style="margin-inline:0"><legend style="font-weight:600;padding:0">${i + 1}. ${esc(x.prompt)}</legend>
    ${isPics(x.options) ? `<div class="pics">${x.options.map((o, j) => `<label class="pic"><input type="radio" name="q${x.id}" value="${j}">${scene(o)}<span class="pic-n">Image ${'ABCD'[j]}</span></label>`).join('')}</div>`
      : x.options.map((o, j) => `<label><input type="radio" name="q${x.id}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
  <button class="red" type="submit">Check my answers</button></form>
</div></section>` });
}

function dailyResult(ctx, graded, score, st) {
  return layout(ctx, { title: 'Daily practice result', path: '/dashboard', body: `
<section class="band"><div class="narrow">
  <h1>${score} / ${graded.length} today</h1>
  <div class="score"><span>Streak</span><b>${st.n} day${st.n === 1 ? '' : 's'}</b>${st.n >= 7 ? 'A full week. This habit is what moves your score.' : 'Come back tomorrow to keep it going.'}</div>
  ${graded.map((g, i) => `<div class="q"><p>${i + 1}. ${esc(g.q.prompt)}</p>
   ${g.q.options.map((o, j) => `<label class="${j === g.q.answer ? 'right' : j === g.pick ? 'wrong' : ''}">${j === g.q.answer ? '✓' : j === g.pick ? '✗' : '·'} ${esc(o.replace(/^Image : /, ''))}</label>`).join('')}
   <div class="why">${esc(g.q.explanation)}</div></div>`).join('')}
  <div class="row-actions"><a class="btn red" href="/dashboard">Back to my dashboard</a><a class="btn ghost" href="/tests">Take a full mock test</a></div>
</div></section>` });
}

function diagnostic(ctx, questions) {
  let audio = 0, prevSec = '';
  return layout(ctx, { title: 'Free TEF Canada level check', path: '/diagnostic', description: 'A free 10-minute TEF Canada level check: 6 reading and 4 listening questions in the real exam format, with an instant NCLC estimate. No account needed.', body: `
<section class="band"><div class="narrow">
  <h1>Free 10-minute level check</h1>
  <p class="muted">10 questions from real TEF Canada formats: 6 reading, 4 listening. No account needed. You get an instant NCLC estimate for each skill.</p>
  <div class="bar sticky-bar"><span class="muted">10 questions · about 10 minutes</span><span class="timer" id="dt" data-timer="600"></span><button type="button" data-timer-for="dt">Start timer</button></div>
  <form method="post" action="/diagnostic">${csrfField(ctx)}
  ${questions.map((x, i) => { const head = x.section !== prevSec ? `<div class="parthead"><b>${x.section === 'reading' ? 'Compréhension écrite · Reading' : 'Compréhension orale · Listening'}</b><span>${x.section === 'reading' ? 'Read the document, then choose the best answer.' : 'Press play, listen, then choose. You can replay in practice mode.'}</span></div>` : ''; prevSec = x.section;
    return `${head}${x.section === 'listening' ? player(x.passage, ++audio) : `<div class="doc">${esc(x.passage)}</div>`}
    <fieldset class="q" style="margin-inline:0"><legend style="font-weight:600;padding:0">${i + 1}. ${esc(x.prompt)}</legend>
    ${isPics(x.options) ? `<div class="pics">${x.options.map((o, j) => `<label class="pic"><input type="radio" name="q${x.id}" value="${j}">${scene(o)}<span class="pic-n">Image ${'ABCD'[j]}</span></label>`).join('')}</div>`
      : x.options.map((o, j) => `<label><input type="radio" name="q${x.id}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`; }).join('')}
  <button class="red" type="submit">See my level</button></form>
</div></section>` });
}

function diagnosticResult(ctx, graded) {
  const part = (sec) => { const g = graded.filter((x) => x.q.section === sec); const c = g.filter((x) => x.ok).length; return { c, t: g.length, p: pct(c, g.length) }; };
  const r = part('reading'), l = part('listening');
  const lv = (sec, p) => { const n = est(sec, p); return n >= 4 ? `NCLC ${n}` : 'Below NCLC 4'; };
  const overall = pct(r.c + l.c, r.t + l.t);
  const msg = overall >= 80 ? "You're in a strong range already. Full mock tests will show whether you're solidly NCLC 7+ in every part." : overall >= 55 ? "You're close. A few weeks of timed practice on your weakest parts usually moves this up." : 'Good starting point. Work through Mock Test 1 and read every explanation: the formats become much easier with practice.';
  return layout(ctx, { title: 'Your level check result', path: '/diagnostic', body: `
<section class="band"><div class="narrow">
  <h1>Your level check</h1>
  <div class="grid g2">
   <div class="score"><span>Reading</span><b>${lv('reading', r.p)}</b>${r.c} / ${r.t} correct · ${r.p}%</div>
   <div class="score"><span>Listening</span><b>${lv('listening', l.p)}</b>${l.c} / ${l.t} correct · ${l.p}%</div>
  </div>
  <p>${msg}</p>
  <p class="tiny muted">A rough estimate from only 10 questions. A full 40-question mock test gives a much more reliable picture.</p>
  <div class="row-actions">${ctx.user ? '<a class="btn red" href="/tests/1">Take the full Mock Test 1</a>' : '<a class="btn red" href="/signup">Create my free account</a><a class="btn ghost" href="/login">Log in</a>'}</div>
  <h2 style="margin-top:32px">Answers and explanations</h2>
  ${graded.map((g, i) => `<div class="q"><p>${i + 1}. ${esc(g.q.prompt)}</p>
   ${g.q.options.map((o, j) => `<label class="${j === g.q.answer ? 'right' : j === g.pick ? 'wrong' : ''}">${j === g.q.answer ? '✓' : j === g.pick ? '✗' : '·'} ${esc(o.replace(/^Image : /, ''))}</label>`).join('')}
   <div class="why">${esc(g.q.explanation)}</div></div>`).join('')}
  <div class="row-actions">${ctx.user ? '<a class="btn red" href="/tests/1">Take the full Mock Test 1</a>' : '<a class="btn red" href="/signup">Create my free account: Mock Test 1 is free</a>'}</div>
</div></section>` });
}

/* ---------- admin ---------- */
function adminNav(path) {
  const l = (h, t) => `<a class="btn ${path === h ? 'red' : 'ghost'} small" href="${h}">${t}</a>`;
  return `<div class="row-actions" style="margin:6px 0 20px">${l('/admin', 'Overview')}${l('/admin/users', 'Users')}${l('/admin/questions', 'Questions')}${l('/admin/submissions', 'Writing')}${l('/admin/messages', 'Messages')}</div>`;
}

function adminHome(ctx, s) {
  const tile = (l, v) => `<div class="card stat"><span class="muted tiny">${l}</span><b>${v}</b></div>`;
  const kinds = [['visit', 'Visitors'], ['signup', 'Sign-ups'], ['diagnostic', 'Level checks'], ['test', 'Tests taken'], ['daily', 'Daily practice'], ['referral', 'Referrals']];
  const days = [];
  for (let i = 0; i < 14; i++) days.push(new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Toronto' }));
  const val = (d, k) => { const r = (s.events || []).find((e) => e.day === d && e.kind === k); return r ? Number(r.n) : 0; };
  const sum = (k, n) => days.slice(0, n).reduce((t, d) => t + val(d, k), 0);
  const max = Math.max(1, ...days.map((d) => val(d, 'visit')));
  return layout(ctx, { title: 'Admin', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Admin</h1>${adminNav('/admin')}
  <div class="grid g4">${tile('Students', s.users)}${tile('Premium', s.premium)}${tile('Practice sets', s.attempts)}${tile('Questions', s.questions)}</div>
  <div class="grid g2" style="margin-top:16px">${tile('Writing waiting for feedback', `<a href="/admin/submissions">${s.pendingSubs}</a>`)}${tile('Unread messages', `<a href="/admin/messages">${s.openMsgs}</a>`)}</div>
  <h2 style="margin-top:30px">Traffic</h2>
  <div class="grid g3">${tile('Visitors, last 7 days', sum('visit', 7))}${tile('Sign-ups, last 7 days', sum('signup', 7))}${tile('Level checks, last 7 days', sum('diagnostic', 7))}</div>
  <div class="card" style="margin-top:16px"><h3>Last 14 days</h3><div class="scroll"><table><thead><tr><th>Day</th>${kinds.map(([, l]) => `<th class="num">${l}</th>`).join('')}<th>Visitors</th></tr></thead><tbody>
  ${days.map((d) => `<tr><td>${d}</td>${kinds.map(([k]) => `<td class="num">${val(d, k) || '·'}</td>`).join('')}<td style="width:30%"><div class="meter" style="margin:6px 0 0"><span style="width:${(100 * val(d, 'visit')) / max}%"></span></div></td></tr>`).join('')}</tbody></table></div>
  <p class="tiny muted">A visitor is counted once per browser per day. Your own admin visits and bots are not counted. ${s.referrals} student${s.referrals === 1 ? '' : 's'} joined through a referral link.</p></div>
  </div></section>` });
}

function adminUsers(ctx, users) {
  const plan = (u) => {
    if (!Number(u.premium)) return 'Free';
    if (!u.premium_until) return '<span class="pill pro">Premium</span>';
    const left = Math.ceil((new Date(u.premium_until) - Date.now()) / 864e5);
    return left > 0 ? `<span class="pill pro">Premium</span><br><span class="tiny muted">until ${u.premium_until.slice(0, 10)} (${left} d)</span>` : '<span class="pill">Expired</span>';
  };
  const activity = (u) => {
    const w = u.week; const flag = w.places >= 3 || w.devices >= 3;
    return `${u.last_login ? date(u.last_login) : '<span class="muted">never</span>'}<br><a class="tiny" href="/admin/users/${u.id}/logins">${w.logins} logins · ${w.places} places · ${w.devices} devices (7 d)</a>${flag ? '<br><span class="pill warn">Possible sharing</span>' : ''}`;
  };
  return layout(ctx, { title: 'Users', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Users</h1>${adminNav('/admin/users')}
  ${require('./mail').enabled() ? '' : '<div class="flash err" style="margin-bottom:12px">Email codes are off: new accounts are created without email verification, and "Forgot password" sends people to the contact page. Add BREVO_API_KEY and MAIL_FROM in Render to turn them on.</div>'}
  <p class="muted tiny">Each student account works on one device at a time: logging in somewhere else logs the other device out. "Possible sharing" shows when an account was used from 3 or more places or devices in the last 7 days.</p>
  <div class="scroll card"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Plan</th><th>Last login and activity</th><th>Status</th><th>Actions</th></tr></thead><tbody>
  ${users.map((u) => `<tr><td>${esc(u.name)} ${u.role === 'admin' ? '<span class="pill admin">Admin</span>' : ''}</td><td>${esc(u.email)}</td><td>${date(u.created_at)}</td>
   <td>${plan(u)}</td><td>${activity(u)}</td><td>${Number(u.active) ? 'Active' : 'Disabled'}</td>
   <td>${u.role === 'admin' ? '' : `<div class="row-actions">
    <form method="post" action="/admin/users/${u.id}/premium" class="give">${csrfField(ctx)}<select name="months" aria-label="Premium length"><option value="1">1 month</option><option value="3" selected>3 months</option><option value="6">6 months</option><option value="12">12 months</option><option value="0">No end date</option></select><button class="small red" type="submit">${Number(u.premium) ? 'Change Premium' : 'Give Premium'}</button></form>
    ${Number(u.premium) ? `<form method="post" action="/admin/users/${u.id}/premium">${csrfField(ctx)}<input type="hidden" name="action" value="remove"><button class="small ghost" type="submit">Remove Premium</button></form>` : ''}
    <form method="post" action="/admin/users/${u.id}/logout">${csrfField(ctx)}<button class="small ghost" type="submit">Log out everywhere</button></form>
    <form method="post" action="/admin/users/${u.id}/active">${csrfField(ctx)}<button class="small ghost" type="submit">${Number(u.active) ? 'Disable' : 'Enable'}</button></form>
    <form method="post" action="/admin/users/${u.id}/delete" data-confirm="Delete ${esc(u.email)} and all their data?">${csrfField(ctx)}<button class="small ghost" type="submit">Delete</button></form></div>`}</td></tr>`).join('')}
  </tbody></table></div></div></section>` });
}

function adminLogins(ctx, u, rows) {
  return layout(ctx, { title: 'Login history', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Login history</h1>${adminNav('/admin/users')}
  <p><b>${esc(u.name)}</b> · ${esc(u.email)} · <a href="/admin/users">← All users</a></p>
  <div class="scroll card"><table><thead><tr><th>When</th><th>Device</th><th>Network address</th></tr></thead><tbody>
  ${rows.length ? rows.map((r) => `<tr><td>${esc(String(r.created_at).replace('T', ' ').slice(0, 16))} UTC</td><td>${esc(r.device)}</td><td>${esc(r.ip)}</td></tr>`).join('') : '<tr><td colspan="3" class="muted">No logins recorded yet.</td></tr>'}
  </tbody></table></div></div></section>` });
}

function adminQuestions(ctx, list, tests, cur) {
  return layout(ctx, { title: 'Questions', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Questions</h1>${adminNav('/admin/questions')}
  <div class="row-actions" style="margin-bottom:14px">${tests.map((n) => `<a class="btn small ${n === cur ? 'red' : 'ghost'}" href="/admin/questions?test=${n}">Test ${n}</a>`).join('')}<a class="btn small" href="/admin/questions/new?test=${cur}">Add a question</a></div>
  <p class="muted tiny">Mock test ${cur}: ${list.filter((x) => x.section === 'reading').length} reading, ${list.filter((x) => x.section === 'listening').length} listening.</p>
  <div class="scroll card"><table><thead><tr><th class="num">Order</th><th>Part</th><th>Question</th><th>Actions</th></tr></thead><tbody>
  ${list.map((x) => `<tr><td class="num">${x.sort}</td><td>${x.section === 'reading' ? 'Reading' : 'Listening'}</td><td>${esc(x.prompt)}</td>
   <td><div class="row-actions"><a class="btn ghost small" href="/admin/questions/${x.id}">Edit</a>
   <form method="post" action="/admin/questions/${x.id}/delete" data-confirm="Delete this question?">${csrfField(ctx)}<button class="small ghost" type="submit">Delete</button></form></div></td></tr>`).join('')}
  </tbody></table></div></div></section>` });
}

function adminQuestionForm(ctx, x) {
  const isNew = !x.id; const o = x.options || ['', '', '', ''];
  return layout(ctx, { title: isNew ? 'New question' : 'Edit question', path: '/admin', body: `<section class="band"><div class="narrow"><h1>${isNew ? 'New question' : 'Edit question'}</h1>${adminNav('/admin/questions')}
  <form class="card" method="post" action="/admin/questions/${isNew ? 'new' : x.id}">${csrfField(ctx)}
   <div class="grid g3"><div><label class="f" for="tn">Mock test</label><input id="tn" name="test_no" type="number" min="1" max="99" value="${esc(x.test_no ?? 1)}"></div>
   <div><label class="f" for="sec">Part</label><select id="sec" name="section"><option value="reading"${x.section !== 'listening' ? ' selected' : ''}>Reading</option><option value="listening"${x.section === 'listening' ? ' selected' : ''}>Listening</option></select></div>
   <div><label class="f" for="so">Order</label><input id="so" name="sort" type="number" value="${esc(x.sort ?? 999)}"></div></div>
   <label class="f" for="pas">Text or audio script</label><textarea id="pas" name="passage" maxlength="4000" style="min-height:120px">${esc(x.passage)}</textarea>
   <p class="tiny muted">Reading: the document shown above the question (leave empty if it belongs to the text above). Listening: the recording read aloud (leave empty to reuse the previous recording).</p>
   <label class="f" for="pr">Question</label><input id="pr" name="prompt" required maxlength="500" value="${esc(x.prompt)}">
   ${[0, 1, 2, 3].map((j) => `<label class="f" for="o${j}">Answer ${'ABCD'[j]}</label><input id="o${j}" name="o${j}" required maxlength="300" value="${esc(o[j])}">`).join('')}
   <label class="f" for="ans">Correct answer</label><select id="ans" name="answer">${[0, 1, 2, 3].map((j) => `<option value="${j}"${Number(x.answer) === j ? ' selected' : ''}>${'ABCD'[j]}</option>`).join('')}</select>
   <label class="f" for="ex">Explanation</label><textarea id="ex" name="explanation" maxlength="2000" style="min-height:90px">${esc(x.explanation)}</textarea>
   <p class="tiny muted">Mock test 1 is free; every other test is Premium.</p>
   <button class="red" type="submit" style="margin-top:16px">Save question</button></form></div></section>` });
}

function adminSubmissions(ctx, subs) {
  return layout(ctx, { title: 'Writing submissions', path: '/admin', body: `<section class="band"><div class="narrow"><h1>Writing submissions</h1>${adminNav('/admin/submissions')}
  ${subs.length ? subs.map((s) => `<div class="card" style="margin:14px 0"><h3>${esc(s.taskTitle)}</h3><p class="tiny muted">${esc(s.name)} · ${esc(s.email)} · ${s.words} words · ${date(s.created_at)} ${Number(s.premium) ? '<span class="pill pro">Premium</span>' : ''}</p>
   <p style="white-space:pre-wrap">${esc(s.body)}</p>
   <form method="post" action="/admin/submissions/${s.id}">${csrfField(ctx)}<label class="f" for="fb${s.id}">Feedback</label><textarea id="fb${s.id}" name="feedback" maxlength="6000" style="min-height:120px">${esc(s.feedback)}</textarea>
   <button class="red" type="submit" style="margin-top:10px">${s.feedback ? 'Update feedback' : 'Send feedback'}</button></form></div>`).join('') : '<p class="muted">No submissions yet.</p>'}
  </div></section>` });
}

function adminMessages(ctx, msgs) {
  return layout(ctx, { title: 'Messages', path: '/admin', body: `<section class="band"><div class="narrow"><h1>Messages</h1>${adminNav('/admin/messages')}
  ${msgs.length ? msgs.map((m) => `<div class="card" style="margin:14px 0;${Number(m.handled) ? 'opacity:.6' : ''}"><p class="tiny muted">${esc(m.name)} · ${esc(m.email)} · ${date(m.created_at)}</p><p style="white-space:pre-wrap">${esc(m.body)}</p>
   <form method="post" action="/admin/messages/${m.id}">${csrfField(ctx)}<button class="small ${Number(m.handled) ? 'ghost' : ''}" type="submit">${Number(m.handled) ? 'Mark as open' : 'Mark as handled'}</button></form></div>`).join('') : '<p class="muted">No messages yet.</p>'}
  </div></section>` });
}

function errorPage(ctx, status, text) {
  return layout(ctx, { title: String(status), body: `<section class="band"><div class="narrow"><h1>${status === 404 ? 'Page not found' : 'Something went wrong'}</h1><p>${esc(text)}</p><a class="btn" href="/">Back to home</a></div></section>` });
}

module.exports = { SITE_URL, diagnostic, diagnosticResult, daily, dailyResult, codeForm, forgotForm, adminLogins, guidesIndex, guidePage, esc, layout, home, aboutTef, pricing, authForm, testsList, testHub, quiz, quizResult, writing, speaking, nclc, contact, privacy, dashboard,
  adminHome, adminUsers, adminQuestions, adminQuestionForm, adminSubmissions, adminMessages, errorPage };
