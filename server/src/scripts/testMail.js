/**
 * Checks the email settings in server/.env (the SMTP_* or BREVO_API_KEY settings):
 * logs in to the SMTP server, then sends one test email.
 *
 *   npm run test-mail                       (sends to your own MAIL_FROM / SMTP_USER address)
 *   npm run test-mail -- someone@example.com
 */
import 'dotenv/config';
import { mailConfigured, sendMail, smtpConfigured, verifySmtp } from '../services/mailer.js';

const to = process.argv[2] || process.env.MAIL_FROM || process.env.SMTP_USER;

async function run() {
  if (!mailConfigured()) throw new Error('No email settings found. Add SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS (or BREVO_API_KEY + MAIL_FROM) to server/.env');
  if (smtpConfigured()) {
    try {
      await verifySmtp();
      console.log(`✔ SMTP login works (${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 465})`);
    } catch (err) {
      console.error(`✖ SMTP login failed: ${err.message}`);
      if (/gmail/i.test(process.env.SMTP_HOST)) console.error('  Gmail needs an App Password (Google Account → Security → 2-Step Verification → App passwords), not the normal password.');
      if (/timeout|ETIMEDOUT|ENETUNREACH/i.test(err.message)) console.error('  The SMTP port looks blocked here (Render\'s free plan blocks SMTP). Use BREVO_API_KEY instead.');
    }
  }
  if (!to) throw new Error('Give an address: npm run test-mail -- you@example.com');
  const via = await sendMail({
    to,
    subject: 'Namma Aasthi test email',
    text: 'This is a test from your Namma Aasthi server. Forgot-password codes will arrive like this.',
    html: '<p>This is a test from your <b>Namma Aasthi</b> server. Forgot-password codes will arrive like this.</p>',
  });
  console.log(`✔ Test email sent to ${to} through ${via}`);
}

run().catch((err) => {
  console.error(`✖ ${err.message}`);
  process.exit(1);
});
