import nodemailer from 'nodemailer';

/**
 * Email for forgot-password codes. Two ways, tried in this order. Set them in server/.env locally,
 * or in the host's environment settings (Render → Environment):
 *
 * 1. SMTP, any mailbox. Gmail: SMTP_HOST=smtp.gmail.com, SMTP_PORT=465, SMTP_USER=you@gmail.com and
 *    SMTP_PASS=a Google "App Password" (not the normal password). Optional SMTP_SECURE=true|false
 *    (default: true for port 465). Render's FREE plan blocks SMTP ports, so there use 2. (or a paid plan).
 * 2. Brevo's HTTPS API (brevo.com free plan): BREVO_API_KEY, with MAIL_FROM verified as a sender in Brevo.
 *
 * MAIL_FROM is the From address (defaults to SMTP_USER); MAIL_FROM_NAME defaults to "Namma Aasthi".
 * When a way fails the next one is tried. With neither set, development servers print the email to the
 * log and production servers send nothing (the forgot-password page then asks the admin to help).
 */
const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';

const env = (key) => String(process.env[key] || '').trim();
const isProduction = () => process.env.NODE_ENV === 'production';
const fromAddress = () => env('MAIL_FROM') || env('SMTP_USER');
const fromName = () => env('MAIL_FROM_NAME') || 'Namma Aasthi';

export const smtpConfigured = () => Boolean(env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS'));
const brevoConfigured = () => Boolean(env('BREVO_API_KEY') && fromAddress());
export const mailConfigured = () => smtpConfigured() || brevoConfigured();
/** True when sendMail will deliver (or, in development, print) the email. */
export const canSendMail = () => mailConfigured() || !isProduction();

export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let transport = null;
let transportKey = '';
function smtpTransport() {
  const port = Number(env('SMTP_PORT')) || 465;
  const key = [env('SMTP_HOST'), port, env('SMTP_USER'), env('SMTP_PASS'), env('SMTP_SECURE')].join('\n');
  if (!transport || key !== transportKey) {
    transport = nodemailer.createTransport({
      host: env('SMTP_HOST'),
      port,
      secure: env('SMTP_SECURE') ? env('SMTP_SECURE') === 'true' : port === 465,
      auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
      // fail fast (e.g. where SMTP ports are blocked) instead of making the visitor wait minutes
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    transportKey = key;
  }
  return transport;
}

/** Logs in to the SMTP server without sending anything. */
export const verifySmtp = () => smtpTransport().verify();

async function viaSmtp({ to, subject, text, html }) {
  await smtpTransport().sendMail({ from: { name: fromName(), address: fromAddress() }, to, subject, text, html });
}

async function viaBrevo({ to, subject, text, html }) {
  const res = await fetch(BREVO_URL, {
    method: 'POST',
    headers: { 'api-key': env('BREVO_API_KEY'), 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: fromAddress(), name: fromName() },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Brevo answered ${res.status}: ${detail.slice(0, 300)}`);
  }
}

/** Sends the email and returns which way worked ('SMTP', 'Brevo', or 'log' in development). */
export async function sendMail(message) {
  const ways = [smtpConfigured() && ['SMTP', viaSmtp], brevoConfigured() && ['Brevo', viaBrevo]].filter(Boolean);
  if (!ways.length) {
    if (isProduction()) throw new Error('Email is not set up: add the SMTP_* settings or BREVO_API_KEY');
    console.log(`[mail] No SMTP_* or BREVO_API_KEY settings, so this email was only printed here:\n  To: ${message.to}\n  Subject: ${message.subject}\n${message.text}\n`);
    return 'log';
  }
  const errors = [];
  for (const [name, send] of ways) {
    try {
      await send(message);
      return name;
    } catch (err) {
      errors.push(`${name}: ${err.message}`);
    }
  }
  throw new Error(errors.join(' | '));
}
