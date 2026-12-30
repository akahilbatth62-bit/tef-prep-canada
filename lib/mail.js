'use strict';
// Sends short transactional emails (verification and reset codes) through the Brevo HTTP API.
// Set BREVO_API_KEY and MAIL_FROM (a sender address verified in Brevo) to turn it on.
// Without them, email codes are switched off and the site keeps working as before.
// In tests, MAIL_TEST=1 stores messages in `outbox` instead of sending them.
const outbox = [];
const enabled = () => !!(process.env.MAIL_TEST || (process.env.BREVO_API_KEY && process.env.MAIL_FROM));

async function send(to, subject, text) {
  if (process.env.MAIL_TEST) { outbox.push({ to, subject, text }); return true; }
  if (!enabled()) return false;
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: process.env.MAIL_FROM, name: process.env.MAIL_NAME || 'TEF Prep Canada' },
      to: [{ email: to }], subject, textContent: text,
    }),
  });
  if (!res.ok) { console.error('mail failed', res.status, (await res.text()).slice(0, 200)); return false; }
  return true;
}

module.exports = { send, enabled, outbox };
