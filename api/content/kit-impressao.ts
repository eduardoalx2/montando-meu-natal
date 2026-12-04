import { getSessionFromCookies } from '../../lib/auth.js';
import { KIT_IMPRESSAO_HTML } from '../../lib/generated/protected-assets.js';
import { getHublaCheckoutUrl, sendHtml, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { renderProtectedPagePaywallHtml } from '../../lib/paywall-html.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.statusCode = 405;
    res.end('Method not allowed');
    return;
  }

  const session = await getSessionFromCookies(req);
  if (!session.hasAccess) {
    const paywallHtml = renderProtectedPagePaywallHtml({
      title: 'Pack de Tags e Cartões para Imprimir',
      subtitle:
        'Este material exclusivo faz parte do caderno completo Montando o meu Natal. Desbloqueie na Hubla ou entre com o e-mail usado na compra.',
      nextPath: '/kit-impressao.html',
      checkoutUrl: getHublaCheckoutUrl(),
      authenticated: session.authenticated,
      email: session.email,
    });
    sendHtml(res, 403, paywallHtml);
    return;
  }

  sendHtml(res, 200, KIT_IMPRESSAO_HTML);
}
