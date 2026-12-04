import {
  checkEmailAccess,
  generateOtpCode,
  hashOtpCode,
  isValidEmailFormat,
  OTP_TTL_SECONDS,
} from '../../lib/auth.js';
import { sendOtpEmail } from '../../lib/email.js';
import {
  InvalidJsonBodyError,
  PayloadTooLargeError,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../../lib/http.js';
import { normalizeEmail, setOtp } from '../../lib/storage.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody<Record<string, unknown>>(req);
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      sendJson(res, 413, { ok: false, error: err.message });
      return;
    }
    if (err instanceof InvalidJsonBodyError) {
      sendJson(res, 400, { ok: false, error: err.message });
      return;
    }
    sendJson(res, 400, { ok: false, error: 'Invalid request body' });
    return;
  }

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const email = normalizeEmail(rawEmail);

  if (!email || !isValidEmailFormat(email)) {
    sendJson(res, 400, {
      ok: false,
      error: 'Informe um e-mail válido para continuar.',
    });
    return;
  }

  const access = await checkEmailAccess(email);
  if (!access.hasAccess) {
    const message =
      access.memberStatus === 'revoked'
        ? 'O acesso para este e-mail foi cancelado ou reembolsado na Hubla.'
        : 'Não encontramos uma compra ativa para este e-mail na Hubla. Confira o e-mail usado na compra ou desbloqueie seu acesso.';

    sendJson(res, 403, {
      ok: false,
      error: message,
    });
    return;
  }

  const code = generateOtpCode();
  const codeHash = hashOtpCode(email, code);

  await setOtp(
    {
      email,
      codeHash,
      expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
      attempts: 0,
    },
    OTP_TTL_SECONDS
  );

  try {
    const emailResult = await sendOtpEmail({
      to: email,
      code,
      name: access.name,
    });

    sendJson(res, 200, {
      ok: true,
      message: emailResult.devMode
        ? 'Código gerado em modo de desenvolvimento local.'
        : 'Enviamos um código de 6 dígitos para o seu e-mail.',
      ...(emailResult.devMode ? { devCode: code } : {}),
    });
  } catch (err) {
    console.error('[Auth] Failed to send OTP email:', err);
    sendJson(res, 502, {
      ok: false,
      error: 'Não foi possível enviar o e-mail agora. Tente novamente em instantes.',
    });
  }
}
