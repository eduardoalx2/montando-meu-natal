import { getSessionFromCookies } from '../../lib/auth.js';
import {
  PROTECTED_MODULES,
  PROTECTED_TABS,
  type ProtectedTab,
} from '../../lib/generated/protected-assets.js';
import { getQueryParam, sendJs, sendJson, type ApiRequest, type ApiResponse } from '../../lib/http.js';

function isProtectedTab(value: string): value is ProtectedTab {
  return (PROTECTED_TABS as readonly string[]).includes(value);
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const name = (getQueryParam(req, 'name') || '').trim();
  if (!isProtectedTab(name)) {
    sendJson(res, 400, { ok: false, error: 'Invalid protected module name' });
    return;
  }

  const session = await getSessionFromCookies(req);
  if (!session.hasAccess) {
    sendJson(res, 403, {
      ok: false,
      error: 'access_required',
      authenticated: session.authenticated,
      email: session.email,
    });
    return;
  }

  sendJs(res, 200, PROTECTED_MODULES[name]);
}
