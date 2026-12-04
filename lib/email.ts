import { isProduction } from './http.js';

export interface EmailSendResult {
  sent: boolean;
  devMode: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapEmailLayout(params: {
  preheader: string;
  badge: string;
  title: string;
  bodyHtml: string;
  footerNote: string;
}): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(params.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FDF8F5;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#292524;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FDF8F5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#FFFFFF;border-radius:24px;border:1px solid #EBD9C8;overflow:hidden;box-shadow:0 16px 40px rgba(27,67,50,0.08);">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#1B4332 0%,#D4A373 50%,#9B2226 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:32px 28px 20px;text-align:center;">
              <div style="display:inline-block;padding:6px 14px;border-radius:999px;background-color:#F3E9E2;color:#B07D4F;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">
                ${escapeHtml(params.badge)}
              </div>
              <h1 style="margin:16px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#1B4332;font-weight:700;">
                ${escapeHtml(params.title)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 28px;font-size:15px;line-height:1.65;color:#44403C;">
              ${params.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background-color:#F3E9E2;border-top:1px solid #EBD9C8;text-align:center;font-size:12px;line-height:1.5;color:#78716C;">
              <strong style="color:#1B4332;">Montando o meu Natal</strong><br />
              ${escapeHtml(params.footerNote)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  devLogLabel: string;
}): Promise<EmailSendResult> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.EMAIL_FROM || 'Montando o meu Natal <onboarding@resend.dev>').trim();

  if (!apiKey) {
    if (!isProduction()) {
      console.info(`[DEV EMAIL] ${params.devLogLabel}`);
      return { sent: false, devMode: true };
    }
    throw new Error('RESEND_API_KEY is not configured in production');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`Resend API HTTP ${response.status}: ${errorBody}`);
  }

  return { sent: true, devMode: false };
}

export async function sendOtpEmail(params: {
  to: string;
  code: string;
  name?: string | null;
}): Promise<EmailSendResult> {
  const firstName = params.name ? params.name.trim().split(/\s+/)[0] : '';
  const greeting = firstName ? `Olá, ${escapeHtml(firstName)}!` : 'Olá!';

  const html = wrapEmailLayout({
    preheader: `Seu código de acesso é ${params.code} (válido por 15 minutos).`,
    badge: 'Código de Acesso • 6 Dígitos',
    title: 'Entre no seu Caderno de Natal',
    bodyHtml: `
      <p style="margin:0 0 14px;">${greeting}</p>
      <p style="margin:0 0 18px;">Use o código numérico abaixo para confirmar seu e-mail e liberar todo o conteúdo de <strong style="color:#1B4332;">Montando o meu Natal</strong>:</p>
      <div style="margin:20px 0;padding:20px 16px;border-radius:18px;background-color:#FDF8F5;border:2px dashed #D4A373;text-align:center;">
        <span style="font-family:'SFMono-Regular',Consolas,monospace;font-size:34px;font-weight:800;letter-spacing:8px;color:#1B4332;">${escapeHtml(params.code)}</span>
      </div>
      <p style="margin:0 0 8px;font-size:13px;color:#57534E;">
        ⏳ Este código expira em <strong>15 minutos</strong> e pode ser usado apenas uma vez.
      </p>
      <p style="margin:0;font-size:13px;color:#78716C;">
        Se você não solicitou este código, pode ignorar este e-mail com segurança.
      </p>
    `,
    footerNote: 'Login seguro sem senha • Seus dados ficam protegidos.',
  });

  const text = `Olá${firstName ? `, ${firstName}` : ''}!\n\nSeu código de acesso ao Montando o meu Natal é: ${params.code}\n\nEle expira em 15 minutos.\n`;

  return sendViaResend({
    to: params.to,
    subject: `${params.code} é o seu código de acesso — Montando o meu Natal`,
    html,
    text,
    devLogLabel: `OTP para ${params.to}: ${params.code}`,
  });
}

export async function sendWelcomeEmail(params: {
  to: string;
  name?: string | null;
  appUrl: string;
}): Promise<EmailSendResult> {
  const firstName = params.name ? params.name.trim().split(/\s+/)[0] : '';
  const greeting = firstName ? `Seja bem-vindo(a), ${escapeHtml(firstName)}!` : 'Seja bem-vindo(a)!';
  const loginUrl = `${params.appUrl.replace(/\/+$/, '')}/entrar`;

  const html = wrapEmailLayout({
    preheader: 'Sua compra foi aprovada! Entre no app com seu e-mail sem precisar de senha.',
    badge: 'Compra Aprovada • Hubla',
    title: 'Seu Natal completo está liberado!',
    bodyHtml: `
      <p style="margin:0 0 14px;">${greeting}</p>
      <p style="margin:0 0 14px;">Recebemos a confirmação da sua compra na <strong>Hubla</strong>. Todo o conteúdo do caderno já está liberado para o e-mail <strong>${escapeHtml(params.to)}</strong>:</p>
      <ul style="margin:0 0 20px;padding-left:20px;color:#1B4332;">
        <li style="margin-bottom:6px;">Ceia Econômica &amp; Lista de Compras automática</li>
        <li style="margin-bottom:6px;">Decoração feita em casa com o que você já tem</li>
        <li style="margin-bottom:6px;">Amigo Secreto com sorteio e envio no WhatsApp</li>
        <li style="margin-bottom:6px;">Jogos em família, Clima &amp; Roteiro do dia 24</li>
        <li>Pack de Tags e Cartões para imprimir em casa</li>
      </ul>
      <div style="text-align:center;margin:24px 0 18px;">
        <a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:14px 26px;border-radius:14px;background-color:#9B2226;color:#FDF8F5;font-weight:700;font-size:15px;text-decoration:none;">
          Acessar meu Caderno de Natal →
        </a>
      </div>
      <p style="margin:0;font-size:13px;color:#57534E;">
        Você não precisa criar senha: ao tocar no botão acima, basta informar este mesmo e-mail para receber um código de 6 dígitos na hora.
      </p>
    `,
    footerNote: `Acesse quando quiser em ${loginUrl}`,
  });

  const text = `Olá${firstName ? `, ${firstName}` : ''}!\n\nSua compra na Hubla foi aprovada e seu acesso ao Montando o meu Natal já está liberado para ${params.to}.\n\nPara entrar sem senha, acesse: ${loginUrl}\n`;

  return sendViaResend({
    to: params.to,
    subject: '🎄 Acesso liberado! Bem-vindo(a) ao Montando o meu Natal',
    html,
    text,
    devLogLabel: `Boas-vindas para ${params.to} -> ${loginUrl}`,
  });
}
