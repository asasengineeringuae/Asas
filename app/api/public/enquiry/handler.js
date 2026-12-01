import {NextResponse} from 'next/server';
import {addEnquiry} from '@/lib/cms/content-service';
import {notifyStaff, sendMail, STAFF_INBOX} from '@/lib/cms/mail';
import {verifyRecaptcha} from '@/lib/recaptcha';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const service = String(body.service || '').trim();
    const serviceLabel = String(body.serviceLabel || '').trim();
    const location = String(body.location || '').trim();
    const message = String(body.message || '').trim();
    const locale = String(body.locale || 'en');
    const source = String(body.source || 'enquiry-form');
    const captcha = await verifyRecaptcha(body.recaptchaToken);
    if (!captcha.ok) {
      return NextResponse.json({error: captcha.error}, {status: 400});
    }

    if (!name || !email || !message) {
      return NextResponse.json({error: 'Missing required fields'}, {status: 400});
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({error: 'Invalid email'}, {status: 400});
    }

    const record = await addEnquiry({
      name,
      email,
      phone,
      service,
      serviceLabel,
      location,
      message,
      locale,
      source,
      status: 'new',
    });

    const staffBody = [
      `Name: ${name}`,
      `Email: ${email}`,
      phone ? `Phone: ${phone}` : '',
      serviceLabel || service ? `Service: ${serviceLabel || service}` : '',
      location ? `Location: ${location}` : '',
      `Source: ${source}`,
      '',
      message,
    ]
      .filter(Boolean)
      .join('\n');

    const staffMail = await notifyStaff(`New enquiry — ${name}`, staffBody, {replyTo: email});
    const ack = await sendMail({
      to: email,
      subject: locale === 'ar' ? 'استلمنا استفسارك — أساس للهندسة' : 'We received your enquiry — ASAS Engineering',
      text:
        locale === 'ar'
          ? 'شكرًا لتواصلك مع أساس. فريقنا سيراجع الطلب ويتواصل معك.'
          : 'Thank you for contacting ASAS Engineering. Our team will review your enquiry and reply shortly.',
      replyTo: STAFF_INBOX,
    });

    return NextResponse.json({
      ok: true,
      id: record.id,
      emailed: Boolean(staffMail.sent && ack.sent),
      mail: staffMail.reason || ack.reason || null,
    });
  } catch (error) {
    console.error('public enquiry error', error);
    return NextResponse.json({error: 'Server error'}, {status: 500});
  }
}
