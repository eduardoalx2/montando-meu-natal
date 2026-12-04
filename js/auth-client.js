export async function fetchSession() {
  try {
    const response = await fetch('/api/auth/session', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!response.ok) {
      return { authenticated: false, hasAccess: false, email: null, name: null };
    }
    const data = await response.json();
    return {
      authenticated: Boolean(data?.authenticated),
      hasAccess: Boolean(data?.hasAccess),
      email: typeof data?.email === 'string' ? data.email : null,
      name: typeof data?.name === 'string' ? data.name : null,
    };
  } catch {
    return { authenticated: false, hasAccess: false, email: null, name: null };
  }
}

export async function fetchPublicConfig() {
  try {
    const response = await fetch('/api/public-config', {
      method: 'GET',
      credentials: 'same-origin',
    });
    if (!response.ok) {
      return { hublaCheckoutUrl: '/vendas.html' };
    }
    const data = await response.json();
    const url = typeof data?.hublaCheckoutUrl === 'string' && data.hublaCheckoutUrl.trim()
      ? data.hublaCheckoutUrl.trim()
      : '/vendas.html';
    return { hublaCheckoutUrl: url };
  } catch {
    return { hublaCheckoutUrl: '/vendas.html' };
  }
}

export async function requestCode(email) {
  const response = await fetch('/api/auth/request-code', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export async function verifyCode(email, code) {
  const response = await fetch('/api/auth/verify-code', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export async function logout() {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
  });
  return response.ok;
}

export function sanitizeNextPath(raw) {
  if (!raw || typeof raw !== 'string') return '/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return '/';
  }
  return trimmed;
}
