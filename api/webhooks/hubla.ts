import crypto from 'node:crypto';
import {
  getAppUrl,
  getHeader,
  InvalidJsonBodyError,
  isProduction,
  PayloadTooLargeError,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../../lib/http.js';
import { timingSafeEqualStrings } from '../../lib/auth.js';
import { sendWelcomeEmail } from '../../lib/email.js';
import {
  appendWebhookLog,
  hasIdempotencyKey,
  normalizeEmail,
  setIdempotencyKey,
  upsertMember,
} from '../../lib/storage.js';

const GRANT_EVENTS = new Set([
  'invoice.payment_succeeded',
  'invoice.paid',
  'customer.member_added',
  'new_sale',
  'subscription.activated',
]);

const REVOKE_EVENTS = new Set([
  'customer.member_removed',
  'invoice.refunded',
  'subscription.deactivated',
  'subscription.expired',
]);

type UnknownRecord = Record<string, unknown>;

function asRecord(val: unknown): UnknownRecord | null {
  return val && typeof val === 'object' && !Array.isArray(val) ? (val as UnknownRecord) : null;
}

function asString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function extractNameFromPerson(person: UnknownRecord | null): string {
  if (!person) return '';
  const firstName = asString(person.firstName || person.first_name);
  const lastName = asString(person.lastName || person.last_name);
  const combined = [firstName, lastName].filter(Boolean).join(' ').trim();
  if (combined) return combined;
  return asString(person.name || person.fullName || person.full_name);
}

function extractBuyer(payload: UnknownRecord, event: UnknownRecord): { email: string; name: string } {
  const invoice = asRecord(event.invoice);
  const candidates: Array<UnknownRecord | null> = [
    asRecord(event.user),
    asRecord(event.customer),
    asRecord(event.payer),
    invoice ? asRecord(invoice.payer) : null,
    asRecord(payload.user),
    asRecord(payload.customer),
    asRecord(payload.payer),
  ];

  let email = '';
  let name = '';

  for (const person of candidates) {
    if (!person) continue;
    const candidateEmail = asString(person.email);
    const candidateName = extractNameFromPerson(person);
    if (!email && candidateEmail) {
      email = normalizeEmail(candidateEmail);
      if (candidateName) {
        name = candidateName;
      }
    } else if (!name && candidateName) {
      name = candidateName;
    }
    if (email && name) break;
  }

  return { email, name };
}

function extractProductIds(payload: UnknownRecord, event: UnknownRecord): string[] {
  const ids = new Set<string>();
  const add = (v: unknown) => {
    const s = asString(v);
    if (s) ids.add(s);
  };

  add(asRecord(event.product)?.id);
  add(event.productId);
  add(asRecord(event.offer)?.productId);
  add(asRecord(event.invoice)?.productId);
  add(asRecord(payload.product)?.id);
  add(payload.productId);

  if (Array.isArray(event.products)) {
    for (const item of event.products) {
      const rec = asRecord(item);
      if (rec) {
        add(rec.id);
        add(rec.productId);
      }
    }
  }

  if (Array.isArray(payload.products)) {
    for (const item of payload.products) {
      const rec = asRecord(item);
      if (rec) {
        add(rec.id);
        add(rec.productId);
      }
    }
  }

  return Array.from(ids);
}

async function safeAppendLog(entry: Parameters<typeof appendWebhookLog>[0]): Promise<void> {
  try {
    await appendWebhookLog(entry);
  } catch (err) {
    console.error('[Hubla Webhook] Failed to write log:', err);
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const configuredToken = (process.env.HUBLA_WEBHOOK_TOKEN || '').trim();
  if (!configuredToken && isProduction()) {
    sendJson(res, 500, { ok: false, error: 'HUBLA_WEBHOOK_TOKEN is not configured' });
    return;
  }

  const expectedToken = configuredToken || 'dev-hubla-token';
  const providedToken = (getHeader(req, 'x-hubla-token') || '').trim();

  if (!providedToken || !timingSafeEqualStrings(providedToken, expectedToken)) {
    await safeAppendLog({
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      eventType: 'unknown',
      email: null,
      productId: '',
      action: 'error',
      status: 401,
      detail: 'Invalid or missing x-hubla-token',
    });
    sendJson(res, 401, { ok: false, error: 'Unauthorized' });
    return;
  }

  const idempotencyKey = (getHeader(req, 'x-hubla-idempotency') || '').trim();
  if (idempotencyKey && (await hasIdempotencyKey(idempotencyKey))) {
    await safeAppendLog({
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      eventType: 'duplicate',
      email: null,
      productId: '',
      action: 'duplicate',
      status: 200,
      idempotencyKey,
    });
    sendJson(res, 200, { ok: true, duplicate: true });
    return;
  }

  let payload: UnknownRecord;
  try {
    const parsed = await readJsonBody<unknown>(req);
    const rec = asRecord(parsed);
    if (!rec) {
      sendJson(res, 400, { ok: false, error: 'Payload must be a JSON object' });
      return;
    }
    payload = rec;
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      sendJson(res, 413, { ok: false, error: err.message });
      return;
    }
    if (err instanceof InvalidJsonBodyError) {
      sendJson(res, 400, { ok: false, error: err.message });
      return;
    }
    sendJson(res, 400, { ok: false, error: 'Invalid request body' });
    return;
  }

  const event = asRecord(payload.event) || payload;
  const eventType = asString(payload.type) || asString(event.type);
  const { email, name } = extractBuyer(payload, event);
  const productIds = extractProductIds(payload, event);
  const primaryProductId = productIds[0] || '';

  const configuredProductId = (process.env.HUBLA_PRODUCT_ID || '').trim();
  if (configuredProductId && !productIds.includes(configuredProductId)) {
    if (idempotencyKey) {
      await setIdempotencyKey(idempotencyKey);
    }
    await safeAppendLog({
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      eventType,
      email: email || null,
      productId: primaryProductId,
      action: 'ignored',
      status: 200,
      idempotencyKey: idempotencyKey || undefined,
      detail: `Product ${primaryProductId || '(none)'} does not match HUBLA_PRODUCT_ID`,
    });
    sendJson(res, 200, { ok: true, ignored: true });
    return;
  }

  if (GRANT_EVENTS.has(eventType)) {
    if (!email) {
      sendJson(res, 400, { ok: false, error: 'Buyer email not found in payload' });
      return;
    }

    await upsertMember({
      email,
      name,
      status: 'active',
      productId: primaryProductId,
      lastEvent: eventType,
    });

    if (idempotencyKey) {
      await setIdempotencyKey(idempotencyKey);
    }

    await safeAppendLog({
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      eventType,
      email,
      productId: primaryProductId,
      action: 'granted',
      status: 200,
      idempotencyKey: idempotencyKey || undefined,
    });

    try {
      await sendWelcomeEmail({
        to: email,
        name: name || null,
        appUrl: getAppUrl(req),
      });
    } catch (err) {
      // Never break webhook 200 response if email fails
      console.error('[Hubla Webhook] Welcome email failed:', err);
    }

    sendJson(res, 200, { ok: true, action: 'granted', email, eventType });
    return;
  }

  if (REVOKE_EVENTS.has(eventType)) {
    if (!email) {
      sendJson(res, 400, { ok: false, error: 'Buyer email not found in payload' });
      return;
    }

    await upsertMember({
      email,
      name,
      status: 'revoked',
      productId: primaryProductId,
      lastEvent: eventType,
    });

    if (idempotencyKey) {
      await setIdempotencyKey(idempotencyKey);
    }

    await safeAppendLog({
      id: crypto.randomUUID(),
      receivedAt: new Date().toISOString(),
      eventType,
      email,
      productId: primaryProductId,
      action: 'revoked',
      status: 200,
      idempotencyKey: idempotencyKey || undefined,
    });

    sendJson(res, 200, { ok: true, action: 'revoked', email, eventType });
    return;
  }

  if (idempotencyKey) {
    await setIdempotencyKey(idempotencyKey);
  }

  await safeAppendLog({
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    eventType: eventType || 'unknown',
    email: email || null,
    productId: primaryProductId,
    action: 'ignored',
    status: 200,
    idempotencyKey: idempotencyKey || undefined,
    detail: 'Unhandled event type',
  });

  sendJson(res, 200, { ok: true, ignored: true, eventType });
}
