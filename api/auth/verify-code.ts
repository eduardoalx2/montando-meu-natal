import {
  buildSessionCookieHeader,
  checkEmailAccess,
  createSessionToken,
  isValidEmailFormat,
  OTP_MAX_ATTEMPTS,
  verifyOtpCodeHash,
} from '../../lib/auth.js';
import {
  InvalidJsonBodyError,
  PayloadTooLargeError,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from '../../lib/http.js';
import { deleteOtp, getOtp, normalizeEmail, setOtp } from '../../lib/storage.js';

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

  const email = normalizeEmail(typeof body.email === 'string' ? body.email : '');
  const code = (typeof body.code === 'string' ? body.code : '').replace(/\s+/g, '');

  if (!email || !isValidEmailFormat(email)) {
    sendJson(res, 400, { ok: false, error: 'Informe um e-mail válido.' });
    return;
  }

  if (!/^\d{6}$/.test(code)) {
    sendJson(res, 400, { ok: false, error: 'Digite o código numérico de 6 dígitos.' });
    return;
  }

  const otp = await getOtp(email);
  if (!otp) {
    sendJson(res, 400, {
      ok: false,
      error: 'Código não encontrado ou expirado. Solicite um novo código.',
    });
    return;
  }

  if (Date.now() > otp.expiresAt) {
    await deleteOtp(email);
    sendJson(res, 400, {
      ok: false,
      error: 'Este código expirou. Solicite um novo código para continuar.',
    });
    return;
  }

  if (otp.attempts >= OTP_MAX_ATTEMPTS) {
    await deleteOtp(email);
    sendJson(res, 429, {
      ok: false,
      error: 'Muitas tentativas incorretas. Solicite um novo código.',
    });
    return;
  }

  const isMatch = verifyOtpCodeHash(email, code, otp.codeHash);
  if (!isMatch) {
    const nextAttempts = otp.attempts + 1;
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      await deleteOtp(email);
      sendJson(res, 429, {
        ok: false,
        error: 'Muitas tentativas incorretas. Solicite um novo código.',
      });
      return;
    }

    const remainingTtl = Math.max(1, Math.ceil((otp.expiresAt - Date.now()) / 1000));
    await setOtp(
      {
        ...otp,
        attempts: nextAttempts,
      },
      remainingTtl
    );

    const remainingAttempts = OTP_MAX_ATTEMPTS - nextAttempts;
    sendJson(res, 401, {
      ok: false,
      error: `Código incorreto. Você ainda tem ${remainingAttempts} tentativa${remainingAttempts === 1 ? '' : 's'}.`,
    });
    return;
  }

  const access = await checkEmailAccess(email);
  if (!access.hasAccess) {
    await deleteOtp(email);
    sendJson(res, 403, {
      ok: false,
      error: 'Sua compra não está mais ativa para este e-mail.',
    });
    return;
  }

  await deleteOtp(email);

  const token = createSessionToken(email);
  const cookieHeader = buildSessionCookieHeader(token);

  sendJson(
    res,
    200,
    {
      ok: true,
      authenticated: true,
      hasAccess: true,
      email,
      name: access.name,
    },
    { 'Set-Cookie': cookieHeader }
  );
}
