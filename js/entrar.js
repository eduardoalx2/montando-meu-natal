import {
  fetchPublicConfig,
  fetchSession,
  requestCode,
  sanitizeNextPath,
  verifyCode,
} from './auth-client.js';
import { showToast } from './storage.js';

const params = new URLSearchParams(window.location.search);
const nextPath = sanitizeNextPath(params.get('next'));
const targetTab = (params.get('tab') || '').trim();

let currentEmail = '';

function getRedirectDestination() {
  if (nextPath && nextPath !== '/') {
    return nextPath;
  }
  if (targetTab) {
    return `/?tab=${encodeURIComponent(targetTab)}`;
  }
  return '/';
}

function showError(message) {
  const errorEl = document.getElementById('login-error');
  if (!errorEl) return;
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function clearError() {
  const errorEl = document.getElementById('login-error');
  if (!errorEl) return;
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

function setStep(step) {
  const emailForm = document.getElementById('step-email-form');
  const codeForm = document.getElementById('step-code-form');
  const pill1 = document.getElementById('step-pill-1');
  const pill2 = document.getElementById('step-pill-2');
  const subtitle = document.getElementById('login-subtitle');

  if (step === 1) {
    emailForm?.classList.remove('hidden');
    codeForm?.classList.add('hidden');
    pill1?.classList.remove('bg-creme-dark', 'text-stone-500');
    pill1?.classList.add('bg-pinheiro', 'text-creme');
    pill2?.classList.remove('bg-pinheiro', 'text-creme');
    pill2?.classList.add('bg-creme-dark', 'text-stone-500');
    if (subtitle) {
      subtitle.textContent =
        'Informe o e-mail usado na sua compra da Hubla para receber um código de 6 dígitos.';
    }
  } else {
    emailForm?.classList.add('hidden');
    codeForm?.classList.remove('hidden');
    pill1?.classList.remove('bg-pinheiro', 'text-creme');
    pill1?.classList.add('bg-creme-dark', 'text-pinheiro');
    pill2?.classList.remove('bg-creme-dark', 'text-stone-500');
    pill2?.classList.add('bg-pinheiro', 'text-creme');
    if (subtitle) {
      subtitle.textContent =
        'Digite o código de 6 dígitos que enviamos para o seu e-mail.';
    }
  }
}

function updateDevCodeBanner(devCode) {
  const banner = document.getElementById('dev-code-banner');
  const valueEl = document.getElementById('dev-code-value');
  if (!banner || !valueEl) return;

  if (devCode) {
    valueEl.textContent = devCode;
    banner.classList.remove('hidden');
  } else {
    valueEl.textContent = '';
    banner.classList.add('hidden');
  }
}

async function hydrateCheckoutLink() {
  const link = document.getElementById('hubla-checkout-link');
  if (!link) return;
  const config = await fetchPublicConfig();
  link.setAttribute('href', config.hublaCheckoutUrl);
  if (/^https?:\/\//i.test(config.hublaCheckoutUrl)) {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  }
}

async function handleSendCode(email) {
  const sendBtn = document.getElementById('send-code-btn');
  const resendBtn = document.getElementById('resend-code-btn');
  if (sendBtn) sendBtn.disabled = true;
  if (resendBtn) resendBtn.disabled = true;

  try {
    const result = await requestCode(email);
    if (!result.ok) {
      showError(result.data?.error || 'Não foi possível enviar o código.');
      return false;
    }

    currentEmail = email;
    const confirmedEmailEl = document.getElementById('confirmed-email-label');
    if (confirmedEmailEl) {
      confirmedEmailEl.textContent = currentEmail;
    }

    updateDevCodeBanner(result.data?.devCode || '');
    setStep(2);
    const codeInput = document.getElementById('code-input');
    if (codeInput) {
      codeInput.value = '';
      codeInput.focus();
    }
    showToast(result.data?.message || 'Código enviado!', 'success');
    return true;
  } finally {
    if (sendBtn) sendBtn.disabled = false;
    if (resendBtn) resendBtn.disabled = false;
  }
}

async function init() {
  hydrateCheckoutLink();

  const session = await fetchSession();
  if (session.hasAccess) {
    window.location.replace(getRedirectDestination());
    return;
  }

  const emailForm = document.getElementById('step-email-form');
  const emailInput = document.getElementById('email-input');
  const codeForm = document.getElementById('step-code-form');
  const codeInput = document.getElementById('code-input');
  const changeEmailBtn = document.getElementById('change-email-btn');
  const resendBtn = document.getElementById('resend-code-btn');
  const fillDevCodeBtn = document.getElementById('fill-dev-code-btn');

  if (session.authenticated && !session.hasAccess && session.email) {
    if (emailInput) emailInput.value = session.email;
    showError(
      `Você está conectado(a) como ${session.email}, mas este e-mail não tem compra ativa na Hubla no momento.`
    );
  }

  emailInput?.addEventListener('input', clearError);
  codeInput?.addEventListener('input', () => {
    clearError();
    if (codeInput) {
      codeInput.value = codeInput.value.replace(/\D+/g, '').slice(0, 6);
    }
  });

  emailForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();
    const typed = (emailInput?.value || '').trim().toLowerCase();
    if (!typed) {
      showError('Informe o e-mail usado na compra da Hubla.');
      emailInput?.focus();
      return;
    }
    await handleSendCode(typed);
  });

  changeEmailBtn?.addEventListener('click', () => {
    clearError();
    updateDevCodeBanner('');
    setStep(1);
    emailInput?.focus();
  });

  resendBtn?.addEventListener('click', async () => {
    clearError();
    if (!currentEmail) {
      setStep(1);
      return;
    }
    await handleSendCode(currentEmail);
  });

  fillDevCodeBtn?.addEventListener('click', () => {
    const devCode = (document.getElementById('dev-code-value')?.textContent || '').trim();
    if (codeInput && devCode) {
      codeInput.value = devCode;
      codeInput.focus();
    }
  });

  codeForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();

    const code = (codeInput?.value || '').replace(/\D+/g, '');
    if (!/^\d{6}$/.test(code)) {
      showError('Digite os 6 números do código recebido.');
      codeInput?.focus();
      return;
    }

    const verifyBtn = document.getElementById('verify-code-btn');
    if (verifyBtn) verifyBtn.disabled = true;

    try {
      const result = await verifyCode(currentEmail, code);
      if (!result.ok) {
        showError(result.data?.error || 'Código inválido ou expirado.');
        return;
      }

      showToast('Acesso liberado! Abrindo seu caderno...', 'success');
      window.location.replace(getRedirectDestination());
    } finally {
      if (verifyBtn) verifyBtn.disabled = false;
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
