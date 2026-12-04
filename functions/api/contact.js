const TO = 'contact@aayushnp.com';
const FROM = 'Aayush NP <notifications@aayushnp.com>';

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

const RATE_MAX = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const rate = new Map();

// shortcut: one in-memory bucket per isolate. Good enough for contact-form
// spam; not a strict global cap. Move to KV or a Durable Object if needed.
function retryAfter(request) {
  const ip =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown';
  const now = Date.now();
  const bucket = rate.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    if (rate.size > 2000) {
      for (const [key, value] of rate) if (value.resetAt <= now) rate.delete(key);
    }
    rate.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return 0;
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX ? Math.ceil((bucket.resetAt - now) / 1000) : 0;
}

const escape = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function onRequestPost({ request, env }) {
  if (!env.RESEND_API_KEY) return json({ error: 'Email is not configured.' }, 503);

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  const name = String(data.name ?? '').trim().slice(0, 80);
  const email = String(data.email ?? '').trim().slice(0, 200);
  const message = String(data.message ?? '').trim().slice(0, 5000);
  const subject =
    String(data.subject ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 120) ||
    `Portfolio inquiry from ${name}`;
  const budget = String(data.budget ?? '').trim().slice(0, 40) || 'Not specified';
  const timeline = String(data.timeline ?? '').trim().slice(0, 40) || 'Not specified';
  const honeypot = String(data.website ?? '').trim();

  if (honeypot) return json({ ok: true });
  if (name.length < 2 || message.length < 10 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({ error: 'Please check your name, email and message.' }, 400);
  }

  const retry = retryAfter(request);
  if (retry) {
    return json({ error: 'Too many submissions. Please try again later.' }, 429, {
      'Retry-After': String(retry),
    });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject,
      text: `From: ${name} <${email}>\nBudget: ${budget}\nTimeline: ${timeline}\n\n${message}`,
      html: `<p><strong>From:</strong> ${escape(name)} &lt;${escape(email)}&gt;<br><strong>Budget:</strong> ${escape(budget)}<br><strong>Timeline:</strong> ${escape(timeline)}</p><p>${escape(message).replace(/\n/g, '<br>')}</p>`,
    }),
  });

  if (!res.ok) {
    console.error('Resend', res.status, await res.text());
    return json({ error: 'Could not send. Email me directly.' }, 502);
  }

  return json({ ok: true });
}

export const onRequestGet = () => json({ error: 'Method not allowed.' }, 405);
