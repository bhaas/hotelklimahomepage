// Vercel Function: sends replies written in HotelManager from the hotel mailbox (HotelManager's host blocks SMTP).
// Only callable with the key from HotelManager → Settings → Enquiries & replies.
// Required environment variables: HOTELMANAGER_KEY, SMTP_USER, SMTP_PASS (see api/inquiry.js for the optional ones).
import { createHash, timingSafeEqual } from 'node:crypto';
import { createTransport, EMAIL, singleLine } from './inquiry.js';

const MAX_TEXT = 10000;

const digest = (value) => createHash('sha256').update(value).digest();

export function isAuthorized(header, key) {
  if (!key || !header?.startsWith('Bearer ')) return false;
  return timingSafeEqual(digest(header.slice(7).trim()), digest(key));
}

/** Validates the request body; returns null or the mail. Exactly one recipient is allowed. */
export function buildReply(body, env = process.env) {
  const to = body?.to;
  const subject = singleLine(body?.subject, 200);
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (typeof to !== 'string' || to.length > 254 || !EMAIL.test(to) || !subject || !text || text.length > MAX_TEXT) return null;
  const hotel = env.INQUIRY_TO || 'haas@hotel-klima.com';
  return {
    from: { name: 'Hotel Klima', address: env.INQUIRY_FROM || env.SMTP_USER },
    to,
    bcc: hotel,
    replyTo: hotel,
    subject,
    text,
    headers: { 'X-Hotel-Klima-Inquiry': 'reply' },
  };
}

export async function handleReply(req, res, transportFactory = createTransport, env = process.env) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method' });
  }
  if (!env.HOTELMANAGER_KEY || !env.SMTP_USER || !env.SMTP_PASS) {
    return res.status(503).json({ ok: false, error: 'not-configured' });
  }
  if (!isAuthorized(req.headers.authorization, env.HOTELMANAGER_KEY)) {
    return res.status(401).json({ ok: false, error: 'key' });
  }

  const mail = req.body?.test === true ? undefined : buildReply(req.body, env);
  if (mail === null) return res.status(400).json({ ok: false, error: 'invalid' });

  let handedOver = false;
  try {
    const transport = transportFactory(env);
    // Signs in first: a failure up to here means that nothing was sent. The test stops after this.
    await transport.verify();
    if (mail) {
      handedOver = true;
      const info = await transport.sendMail(mail);
      // The mail server can refuse the guest but accept the copy for the hotel; that is not an error for nodemailer.
      if (info?.rejected?.some((address) => String(address).toLowerCase() !== mail.bcc.toLowerCase())) {
        return res.status(422).json({ ok: false, error: 'recipient' });
      }
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Reply could not be sent:', error?.message ?? error);
    // After a timeout or broken connection the server may already have accepted the mail.
    const uncertain = handedOver && ['ETIMEDOUT', 'ESOCKET', 'ECONNECTION'].includes(error?.code);
    return res.status(uncertain ? 504 : 502).json({ ok: false, error: 'send-failed' });
  }
}

export default function handler(req, res) {
  return handleReply(req, res);
}
