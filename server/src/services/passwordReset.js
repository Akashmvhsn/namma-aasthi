import crypto from 'node:crypto';
import { escapeHtml } from './mailer.js';

/**
 * Forgot-password codes: 6 digits, stored only as a keyed hash on the user (user.reset).
 *   via 'email'  sent to the account's email automatically, valid for EMAIL_CODE_MINUTES
 *   via 'admin'  made by an admin and read out on a call to the registered mobile, valid for ADMIN_CODE_HOURS
 * Each code allows RESET_CODE_TRIES wrong guesses.
 */
export const RESET_CODE_TRIES = 5;
export const EMAIL_CODE_MINUTES = 15;
export const ADMIN_CODE_HOURS = 24;
export const RESEND_SECONDS = 60;

const hashCode = (userId, code) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET || 'reset').update(`${userId}:${code}`).digest('hex');

export function codeMatches(userId, code, hash) {
  const a = Buffer.from(hashCode(userId, code), 'hex');
  const b = Buffer.from(String(hash || ''), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Puts a new code on the user (not saved yet) and returns the plain code. */
export function issueCode(user, via) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const now = Date.now();
  const life = via === 'email' ? EMAIL_CODE_MINUTES * 60_000 : ADMIN_CODE_HOURS * 3_600_000;
  user.reset = { codeHash: hashCode(user._id, code), expires: new Date(now + life), attempts: 0, via, sentAt: new Date(now) };
  return code;
}

/** "ak•••••@gmail.com" */
export function maskEmail(email) {
  const [name, domain] = String(email).split('@');
  return `${name.slice(0, 2)}${'•'.repeat(Math.max(2, Math.min(6, name.length - 2)))}@${domain}`;
}

/** "98••••••10" */
export const maskPhone = (phone) => (phone ? `${phone.slice(0, 2)}••••••${phone.slice(-2)}` : '');

export function resetEmail(user, code) {
  const name = escapeHtml(user.name.split(' ')[0]);
  return {
    to: user.email,
    subject: `${code} is your Namma Aasthi password reset code`,
    text: [
      `Hello ${user.name.split(' ')[0]},`,
      '',
      `Your code to reset your Namma Aasthi password is ${code}. It works for ${EMAIL_CODE_MINUTES} minutes.`,
      `ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಕೋಡ್: ${code} (${EMAIL_CODE_MINUTES} ನಿಮಿಷ ಮಾತ್ರ).`,
      '',
      "Didn't ask for this? Ignore this email. Your password stays the same.",
    ].join('\n'),
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#2b2118;max-width:480px">
<p>Hello ${name},</p>
<p>Your code to reset your <b>Namma Aasthi</b> password is:</p>
<p style="font-size:30px;font-weight:bold;letter-spacing:6px;margin:12px 0;color:#c4241c">${code}</p>
<p>It works for ${EMAIL_CODE_MINUTES} minutes.<br>ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಕೋಡ್ (${EMAIL_CODE_MINUTES} ನಿಮಿಷ ಮಾತ್ರ).</p>
<p style="color:#7a6a5a;font-size:13px">Didn't ask for this? Ignore this email. Your password stays the same.</p>
</div>`,
  };
}
