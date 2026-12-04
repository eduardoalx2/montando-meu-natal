import crypto from 'node:crypto';
import { isProduction, getHeader, type ApiRequest } from './http.js';
import { getMember, normalizeEmail } from './storage.js';

export const SESSION_COOKIE_NAME = 'meu_natal_session';
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
export const OTP_TTL_SECONDS = 15 * 60; // 15 minutes
export const OTP_MAX_ATTEMPTS = 5;

const DEV_FALLBACK_AUTH_SECRET = 'dev-meu-natal-auth-secret-local-only';

export interface SessionPayload {
  email: string;
  iat: number;
  exp: number;
}

export interface SessionStatus {
  authenticated: boolean;
  hasAccess: boolean;
  email: string | null;
  name: string | null;
}

export interface AccessCheckResult {
  hasAccess: boolean;
  name: string | null;
  source: 'admin' | 'dev-test' | 'member' | 'none';
  memberStatus?: 'active' | 'revoked';
}

export function getAuthSecret(): string {
  const secret = (process.env.AUTH_SECRET || '').trim();
  if (secret) return secret;
  if (!isProduction()) {
    return DEV_FALLBACK_AUTH_SECRET;
  }
  throw new Error('AUTH_SECRET is not configured in production');
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Still perform a fixed-cost comparison to avoid leaking length subtly
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isValidEmailFormat(email: string): boolean {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) && normalized.length <= 254;
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(email: string, code: string): string {
  const normalized = normalizeEmail(email);
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(`otp:${normalized}:${code.trim()}`)
    .digest('hex');
}

export function verifyOtpCodeHash(email: string, code: string, expectedHash: string): boolean {
  const computed = hashOtpCode(email, code);
  return timingSafeEqualStrings(computed, expectedHash);
}

function signTokenPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');
}

export function createSessionToken(email: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    email: normalizeEmail(email),
    iat: now,
    exp: now + SESSION_TTL_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signTokenPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  try {
    const expectedSig = signTokenPayload(encoded);
    if (!timingSafeEqualStrings(signature, expectedSig)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (
      !parsed ||
      typeof parsed.email !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.iat !== 'number'
    ) {
      return null;
    }

    if (Date.now() >= parsed.exp) {
      return null;
    }

    return {
      email: normalizeEmail(parsed.email),
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }
  return cookies;
}

function shouldUseSecureCookie(): boolean {
  return isProduction() || process.env.VERCEL === '1';
}

export function buildSessionCookieHeader(token: string): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (shouldUseSecureCookie()) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function buildClearSessionCookieHeader(): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (shouldUseSecureCookie()) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function getAdminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((item) => normalizeEmail(item))
      .filter(Boolean)
  );
}

export async function checkEmailAccess(email: string): Promise<AccessCheckResult> {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return { hasAccess: false, name: null, source: 'none' };
  }

  if (getAdminEmails().has(normalized)) {
    return {
      hasAccess: true,
      name: 'Administrador',
      source: 'admin',
    };
  }

  if (!isProduction()) {
    const devTestEmail = normalizeEmail(process.env.DEV_TEST_EMAIL || 'teste@app.com');
    if (devTestEmail && normalized === devTestEmail) {
      return {
        hasAccess: true,
        name: 'Conta de Teste (Dev)',
        source: 'dev-test',
      };
    }
  }

  const member = await getMember(normalized);
  if (!member) {
    return { hasAccess: false, name: null, source: 'none' };
  }

  return {
    hasAccess: member.status === 'active',
    name: member.name || null,
    source: 'member',
    memberStatus: member.status,
  };
}

export async function getSessionFromCookies(req: ApiRequest): Promise<SessionStatus> {
  try {
    const cookies = parseCookies(getHeader(req, 'cookie'));
    const token = cookies[SESSION_COOKIE_NAME];
    if (!token) {
      return { authenticated: false, hasAccess: false, email: null, name: null };
    }

    const payload = verifySessionToken(token);
    if (!payload) {
      return { authenticated: false, hasAccess: false, email: null, name: null };
    }

    // Real-time check against storage/admins so refunds revoke access immediately
    const access = await checkEmailAccess(payload.email);
    return {
      authenticated: true,
      hasAccess: access.hasAccess,
      email: payload.email,
      name: access.name,
    };
  } catch {
    return { authenticated: false, hasAccess: false, email: null, name: null };
  }
}
