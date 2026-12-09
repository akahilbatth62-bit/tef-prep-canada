'use strict';
const { NCLC, PRICING, TEACHER } = require('./content');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const date = (iso) => (iso ? new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'America/Toronto' }) : '');
const csrfField = (ctx) => `<input type="hidden" name="_csrf" value="${esc(ctx.csrf)}">`;

function layout(ctx, { title, path = '', body, description = 'Practise for the TEF Canada French exam: reading, listening, writing and speaking, with scores and NCLC levels.' }) {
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
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/style.css"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%231b2a57'/%3E%3Cpath d='M9 22l7-13 7 13' stroke='%23ff8a80' stroke-width='3' fill='none'/%3E%3C/svg%3E">
</head><body>
<header class="top"><div class="wrap"><a class="logo" href="/">TEF Prep <span>Canada</span></a>
<nav class="nav" aria-label="Main">${link('/practice', 'Practice')}${link('/nclc', 'NCLC calculator')}${link('/about-tef', 'About the TEF')}${link('/pricing', 'Pricing')}${right}</nav></div></header>
<main>${flash ? `<div class="band" style="padding-bottom:0">${flash}</div>` : ''}${body}</main>
<footer class="site"><div class="wrap"><span>© ${new Date().getFullYear()} TEF Prep Canada · Practice items are written for this site and are not official TEF Canada items.</span><span><a href="/contact">Contact</a> · <a href="/about-tef">About the TEF</a> · <a href="/privacy">Privacy</a></span></div></footer>
<script src="/static/app.js" defer></script></body></html>`;
}

function home(ctx, stats) {
  const skills = [
    ['#d52b1e', 'Reading', 'Compréhension écrite', '40 questions in 60 minutes. Notices, emails, articles and opinion pieces.'],
    ['#1b2a57', 'Listening', 'Compréhension orale', '40 questions in 40 minutes. Messages, announcements and interviews.'],
    ['#9fb3e8', 'Writing', 'Expression écrite', '2 tasks in 60 minutes: continue a news story, then argue an opinion.'],
    ['#ff8a80', 'Speaking', 'Expression orale', '2 tasks in 15 minutes: ask for information, then convince someone.'],
  ];
  return layout(ctx, { title: 'TEF Canada practice', path: '/', body: `
<section class="hero band"><div class="wrap">
  <div>
    <h1>Pass the TEF Canada. <span>Reach NCLC 7 and up.</span></h1>
    <p>Timed practice for all four skills, instant scoring with explanations, writing feedback from a teacher, and a calculator that turns your TEF score into NCLC levels for Express Entry.</p>
    <div class="cta"><a class="btn red" href="${ctx.user ? '/practice' : '/signup'}">${ctx.user ? 'Continue practising' : 'Start free'}</a><a class="btn ghost" href="/nclc" style="color:#fff;border-color:#ffffff55">Check my NCLC level</a></div>
    <p class="tiny" style="margin-top:16px">${stats.questions} practice questions · ${stats.users} students</p>
  </div>
  <svg class="dial" viewBox="0 0 300 300" role="img" aria-label="Four TEF skills around a target of NCLC 7">
    <circle cx="150" cy="150" r="128" fill="#ffffff10"/>
    <g fill="none" stroke-width="22" stroke-linecap="round">
      <path d="M150 34a116 116 0 0 1 116 116" stroke="#ff8a80"/><path d="M266 150a116 116 0 0 1-116 116" stroke="#ffffff"/>
      <path d="M150 266a116 116 0 0 1-116-116" stroke="#9fb3e8"/><path d="M34 150a116 116 0 0 1 116-116" stroke="#d52b1e"/></g>
    <circle cx="150" cy="150" r="78" fill="#13204a"/>
    <text x="150" y="142" text-anchor="middle" fill="#c9d2ea" font-family="Inter" font-size="16">Objectif</text>
    <text x="150" y="178" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="800" font-size="40">NCLC 7</text>
    <g fill="#fff" font-family="Inter" font-size="14" font-weight="600"><text x="236" y="56">Lire</text><text x="228" y="256">Écouter</text><text x="18" y="256">Écrire</text><text x="22" y="56">Parler</text></g>
  </svg>
</div></section>
<section class="band"><div class="wrap">
  <h2>Practise every part of the exam</h2>
  <div class="grid g4">${skills.map(([c, en, fr, d]) => `<div class="card skill"><h3><span class="dot" style="background:${c}"></span>${en}</h3><p class="muted tiny" style="margin:0 0 6px">${fr}</p><p style="margin:0">${d}</p></div>`).join('')}</div>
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
  <details><summary>What do I get with Premium?</summary><p>All practice questions, every writing and speaking task, and teacher feedback on your writing. See <a href="/pricing">Pricing</a>.</p></details>
  <details><summary>Do I need to install anything?</summary><p>No. It works in any browser on your phone or computer. Listening uses your device's French voice.</p></details></div>
</div></section>
<section class="band"><div class="narrow" style="text-align:center"><h2>Start practising today</h2><p class="muted">Free account, no card needed.</p><a class="btn red" href="${ctx.user ? '/practice' : '/signup'}">${ctx.user ? 'Go to practice' : 'Create my free account'}</a></div></section>` });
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

function aboutTef(ctx) {
  const rows = [10, 9, 8, 7, 6, 5, 4].map((lv) => `<tr><td>NCLC ${lv}</td>${NCLC[lv].map((v, k) => `<td class="num">${v}${lv === 10 ? '–699' : `–${lv === 10 ? 699 : NCLC[lv + 1][k] - 1}`}</td>`).join('')}</tr>`).join('');
  return layout(ctx, { title: 'About the TEF Canada', path: '/about-tef', body: `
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

function pricing(ctx) {
  const pro = ctx.user && ctx.user.premium;
  return layout(ctx, { title: 'Pricing', path: '/pricing', body: `
<section class="band"><div class="wrap">
  <h1>Simple pricing</h1><p class="muted">Start free. Upgrade when you want the full question bank and writing feedback.</p>
  <div class="grid g2" style="margin-top:20px">
    <div class="card plan"><h3>Free</h3><div class="price">$0</div>
      <ul><li>10 reading questions and 3 listening messages</li><li>1 writing task of each type</li><li>1 speaking task of each type</li><li>NCLC calculator and score history</li></ul>
      <a class="btn ghost" href="${ctx.user ? '/practice' : '/signup'}">${ctx.user ? 'Practise now' : 'Sign up free'}</a></div>
    <div class="card plan pro"><h3>Premium</h3><div class="price">${esc(PRICING.premiumPrice)}</div><p class="muted" style="margin:0">${esc(PRICING.premiumTerm)}</p>
      <ul><li>Every reading and listening question, with new ones added regularly</li><li>All writing and speaking tasks</li><li>Teacher feedback on every writing submission</li><li>Priority help by message</li></ul>
      ${pro ? '<span class="pill pro">You have Premium</span>' : `<a class="btn red" href="/contact?topic=premium">Get Premium</a><p class="tiny muted">Send us a message from the contact page. We reply with payment details (Interac e-Transfer) and activate your account within 24 hours.</p>`}</div>
  </div>
</div></section>` });
}

function authForm(ctx, mode, values = {}) {
  const signup = mode === 'signup';
  return layout(ctx, { title: signup ? 'Sign up' : 'Log in', path: signup ? '/signup' : '/login', body: `
<section class="band"><div class="narrow" style="max-width:460px">
  <div class="card"><h1 style="font-size:34px">${signup ? 'Create your free account' : 'Welcome back'}</h1>
  <form method="post" action="/${mode}">${csrfField(ctx)}
    ${signup ? `<label class="f" for="name">Name</label><input id="name" name="name" autocomplete="name" required maxlength="80" value="${esc(values.name)}">` : ''}
    <label class="f" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200" value="${esc(values.email)}">
    <label class="f" for="password">Password</label><input id="password" name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required minlength="${signup ? 8 : 1}" maxlength="200">
    ${signup ? '<p class="tiny muted">At least 8 characters.</p>' : ''}
    <button class="red" type="submit" style="width:100%;margin-top:16px">${signup ? 'Create account' : 'Log in'}</button>
  </form>
  <p class="tiny" style="margin-top:14px">${signup ? 'Already have an account? <a href="/login">Log in</a>' : 'New here? <a href="/signup">Create a free account</a> · Forgot your password? <a href="/contact?topic=password">Contact us</a>'}</p></div>
</div></section>` });
}

function practiceHub(ctx, counts) {
  const tile = (href, h, d) => `<a class="card" href="${href}" style="text-decoration:none;color:inherit"><h3>${h}</h3><p class="muted" style="margin:0">${d}</p></a>`;
  return layout(ctx, { title: 'Practice', path: '/practice', body: `
<section class="band"><div class="wrap">
  <h1>Practice</h1><p class="muted">${ctx.user.premium ? 'Premium: every question is unlocked.' : `Free plan: ${counts.freeReading} reading and ${counts.freeListening} listening questions. <a href="/pricing">Unlock all ${counts.reading + counts.listening}</a>.`}</p>
  <div class="grid g2" style="margin-top:18px">
    ${tile('/practice/reading', 'Compréhension écrite', `${ctx.user.premium ? counts.reading : counts.freeReading} questions · timed · instant score`)}
    ${tile('/practice/listening', 'Compréhension orale', `${ctx.user.premium ? counts.listening : counts.freeListening} messages read aloud · instant score`)}
    ${tile('/practice/writing', 'Expression écrite', 'News story and opinion letter · word counter · teacher feedback')}
    ${tile('/practice/speaking', 'Expression orale', 'Information and persuasion tasks · timers · checklists')}
  </div>
</div></section>` });
}

function quiz(ctx, section, questions, lockedCount) {
  const listening = section === 'listening';
  const minutes = listening ? Math.max(5, questions.length) : Math.max(5, Math.round(questions.length * 1.5));
  return layout(ctx, { title: listening ? 'Listening practice' : 'Reading practice', path: '/practice', body: `
<section class="band"><div class="narrow">
  <h1>${listening ? 'Compréhension orale' : 'Compréhension écrite'}</h1>
  <div class="bar"><span class="muted">${questions.length} questions · suggested time ${minutes} min</span><span class="timer" id="t1" data-timer="${minutes * 60}"></span><button type="button" data-timer-for="t1">Start timer</button></div>
  ${listening ? '<p class="muted">Press Play to hear each message. Listen once or twice, like the real exam, then answer. Transcripts appear with your results.</p>' : ''}
  <form method="post" action="/practice/${section}">${csrfField(ctx)}
  ${questions.map((x, i) => `${x.passage && !listening ? `<div class="doc">${esc(x.passage)}</div>` : ''}
    ${listening ? `<button type="button" class="ghost" data-say="${esc(x.passage)}" style="margin:18px 0 8px">▶ Play message ${i + 1}</button>` : ''}
    <fieldset class="q" style="margin-inline:0"><legend class="sr" style="font-weight:600;padding:0">${i + 1}. ${esc(x.prompt)}</legend>
    ${x.options.map((o, j) => `<label><input type="radio" name="q${x.id}" value="${j}"> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}
  <button class="red" type="submit">Check my answers</button></form>
  ${lockedCount ? `<div class="lock" style="margin-top:20px"><b>${lockedCount} more questions with Premium.</b><br><a href="/pricing">See Premium</a></div>` : ''}
</div></section>` });
}

function quizResult(ctx, section, graded, score) {
  const pct = Math.round((score / graded.length) * 100);
  const msg = pct >= 80 ? 'Excellent: you are on track for NCLC 7 or higher in this skill.' : pct >= 60 ? 'Good base. Review the explanations below and try again tomorrow.' : 'Keep going: read each explanation, then redo the set.';
  return layout(ctx, { title: 'Results', path: '/practice', body: `
<section class="band"><div class="narrow">
  <h1>Your results</h1>
  <div class="score"><b>${score} / ${graded.length}</b>${msg}</div>
  ${graded.map((g, i) => `${g.q.passage ? `<div class="doc">${section === 'listening' ? 'Transcription : ' : ''}${esc(g.q.passage)}</div>` : ''}
   <div class="q"><p>${i + 1}. ${esc(g.q.prompt)}</p>
   ${g.q.options.map((o, j) => `<label class="${j === g.q.answer ? 'right' : j === g.pick ? 'wrong' : ''}">${j === g.q.answer ? '✓' : j === g.pick ? '✗' : '·'} ${esc(o)}</label>`).join('')}
   <div class="why">${esc(g.q.explanation)}</div></div>`).join('')}
  <div class="row-actions"><a class="btn red" href="/practice/${section}">Try again</a><a class="btn ghost" href="/dashboard">My dashboard</a></div>
</div></section>` });
}

function writing(ctx, tasks, mine) {
  return layout(ctx, { title: 'Writing practice', path: '/practice', body: `
<section class="band"><div class="narrow">
  <h1>Expression écrite</h1><p class="muted">Write each task, then submit it. ${ctx.user.premium ? 'A teacher will mark it and add comments on your dashboard.' : 'Premium members get teacher feedback on every submission.'}</p>
  ${tasks.map((t, i) => t.locked ? `<div class="lock" style="margin:18px 0"><b>${esc(t.title)}</b> · Premium task. <a href="/pricing">Unlock</a></div>` : `
   <form class="card" method="post" action="/practice/writing" style="margin:18px 0">${csrfField(ctx)}<input type="hidden" name="task" value="${esc(t.id)}">
    <h3>${esc(t.title)}</h3><p>${esc(t.prompt)}</p>
    <div class="bar"><span class="muted tiny">Suggested ${t.minutes} min</span><span class="timer" id="wt${i}" data-timer="${t.minutes * 60}"></span><button type="button" class="ghost small" data-timer-for="wt${i}">Start timer</button></div>
    <textarea name="body" required maxlength="8000" data-min="${t.min}" data-count="wc${i}" aria-label="${esc(t.title)}" placeholder="Écrivez ici…"></textarea>
    <div class="bar"><span class="count" id="wc${i}"></span><button class="red" type="submit">Submit</button></div>
    <ul class="checklist">${t.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></form>`).join('')}
  ${mine.length ? `<h2 style="margin-top:28px">My submissions</h2>${submissionList(mine)}` : ''}
</div></section>` });
}

function submissionList(list) {
  return list.map((s) => `<details class="card" style="margin:10px 0"><summary>${esc(s.taskTitle)} · ${s.words} words · ${date(s.created_at)} ${s.feedback ? '<span class="pill pro">Feedback ready</span>' : '<span class="pill">Waiting for review</span>'}</summary>
   <p style="white-space:pre-wrap">${esc(s.body)}</p>${s.feedback ? `<div class="card" style="background:var(--soft)"><b>Teacher feedback</b><p style="white-space:pre-wrap;margin:6px 0 0">${esc(s.feedback)}</p></div>` : ''}</details>`).join('');
}

function speaking(ctx, tasks) {
  return layout(ctx, { title: 'Speaking practice', path: '/practice', body: `
<section class="band"><div class="narrow">
  <h1>Expression orale</h1><p class="muted">In the exam, the examiner plays the other person. Practise out loud with a friend, or record yourself on your phone, using the timers below.</p>
  ${tasks.map((t, i) => t.locked ? `<div class="lock" style="margin:18px 0"><b>${esc(t.title)}</b> · Premium task. <a href="/pricing">Unlock</a></div>` : `
   <div class="card" style="margin:18px 0"><h3>${esc(t.title)}</h3><p>${esc(t.prompt)}</p>
   <div class="bar"><span class="timer" id="st${i}" data-timer="${t.seconds}"></span><button type="button" data-timer-for="st${i}">Start</button></div>
   <ul class="checklist">${t.checklist.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('')}
</div></section>` });
}

function nclc(ctx) {
  const names = ['Compréhension écrite (reading)', 'Expression écrite (writing)', 'Compréhension orale (listening)', 'Expression orale (speaking)'];
  return layout(ctx, { title: 'TEF to NCLC calculator', path: '/nclc', body: `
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

function dashboard(ctx, attempts, subs) {
  const best = (sec) => { const l = attempts.filter((a) => a.section === sec); return l.length ? Math.max(...l.map((a) => Math.round((a.score / a.total) * 100))) + '%' : '–'; };
  return layout(ctx, { title: 'Dashboard', path: '/dashboard', body: `
<section class="band"><div class="wrap">
  <h1>Bonjour, ${esc(ctx.user.name.split(' ')[0])}</h1>
  <p>${ctx.user.premium ? '<span class="pill pro">Premium</span>' : '<span class="pill">Free plan</span> · <a href="/pricing">Upgrade to Premium</a>'}</p>
  <div class="grid g3" style="margin:18px 0"><div class="card stat"><span class="muted tiny">Practice sets done</span><b>${attempts.length}</b></div>
   <div class="card stat"><span class="muted tiny">Best reading</span><b>${best('reading')}</b></div><div class="card stat"><span class="muted tiny">Best listening</span><b>${best('listening')}</b></div></div>
  <div class="grid g2" style="align-items:start">
   <div class="card"><h2 style="font-size:24px">Recent scores</h2>${attempts.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Section</th><th class="num">Score</th></tr></thead><tbody>${attempts.slice(0, 15).map((a) => `<tr><td>${date(a.created_at)}</td><td>${a.section === 'reading' ? 'Reading' : 'Listening'}</td><td class="num">${a.score} / ${a.total}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No practice yet. <a href="/practice">Start a set</a>.</p>'}</div>
   <div class="card"><h2 style="font-size:24px">My writing</h2>${subs.length ? submissionList(subs) : '<p class="muted">No submissions yet. <a href="/practice/writing">Write your first text</a>.</p>'}</div>
  </div>
</div></section>` });
}

/* ---------- admin ---------- */
function adminNav(path) {
  const l = (h, t) => `<a class="btn ${path === h ? 'red' : 'ghost'} small" href="${h}">${t}</a>`;
  return `<div class="row-actions" style="margin:6px 0 20px">${l('/admin', 'Overview')}${l('/admin/users', 'Users')}${l('/admin/questions', 'Questions')}${l('/admin/submissions', 'Writing')}${l('/admin/messages', 'Messages')}</div>`;
}

function adminHome(ctx, s) {
  const tile = (l, v) => `<div class="card stat"><span class="muted tiny">${l}</span><b>${v}</b></div>`;
  return layout(ctx, { title: 'Admin', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Admin</h1>${adminNav('/admin')}
  <div class="grid g4">${tile('Students', s.users)}${tile('Premium', s.premium)}${tile('Practice sets', s.attempts)}${tile('Questions', s.questions)}</div>
  <div class="grid g2" style="margin-top:16px">${tile('Writing waiting for feedback', `<a href="/admin/submissions">${s.pendingSubs}</a>`)}${tile('Unread messages', `<a href="/admin/messages">${s.openMsgs}</a>`)}</div>
  </div></section>` });
}

function adminUsers(ctx, users) {
  return layout(ctx, { title: 'Users', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Users</h1>${adminNav('/admin/users')}
  <div class="scroll card"><table><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Plan</th><th>Status</th><th>Actions</th></tr></thead><tbody>
  ${users.map((u) => `<tr><td>${esc(u.name)} ${u.role === 'admin' ? '<span class="pill admin">Admin</span>' : ''}</td><td>${esc(u.email)}</td><td>${date(u.created_at)}</td>
   <td>${Number(u.premium) ? '<span class="pill pro">Premium</span>' : 'Free'}</td><td>${Number(u.active) ? 'Active' : 'Disabled'}</td>
   <td>${u.role === 'admin' ? '' : `<div class="row-actions">
    <form method="post" action="/admin/users/${u.id}/premium">${csrfField(ctx)}<button class="small ${Number(u.premium) ? 'ghost' : 'red'}" type="submit">${Number(u.premium) ? 'Remove Premium' : 'Give Premium'}</button></form>
    <form method="post" action="/admin/users/${u.id}/active">${csrfField(ctx)}<button class="small ghost" type="submit">${Number(u.active) ? 'Disable' : 'Enable'}</button></form>
    <form method="post" action="/admin/users/${u.id}/delete" data-confirm="Delete ${esc(u.email)} and all their data?">${csrfField(ctx)}<button class="small ghost" type="submit">Delete</button></form></div>`}</td></tr>`).join('')}
  </tbody></table></div></div></section>` });
}

function adminQuestions(ctx, list) {
  return layout(ctx, { title: 'Questions', path: '/admin', body: `<section class="band"><div class="wrap"><h1>Questions</h1>${adminNav('/admin/questions')}
  <p><a class="btn red" href="/admin/questions/new">Add a question</a></p>
  <div class="scroll card"><table><thead><tr><th class="num">Order</th><th>Section</th><th>Question</th><th>Access</th><th>Actions</th></tr></thead><tbody>
  ${list.map((x) => `<tr><td class="num">${x.sort}</td><td>${x.section === 'reading' ? 'Reading' : 'Listening'}</td><td>${esc(x.prompt)}</td><td>${Number(x.premium) ? '<span class="pill pro">Premium</span>' : 'Free'}</td>
   <td><div class="row-actions"><a class="btn ghost small" href="/admin/questions/${x.id}">Edit</a>
   <form method="post" action="/admin/questions/${x.id}/delete" data-confirm="Delete this question?">${csrfField(ctx)}<button class="small ghost" type="submit">Delete</button></form></div></td></tr>`).join('')}
  </tbody></table></div></div></section>` });
}

function adminQuestionForm(ctx, x) {
  const isNew = !x.id; const o = x.options || ['', '', '', ''];
  return layout(ctx, { title: isNew ? 'New question' : 'Edit question', path: '/admin', body: `<section class="band"><div class="narrow"><h1>${isNew ? 'New question' : 'Edit question'}</h1>${adminNav('/admin/questions')}
  <form class="card" method="post" action="/admin/questions/${isNew ? 'new' : x.id}">${csrfField(ctx)}
   <label class="f" for="sec">Section</label><select id="sec" name="section"><option value="reading"${x.section !== 'listening' ? ' selected' : ''}>Reading</option><option value="listening"${x.section === 'listening' ? ' selected' : ''}>Listening</option></select>
   <label class="f" for="pas">Text or audio script</label><textarea id="pas" name="passage" maxlength="4000" style="min-height:120px">${esc(x.passage)}</textarea>
   <p class="tiny muted">Reading: the document shown above the question (leave empty to reuse the previous one). Listening: the message read aloud.</p>
   <label class="f" for="pr">Question</label><input id="pr" name="prompt" required maxlength="500" value="${esc(x.prompt)}">
   ${[0, 1, 2, 3].map((j) => `<label class="f" for="o${j}">Answer ${'ABCD'[j]}</label><input id="o${j}" name="o${j}" required maxlength="300" value="${esc(o[j])}">`).join('')}
   <label class="f" for="ans">Correct answer</label><select id="ans" name="answer">${[0, 1, 2, 3].map((j) => `<option value="${j}"${Number(x.answer) === j ? ' selected' : ''}>${'ABCD'[j]}</option>`).join('')}</select>
   <label class="f" for="ex">Explanation</label><textarea id="ex" name="explanation" maxlength="2000" style="min-height:90px">${esc(x.explanation)}</textarea>
   <div class="grid g2"><div><label class="f" for="so">Order</label><input id="so" name="sort" type="number" value="${esc(x.sort ?? 999)}"></div>
   <div><label class="f" for="pm">Access</label><select id="pm" name="premium"><option value="0"${Number(x.premium) ? '' : ' selected'}>Free</option><option value="1"${Number(x.premium) ? ' selected' : ''}>Premium</option></select></div></div>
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

module.exports = { esc, layout, home, aboutTef, pricing, authForm, practiceHub, quiz, quizResult, writing, speaking, nclc, contact, privacy, dashboard,
  adminHome, adminUsers, adminQuestions, adminQuestionForm, adminSubmissions, adminMessages, errorPage };
