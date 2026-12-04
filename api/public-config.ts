import { getHublaCheckoutUrl, sendJson, type ApiRequest, type ApiResponse } from '../lib/http.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  sendJson(res, 200, {
    hublaCheckoutUrl: getHublaCheckoutUrl(),
  });
}
