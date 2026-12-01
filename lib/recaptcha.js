import {RECAPTCHA_SITE_KEY} from '@/lib/recaptcha-site';

export {RECAPTCHA_SITE_KEY};

export async function verifyRecaptcha(token) {
  const secret = process.env.RECAPTCHA_SECRET_KEY || '';
  if (!secret) {
    return {ok: false, error: 'Captcha is not configured on the server'};
  }
  const response = String(token || '').trim();
  if (!response) {
    return {ok: false, error: 'Please complete the captcha'};
  }

  const body = new URLSearchParams({secret, response});
  const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!data.success) {
    return {ok: false, error: 'Captcha verification failed'};
  }
  const score = Number(data.score);
  if (Number.isFinite(score) && score < 0.4) {
    return {ok: false, error: 'Captcha verification failed'};
  }
  return {ok: true, score};
}
