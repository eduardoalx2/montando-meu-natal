import type { IncomingMessage, ServerResponse } from 'node:http';

export type ApiRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
};

export type ApiResponse = ServerResponse;

export class InvalidJsonBodyError extends Error {
  constructor(message = 'Invalid JSON payload') {
    super(message);
    this.name = 'InvalidJsonBodyError';
  }
}

export class PayloadTooLargeError extends Error {
  constructor(message = 'Request body too large') {
    super(message);
    this.name = 'PayloadTooLargeError';
  }
}

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function getHeader(req: ApiRequest, name: string): string | undefined {
  const lower = name.toLowerCase();
  const value = req.headers[lower];
  if (Array.isArray(value)) {
    return value[0];
  }
  return typeof value === 'string' ? value : undefined;
}

export function getQueryParam(req: ApiRequest, name: string): string | undefined {
  if (req.query && req.query[name] !== undefined) {
    const val = req.query[name];
    return Array.isArray(val) ? val[0] : val;
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const val = url.searchParams.get(name);
    return val ?? undefined;
  } catch {
    return undefined;
  }
}

export async function readJsonBody<T = Record<string, unknown>>(req: ApiRequest): Promise<T> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (!req.body.trim()) return {} as T;
      try {
        return JSON.parse(req.body) as T;
      } catch {
        throw new InvalidJsonBodyError();
      }
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8');
      if (!text.trim()) return {} as T;
      try {
        return JSON.parse(text) as T;
      } catch {
        throw new InvalidJsonBodyError();
      }
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return req.body as T;
    }
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) {
    return {} as T;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new InvalidJsonBodyError();
  }
}

export function sendJson(
  res: ApiResponse,
  status: number,
  payload: unknown,
  extraHeaders?: Record<string, string | string[]>
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, private');
  if (extraHeaders) {
    for (const [key, val] of Object.entries(extraHeaders)) {
      res.setHeader(key, val);
    }
  }
  res.end(JSON.stringify(payload));
}

export function sendHtml(
  res: ApiResponse,
  status: number,
  html: string,
  extraHeaders?: Record<string, string | string[]>
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, private');
  if (extraHeaders) {
    for (const [key, val] of Object.entries(extraHeaders)) {
      res.setHeader(key, val);
    }
  }
  res.end(html);
}

export function sendJs(
  res: ApiResponse,
  status: number,
  code: string,
  extraHeaders?: Record<string, string | string[]>
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, private');
  if (extraHeaders) {
    for (const [key, val] of Object.entries(extraHeaders)) {
      res.setHeader(key, val);
    }
  }
  res.end(code);
}

export function getHublaCheckoutUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_HUBLA_CHECKOUT_URL ||
    process.env.PUBLIC_HUBLA_CHECKOUT_URL ||
    '';
  const trimmed = configured.trim();
  return trimmed || '/vendas.html';
}

export function getAppUrl(req?: ApiRequest): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    return configured;
  }
  if (req) {
    const proto = (getHeader(req, 'x-forwarded-proto') || 'http').split(',')[0].trim();
    const host = (getHeader(req, 'x-forwarded-host') || getHeader(req, 'host') || '').split(',')[0].trim();
    if (host) {
      return `${proto}://${host}`;
    }
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}
