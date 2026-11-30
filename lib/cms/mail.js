import {appendFile, mkdir} from 'fs/promises';
import path from 'path';
import {tmpdir} from 'os';

export const STAFF_INBOX = process.env.STAFF_NOTIFY_EMAIL || 'bahaa@asasengg.ae';

function mailDir() {
  if (process.env.VERCEL) return path.join(tmpdir(), 'asas-mail');
  return path.join(process.cwd(), '.data', 'mail');
}

function asHtml(html, text) {
  if (html) return html;
  const escaped = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
  return `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.6;color:#111">${escaped}</div>`;
}

function encodeAttachment(item) {
  if (!item) return null;
  const filename = String(item.filename || 'attachment').slice(0, 120);
  let content = item.content;
  if (Buffer.isBuffer(content)) content = content.toString('base64');
  else if (typeof content === 'string' && item.encoding !== 'base64') {
    content = Buffer.from(content).toString('base64');
  }
  if (!content) return null;
  return {filename, content};
}

async function queueLocal(payload) {
  try {
    await mkdir(mailDir(), {recursive: true});
    await appendFile(path.join(mailDir(), 'queue.jsonl'), `${JSON.stringify({...payload, attachments: payload.attachments?.map((a) => a.filename)})}\n`, 'utf8');
  } catch (error) {
    console.error('[mail] queue write skipped', error.message);
  }
}

export function resendConfigured() {
  return Boolean(String(process.env.RESEND_API_KEY || '').trim());
}

async function sendViaResend({to, subject, text, html, replyTo, attachments}) {
  const key = String(process.env.RESEND_API_KEY || '').trim();
  if (!key) return {ok: false, reason: 'missing-resend-api-key'};
  const from = process.env.MAIL_FROM || 'ASAS Engineering <onboarding@resend.dev>';
  const files = (attachments || []).map(encodeAttachment).filter(Boolean);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      from,
      to,
      subject,
      text: text || undefined,
      html: asHtml(html, text),
      reply_to: replyTo || undefined,
      attachments: files.length ? files : undefined,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || (await res.text().catch(() => `resend ${res.status}`)));
  }
  return {ok: true, provider: 'resend', id: data.id || null};
}

export async function sendMail({to, subject, text, html, replyTo, attachments} = {}) {
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (!recipients.length) return {ok: false, sent: false, reason: 'no-recipient'};
  const payload = {
    at: new Date().toISOString(),
    to: recipients,
    subject: String(subject || ''),
    text: String(text || ''),
    html: html || null,
    replyTo: replyTo || null,
    attachments,
  };
  await queueLocal(payload);

  try {
    const result = await sendViaResend({
      to: recipients,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
      replyTo,
      attachments,
    });
    if (result.ok) return {ok: true, sent: true, queued: true, provider: 'resend', id: result.id};
    return {ok: false, sent: false, queued: true, reason: result.reason};
  } catch (error) {
    console.error('[mail] resend failed', error.message);
    return {ok: false, sent: false, queued: true, reason: error.message};
  }
}

export async function notifyStaff(subject, text, {replyTo, html, attachments} = {}) {
  return sendMail({to: STAFF_INBOX, subject, text, html, replyTo, attachments});
}
