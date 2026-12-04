import { buildClearSessionCookieHeader } from '../../lib/auth.js';
import { sendJson, type ApiRequest, type ApiResponse } from '../../lib/http.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  sendJson(
    res,
    200,
    { ok: true },
    { 'Set-Cookie': buildClearSessionCookieHeader() }
  );
}
