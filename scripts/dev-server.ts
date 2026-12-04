import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ApiRequest, ApiResponse } from '../lib/http.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function loadEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, '.env'));
loadEnvFile(path.join(ROOT_DIR, '.env.local'));

import hublaWebhookHandler from '../api/webhooks/hubla.js';
import requestCodeHandler from '../api/auth/request-code.js';
import verifyCodeHandler from '../api/auth/verify-code.js';
import logoutHandler from '../api/auth/logout.js';
import sessionHandler from '../api/auth/session.js';
import publicConfigHandler from '../api/public-config.js';
import contentModuleHandler from '../api/content/module.js';
import kitImpressaoHandler from '../api/content/kit-impressao.js';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const API_ROUTES: Record<string, (req: ApiRequest, res: ApiResponse) => Promise<void>> = {
  '/api/webhooks/hubla': hublaWebhookHandler,
  '/api/auth/request-code': requestCodeHandler,
  '/api/auth/verify-code': verifyCodeHandler,
  '/api/auth/logout': logoutHandler,
  '/api/auth/session': sessionHandler,
  '/api/public-config': publicConfigHandler,
  '/api/content/module': contentModuleHandler,
  '/api/content/kit-impressao': kitImpressaoHandler,
  '/kit-impressao': kitImpressaoHandler,
  '/kit-impressao.html': kitImpressaoHandler,
};

async function serveStatic(pathname: string, res: http.ServerResponse): Promise<void> {
  let relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  if (relPath === 'entrar') {
    relPath = 'entrar.html';
  }

  const candidate = path.resolve(DIST_DIR, relPath);
  if (!candidate.startsWith(DIST_DIR + path.sep) && candidate !== DIST_DIR) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fsp.stat(candidate);
    if (!stat.isFile()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    const ext = path.extname(candidate).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fsp.readFile(candidate);
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-cache');
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end('Not found');
  }
}

const port = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${port}`);
  const handler = API_ROUTES[url.pathname];

  if (handler) {
    try {
      await handler(req as ApiRequest, res as ApiResponse);
    } catch (err) {
      console.error(`[dev-server] Error in ${url.pathname}:`, err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ ok: false, error: 'Internal server error' }));
      }
    }
    return;
  }

  await serveStatic(url.pathname, res);
});

server.listen(port, () => {
  console.log(`[dev-server] Montando o meu Natal rodando em http://localhost:${port}`);
});
