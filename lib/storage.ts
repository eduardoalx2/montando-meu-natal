import fs from 'node:fs/promises';
import path from 'node:path';

export interface MemberRecord {
  email: string;
  name: string;
  status: 'active' | 'revoked';
  productId: string;
  lastEvent: string;
  createdAt: string;
  updatedAt: string;
}

export interface OtpRecord {
  email: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

export interface WebhookLogEntry {
  id: string;
  receivedAt: string;
  eventType: string;
  email: string | null;
  productId: string;
  action: 'granted' | 'revoked' | 'ignored' | 'duplicate' | 'error';
  status: number;
  idempotencyKey?: string;
  detail?: string;
}

interface LocalKvItem {
  value: string;
  expiresAt: number | null;
}

interface LocalStoreData {
  kv: Record<string, LocalKvItem>;
  lists: Record<string, string[]>;
}

const globalForStore = globalThis as typeof globalThis & {
  __meuNatalLocalStore?: LocalStoreData;
  __meuNatalFsReadOnly?: boolean;
  __meuNatalWriteChain?: Promise<void>;
};

const STORE_FILE_PATH = path.join(process.cwd(), '.data', 'store.json');
const MAX_WEBHOOK_LOGS = 50;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function getRedisConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

interface UpstashPipelineResultItem {
  result?: unknown;
  error?: string;
}

async function runRedisPipeline(commands: Array<Array<string | number>>): Promise<unknown[]> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error('Redis configuration is missing');
  }

  const response = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(`Upstash Redis pipeline HTTP ${response.status}: ${bodyText}`);
  }

  const parsed = (await response.json()) as UpstashPipelineResultItem[];
  if (!Array.isArray(parsed)) {
    throw new Error('Unexpected response from Upstash Redis pipeline');
  }

  return parsed.map((item) => {
    if (item && typeof item === 'object' && item.error) {
      throw new Error(`Upstash Redis error: ${item.error}`);
    }
    return item?.result ?? null;
  });
}

function getMemoryStore(): LocalStoreData {
  if (!globalForStore.__meuNatalLocalStore) {
    globalForStore.__meuNatalLocalStore = { kv: {}, lists: {} };
  }
  return globalForStore.__meuNatalLocalStore;
}

async function loadLocalStore(): Promise<LocalStoreData> {
  const mem = getMemoryStore();
  if (globalForStore.__meuNatalFsReadOnly) {
    return mem;
  }

  try {
    const raw = await fs.readFile(STORE_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    const hydrated: LocalStoreData = {
      kv: parsed && typeof parsed.kv === 'object' && parsed.kv !== null ? parsed.kv : {},
      lists: parsed && typeof parsed.lists === 'object' && parsed.lists !== null ? parsed.lists : {},
    };
    globalForStore.__meuNatalLocalStore = hydrated;
    return hydrated;
  } catch (err) {
    const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
    if (code === 'ENOENT') {
      return mem;
    }
    if (code === 'EROFS' || code === 'EACCES' || code === 'EPERM') {
      globalForStore.__meuNatalFsReadOnly = true;
    }
    return mem;
  }
}

async function persistLocalStore(store: LocalStoreData): Promise<void> {
  globalForStore.__meuNatalLocalStore = store;
  if (globalForStore.__meuNatalFsReadOnly) {
    return;
  }

  const prev = globalForStore.__meuNatalWriteChain || Promise.resolve();
  const next = prev
    .catch(() => undefined)
    .then(async () => {
      try {
        await fs.mkdir(path.dirname(STORE_FILE_PATH), { recursive: true });
        await fs.writeFile(STORE_FILE_PATH, JSON.stringify(store, null, 2), 'utf8');
      } catch (err) {
        const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
        if (code === 'EROFS' || code === 'EACCES' || code === 'EPERM') {
          globalForStore.__meuNatalFsReadOnly = true;
        }
      }
    });

  globalForStore.__meuNatalWriteChain = next;
  await next;
}

function purgeExpiredKey(store: LocalStoreData, key: string): void {
  const item = store.kv[key];
  if (!item) return;
  if (item.expiresAt !== null && Date.now() >= item.expiresAt) {
    delete store.kv[key];
  }
}

async function kvGet(key: string): Promise<string | null> {
  if (getRedisConfig()) {
    const [result] = await runRedisPipeline([['GET', key]]);
    return typeof result === 'string' ? result : null;
  }

  const store = await loadLocalStore();
  purgeExpiredKey(store, key);
  const entry = store.kv[key];
  return entry ? entry.value : null;
}

async function kvSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
  if (getRedisConfig()) {
    if (ttlSeconds && ttlSeconds > 0) {
      await runRedisPipeline([['SET', key, value, 'EX', Math.ceil(ttlSeconds)]]);
    } else {
      await runRedisPipeline([['SET', key, value]]);
    }
    return;
  }

  const store = await loadLocalStore();
  store.kv[key] = {
    value,
    expiresAt: ttlSeconds && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null,
  };
  await persistLocalStore(store);
}

