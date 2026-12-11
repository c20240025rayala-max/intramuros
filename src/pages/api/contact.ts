import type { APIRoute } from 'astro';
import { Resend } from 'resend';

export const prerender = false;

const CATEGORY_LABELS: Record<string, string> = {
  general: 'General Inquiry',
  tourism: 'Tourism Information',
  historical: 'Historical Information',
  guided: 'Guided Tour Inquiry',
  feedback: 'Feedback or Suggestions',
  other: 'Other',
};

const LIMITS = {
  fullName: 100,
  email: 254,
  subject: 150,
  message: 2000,
};

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitEntries = new Map<string, { count: number; resetAt: number }>();

function jsonResponse(data: Record<string, string>, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function cleanText(value: FormDataEntryValue | null): string {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001F\u007F]/g, '').trim()
    : '';
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return entities[character];
  });
}

function getClientKey(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) return forwardedFor.split(',')[0].trim();

  return (
    request.headers.get('x-real-ip') ??
    request.headers.get('cf-connecting-ip') ??
    'unknown'
  );
}

function isRateLimited(request: Request): boolean {
  const key = getClientKey(request);
  const now = Date.now();

  for (const [entryKey, entry] of rateLimitEntries) {
    if (entry.resetAt <= now) rateLimitEntries.delete(entryKey);
  }

  const entry = rateLimitEntries.get(key);

  if (!entry || entry.resetAt <= now) {
    rateLimitEntries.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

function isValidEmail(email: string): boolean {
  return email.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function emailTemplate({
  fullName,
  email,
  category,
  subject,
  message,
  submittedAt,
}: {
  fullName: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  submittedAt: string;
}) {
  const safe = {
    fullName: escapeHtml(fullName),
    email: escapeHtml(email),
    category: escapeHtml(category),
    subject: escapeHtml(subject),
    message: escapeHtml(message).replace(/\r?\n/g, '<br>'),
    submittedAt: escapeHtml(submittedAt),
  };

  return `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#F3EBDD;color:#292723;font-family:Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;margin:0 auto;background:#FAF8F2;border:1px solid #D8CBB7;border-radius:10px;">
      <tr>
        <td style="padding:28px;border-top:5px solid #B8955A;">
          <p style="margin:0 0 8px;color:#713B35;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Intramuros — The Walled City</p>
          <h1 style="margin:0 0 24px;color:#492923;font-family:Georgia,serif;font-size:28px;">New Visitor Inquiry</h1>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.6;">
            <tr><td style="padding:8px 0;color:#713B35;font-weight:bold;width:150px;">Full name</td><td style="padding:8px 0;">${safe.fullName}</td></tr>
            <tr><td style="padding:8px 0;color:#713B35;font-weight:bold;">Email</td><td style="padding:8px 0;"><a href="mailto:${safe.email}" style="color:#713B35;">${safe.email}</a></td></tr>
            <tr><td style="padding:8px 0;color:#713B35;font-weight:bold;">Category</td><td style="padding:8px 0;">${safe.category}</td></tr>
            <tr><td style="padding:8px 0;color:#713B35;font-weight:bold;">Subject</td><td style="padding:8px 0;">${safe.subject}</td></tr>
            <tr><td style="padding:8px 0;color:#713B35;font-weight:bold;">Submitted</td><td style="padding:8px 0;">${safe.submittedAt}</td></tr>
          </table>
          <div style="margin-top:22px;padding:20px;background:#F3EBDD;border-left:4px solid #B8955A;">
            <p style="margin:0 0 10px;color:#713B35;font-weight:bold;">Message</p>
            <div style="line-height:1.7;">${safe.message}</div>
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export const ALL: APIRoute = async ({ request }) => {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonResponse({ error: 'Invalid form submission.' }, 400);
  }

  const honeypot = cleanText(formData.get('website'));
  if (honeypot) {
    return jsonResponse({ error: 'Unable to process this inquiry.' }, 400);
  }

  const fullName = cleanText(formData.get('fullName'));
  const email = cleanText(formData.get('email')).toLowerCase();
  const categoryKey = cleanText(formData.get('category'));
  const subject = cleanText(formData.get('subject'));
  const message = cleanText(formData.get('message'));

  if (
    fullName.length < 2 ||
    fullName.length > LIMITS.fullName ||
    !isValidEmail(email) ||
    !CATEGORY_LABELS[categoryKey] ||
    subject.length < 3 ||
    subject.length > LIMITS.subject ||
    message.length < 20 ||
    message.length > LIMITS.message
  ) {
    return jsonResponse({ error: 'Please check your inquiry details and try again.' }, 400);
  }

  if (isRateLimited(request)) {
    return jsonResponse(
      { error: 'Too many inquiries were submitted. Please wait and try again.' },
      429,
    );
  }

  const apiKey = import.meta.env.RESEND_API_KEY;
  const contactEmail = import.meta.env.CONTACT_EMAIL;
  const fromEmail = import.meta.env.FROM_EMAIL;

  if (!apiKey || !contactEmail || !fromEmail) {
    const missingVariables = [
      ['RESEND_API_KEY', apiKey],
      ['CONTACT_EMAIL', contactEmail],
      ['FROM_EMAIL', fromEmail],
    ]
      .filter(([, value]) => !value)
      .map(([name]) => name);

    console.error('Contact email environment configuration is incomplete.', {
      missingVariables,
    });
    return jsonResponse({ error: 'The inquiry service is temporarily unavailable.' }, 500);
  }

  const category = CATEGORY_LABELS[categoryKey];
  const submittedAt = new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'long',
    timeStyle: 'long',
    timeZone: 'Asia/Manila',
  }).format(new Date());

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: fromEmail,
      to: [contactEmail],
      replyTo: email,
      subject: `[Intramuros Website] ${category}: ${subject}`,
      html: emailTemplate({
        fullName,
        email,
        category,
        subject,
        message,
        submittedAt,
      }),
    });

    if (result.error || !result.data?.id) {
      console.error('Resend rejected the contact inquiry.', {
        name: result.error?.name,
        message: result.error?.message,
        statusCode: result.error?.statusCode,
      });

      const resendMessage = result.error?.message?.toLowerCase() ?? '';
      if (
        resendMessage.includes('domain') ||
        resendMessage.includes('sender') ||
        resendMessage.includes('from address') ||
        resendMessage.includes('verify')
      ) {
        return jsonResponse(
          { error: 'The email sender is not verified. Please configure a verified Resend sender.' },
          502,
        );
      }

      return jsonResponse(
        { error: 'Resend rejected the inquiry. Please try again later.' },
        502,
      );
    }

    return jsonResponse(
      { message: 'Your inquiry was sent successfully. Thank you for contacting us.' },
      200,
    );
  } catch (error) {
    console.error('The contact inquiry service failed.', {
      name: error instanceof Error ? error.name : 'UnknownError',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return jsonResponse({ error: 'The inquiry could not be sent. Please try again.' }, 502);
  }
};
