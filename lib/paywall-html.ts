function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderProtectedPagePaywallHtml(params: {
  title: string;
  subtitle: string;
  nextPath: string;
  checkoutUrl: string;
  authenticated: boolean;
  email: string | null;
}): string {
  const loginHref = `/entrar?next=${encodeURIComponent(params.nextPath)}`;
  const isExternalCheckout = /^https?:\/\//i.test(params.checkoutUrl);
  const checkoutTarget = isExternalCheckout ? ' target="_blank" rel="noopener noreferrer"' : '';

  const statusNotice =
    params.authenticated && params.email
      ? `<div class="notice">
          Você entrou com <strong>${escapeHtml(params.email)}</strong>, mas este e-mail não possui compra ativa na Hubla no momento (ou o acesso foi reembolsado/cancelado).
        </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(params.title)} — Conteúdo Exclusivo</title>
  <link rel="icon" type="image/svg+xml" href="/assets/icon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background-color: #FDF8F5;
      background-image: radial-gradient(rgba(212, 163, 115, 0.16) 1px, transparent 1px);
      background-size: 22px 22px;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      color: #292524;
    }
    .card {
      position: relative;
      width: 100%;
      max-width: 460px;
      background: #FFFFFF;
      border: 1px solid rgba(212, 163, 115, 0.45);
      border-radius: 24px;
      padding: 32px 26px 28px;
      box-shadow: 0 20px 50px rgba(27, 67, 50, 0.10);
      overflow: hidden;
      text-align: center;
    }
    .ribbon {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: linear-gradient(90deg, #1B4332 0%, #D4A373 50%, #9B2226 100%);
    }
    .icon-box {
      width: 60px;
      height: 60px;
      margin: 0 auto 14px;
      border-radius: 18px;
      background: #1B4332;
      color: #D4A373;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 18px rgba(27, 67, 50, 0.18);
    }
    .badge {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      background: #F3E9E2;
      color: #B07D4F;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    h1 {
      margin: 12px 0 8px;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 26px;
      line-height: 1.2;
      color: #1B4332;
    }
    p {
      margin: 0 auto;
      max-width: 38ch;
      font-size: 14px;
      line-height: 1.6;
      color: #57534E;
    }
    .notice {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: 14px;
      background: #FEF2F2;
      border: 1px solid #FECACA;
      color: #9B2226;
      font-size: 13px;
      line-height: 1.5;
      text-align: left;
    }
    .actions {
      margin-top: 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 14px 18px;
      border-radius: 14px;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      transition: transform 0.12s ease, background-color 0.15s ease;
    }
    .btn:active { transform: scale(0.99); }
    .btn-primary {
      background: #9B2226;
      color: #FDF8F5;
      box-shadow: 0 10px 24px rgba(155, 34, 38, 0.22);
    }
    .btn-primary:hover { background: #AE2012; }
    .btn-secondary {
      background: #1B4332;
      color: #FDF8F5;
    }
    .btn-secondary:hover { background: #2D6A4F; }
    .back-link {
      display: inline-block;
      margin-top: 18px;
      font-size: 13px;
      font-weight: 600;
      color: #1B4332;
      text-decoration: none;
    }
    .back-link:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main class="card">
    <div class="ribbon"></div>
    <div class="icon-box" aria-hidden="true">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
    </div>
    <span class="badge">Conteúdo Exclusivo de Compradores</span>
    <h1>${escapeHtml(params.title)}</h1>
    <p>${escapeHtml(params.subtitle)}</p>
    ${statusNotice}
    <div class="actions">
      <a class="btn btn-primary" href="${escapeHtml(params.checkoutUrl)}"${checkoutTarget}>
        Desbloquear na Hubla
      </a>
      <a class="btn btn-secondary" href="${escapeHtml(loginHref)}">
        Já comprei! Entrar com e-mail
      </a>
    </div>
    <a class="back-link" href="/">← Voltar para a amostra gratuita do caderno</a>
  </main>
</body>
</html>`;
}