async function kvDelete(key: string): Promise<void> {
  if (getRedisConfig()) {
    await runRedisPipeline([['DEL', key]]);
    return;
  }

  const store = await loadLocalStore();
  if (key in store.kv) {
    delete store.kv[key];
    await persistLocalStore(store);
  }
}

async function listPrependCapped(key: string, value: string, maxLen: number): Promise<void> {
  if (getRedisConfig()) {
    await runRedisPipeline([
      ['LPUSH', key, value],
      ['LTRIM', key, 0, maxLen - 1],
    ]);
    return;
  }

  const store = await loadLocalStore();
  const current = Array.isArray(store.lists[key]) ? store.lists[key] : [];
  store.lists[key] = [value, ...current].slice(0, maxLen);
  await persistLocalStore(store);
}

async function listReadAll(key: string, maxLen: number): Promise<string[]> {
  if (getRedisConfig()) {
    const [result] = await runRedisPipeline([['LRANGE', key, 0, maxLen - 1]]);
    return Array.isArray(result) ? result.filter((v): v is string => typeof v === 'string') : [];
  }

  const store = await loadLocalStore();
  const current = Array.isArray(store.lists[key]) ? store.lists[key] : [];
  return current.slice(0, maxLen);
}

// ============================================================================
// Domain Helpers
// ============================================================================

export async function getMember(email: string): Promise<MemberRecord | null> {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  const raw = await kvGet(`member:${normalized}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MemberRecord;
  } catch {
    return null;
  }
}

export async function upsertMember(input: {
  email: string;
  name?: string;
  status: 'active' | 'revoked';
  productId?: string;
  lastEvent: string;
}): Promise<MemberRecord> {
  const normalized = normalizeEmail(input.email);
  const existing = await getMember(normalized);
  const now = new Date().toISOString();

  const record: MemberRecord = {
    email: normalized,
    name: (input.name || '').trim() || existing?.name || '',
    status: input.status,
    productId: (input.productId || '').trim() || existing?.productId || '',
    lastEvent: input.lastEvent,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  await kvSet(`member:${normalized}`, JSON.stringify(record));
  return record;
}

export async function setOtp(record: OtpRecord, ttlSeconds = 15 * 60): Promise<void> {
  const normalized = normalizeEmail(record.email);
  await kvSet(`otp:${normalized}`, JSON.stringify({ ...record, email: normalized }), ttlSeconds);
}

export async function getOtp(email: string): Promise<OtpRecord | null> {
  const normalized = normalizeEmail(email);
  const raw = await kvGet(`otp:${normalized}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OtpRecord;
  } catch {
    return null;
  }
}

export async function deleteOtp(email: string): Promise<void> {
  const normalized = normalizeEmail(email);
  await kvDelete(`otp:${normalized}`);
}

export async function hasIdempotencyKey(key: string): Promise<boolean> {
  const trimmed = key.trim();
  if (!trimmed) return false;
  const existing = await kvGet(`idemp:${trimmed}`);
  return existing !== null;
}

export async function setIdempotencyKey(key: string, ttlSeconds = 7 * 24 * 60 * 60): Promise<void> {
  const trimmed = key.trim();
  if (!trimmed) return;
  await kvSet(`idemp:${trimmed}`, '1', ttlSeconds);
}

export async function appendWebhookLog(entry: WebhookLogEntry): Promise<void> {
  await listPrependCapped('webhook_logs', JSON.stringify(entry), MAX_WEBHOOK_LOGS);
}

export async function getWebhookLogs(): Promise<WebhookLogEntry[]> {
  const items = await listReadAll('webhook_logs', MAX_WEBHOOK_LOGS);
  const parsed: WebhookLogEntry[] = [];
  for (const item of items) {
    try {
      parsed.push(JSON.parse(item) as WebhookLogEntry);
    } catch {
      // Ignore malformed log line
    }
  }
  return parsed;
}
