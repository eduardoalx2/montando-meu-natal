import { getState, setState, showToast, escapeHtml } from './storage.js';
import { fetchPublicConfig, fetchSession, logout } from './auth-client.js';

const DEFAULT_TAB = 'roteiro';
const FREE_TABS = new Set(['roteiro']);
const PROTECTED_TABS = new Set(['ceia', 'decor', 'amigo', 'jogos', 'clima']);

const TAB_PAYWALL_META = {
  ceia: {
    title: 'Ceia Econômica & Lista de Compras',
    description:
      'Acesse 8 receitas natalinas econômicas passo a passo, ajuste automático de porções e lista de compras organizada por corredor.',
  },
  decor: {
    title: 'Decoração de Natal Econômica',
    description:
      'Desbloqueie ideias criativas custo zero com o que você já tem em casa e checklist prático de montagem.',
  },
  amigo: {
    title: 'Amigo Secreto sem Complicação',
    description:
      'Organize os participantes, gere o sorteio automático sem ninguém se tirar e envie o resultado direto no WhatsApp.',
  },
  jogos: {
    title: 'Jogos & Brincadeiras em Família',
    description:
      'Mímica natalina com cronômetro, Quiz interativo, Quem Sou Eu, Caça ao Tesouro e Rouba-Monte prontos para a noite do dia 24.',
  },
  clima: {
    title: 'Clima de Natal, Som & Brinde',
    description:
      'Playlists selecionadas, guia de iluminação aconchegante, dinâmica da gratidão e roteiros de brinde emocionantes.',
  },
};

const moduleCache = new Map();
let navigationToken = 0;
let currentTab = DEFAULT_TAB;
let currentSession = { authenticated: false, hasAccess: false, email: null, name: null };
let publicConfig = { hublaCheckoutUrl: '/vendas.html' };

function isValidTab(tabId) {
  return FREE_TABS.has(tabId) || PROTECTED_TABS.has(tabId);
}

function updateBottomNav(activeTab) {
  const buttons = document.querySelectorAll('[data-tab]');
  buttons.forEach((btn) => {
    const tabId = btn.dataset.tab;
    const isActive = tabId === activeTab;
    if (isActive) {
      btn.setAttribute('aria-current', 'page');
      btn.classList.remove('text-stone-500');
      btn.classList.add('text-pinheiro', 'font-semibold');
    } else {
      btn.removeAttribute('aria-current');
      btn.classList.remove('text-pinheiro', 'font-semibold');
      btn.classList.add('text-stone-500');
    }

    const isLocked = PROTECTED_TABS.has(tabId) && !currentSession.hasAccess;
    let lockDot = btn.querySelector('[data-lock-indicator]');
    const iconWrap = btn.querySelector('.nav-icon-wrap');
    if (isLocked && iconWrap) {
      if (!lockDot) {
        lockDot = document.createElement('span');
        lockDot.setAttribute('data-lock-indicator', 'true');
        lockDot.setAttribute('aria-hidden', 'true');
        lockDot.className =
          'absolute top-1.5 right-2.5 w-3.5 h-3.5 rounded-full bg-creme-dark border border-dourado/50 text-dourado-dark flex items-center justify-center';
        lockDot.innerHTML = `<svg class="w-2 h-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
        btn.appendChild(lockDot);
      }
    } else if (lockDot) {
      lockDot.remove();
    }
  });
}

function updateHeaderHomeIndicator(activeTab) {
  const hint = document.getElementById('header-home-hint');
  const backPill = document.getElementById('header-back-pill');
  const accessBadge = document.getElementById('header-access-badge');
  const isHome = activeTab === DEFAULT_TAB;

  if (hint) {
    if (isHome) {
      hint.className =
        'mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-stone-500 group-hover:text-pinheiro transition-colors';
      hint.innerHTML = `
        <svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5"/>
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>
        </svg>
        <span>Roteiro · Início</span>
      `;
    } else {
      hint.className =
        'mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-pinheiro transition-colors';
      hint.innerHTML = `
        <span aria-hidden="true">←</span>
        <span>Voltar ao Início</span>
      `;
    }
  }

  if (backPill) {
    if (isHome) {
      backPill.classList.add('hidden');
      backPill.classList.remove('inline-flex');
      accessBadge?.classList.remove('hidden');
      accessBadge?.classList.add('inline-flex');
    } else {
      backPill.classList.remove('hidden');
      backPill.classList.add('inline-flex');
      accessBadge?.classList.add('hidden');
      accessBadge?.classList.remove('inline-flex');
    }
  }
}

function updateHeaderAuthUI() {
  const badge = document.getElementById('header-access-badge');
  const dot = document.getElementById('header-access-dot');
  const text = document.getElementById('header-access-text');
  const loginLink = document.getElementById('header-login-link');
  const logoutBtn = document.getElementById('header-logout-btn');

  if (badge && dot && text) {
    if (currentSession.hasAccess) {
      badge.className =
        'inline-flex items-center gap-1 rounded-full bg-pinheiro/10 border border-pinheiro/25 px-2 py-1 text-[10px] font-semibold text-pinheiro';
      badge.title = currentSession.email
        ? `Acesso ativo: ${currentSession.email}`
        : 'Acesso completo liberado';
      dot.className = 'w-1.5 h-1.5 rounded-full bg-pinheiro-light';
      text.textContent = 'Ativo';
    } else if (currentSession.authenticated) {
      badge.className =
        'inline-flex items-center gap-1 rounded-full bg-vermelho/10 border border-vermelho/25 px-2 py-1 text-[10px] font-semibold text-vermelho';
      badge.title = 'Sem compra ativa para este e-mail';
      dot.className = 'w-1.5 h-1.5 rounded-full bg-vermelho';
      text.textContent = 'Inativo';
    } else {
      badge.className =
        'inline-flex items-center gap-1 rounded-full bg-creme-dark/90 border border-dourado/30 px-2 py-1 text-[10px] font-semibold text-stone-600';
      badge.title = 'Modo amostra gratuita (Roteiro liberado)';
      dot.className = 'w-1.5 h-1.5 rounded-full bg-dourado-dark';
      text.textContent = 'Prévia';
    }
  }

  if (loginLink && logoutBtn) {
    if (currentSession.authenticated) {
      loginLink.classList.add('hidden');
      loginLink.classList.remove('inline-flex');
      logoutBtn.classList.remove('hidden');
      logoutBtn.classList.add('inline-flex');
    } else {
      loginLink.classList.remove('hidden');
      loginLink.classList.add('inline-flex');
      logoutBtn.classList.add('hidden');
      logoutBtn.classList.remove('inline-flex');
    }
  }
}

function renderPaywall(container, tabId) {
  const meta = TAB_PAYWALL_META[tabId] || {
    title: 'Conteúdo Exclusivo de Compradores',
    description:
      'Desbloqueie todas as seções do caderno Montando o meu Natal para acessar este módulo.',
  };

  const checkoutUrl = publicConfig.hublaCheckoutUrl || '/vendas.html';
  const isExternal = /^https?:\/\//i.test(checkoutUrl);
  const loginUrl = `/entrar?tab=${encodeURIComponent(tabId)}`;

  const revokedBanner =
    currentSession.authenticated && !currentSession.hasAccess
      ? `<div class="mt-4 rounded-2xl border border-vermelho/25 bg-vermelho/5 px-4 py-3 text-left text-xs text-vermelho leading-relaxed">
          Você está conectado(a) como <strong>${escapeHtml(currentSession.email || '')}</strong>, mas não há uma compra ativa para este e-mail na Hubla (ou o acesso foi reembolsado/cancelado).
        </div>`
      : '';

  container.innerHTML = `
    <section class="mt-4 relative overflow-hidden rounded-3xl bg-white border border-dourado/40 shadow-[0_18px_45px_rgba(27,67,50,0.09)] p-6 text-center">
      <div class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-pinheiro via-dourado to-vermelho"></div>

      <div class="w-14 h-14 mx-auto rounded-2xl bg-pinheiro text-dourado flex items-center justify-center shadow-md shadow-pinheiro/20">
        <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>

      <span class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-creme-dark px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-dourado-dark">
        Conteúdo Exclusivo
      </span>

      <h2 class="mt-3 font-serif text-2xl font-bold text-pinheiro leading-snug">
        ${escapeHtml(meta.title)}
      </h2>

      <p class="mt-2.5 text-sm text-stone-600 leading-relaxed max-w-[34ch] mx-auto">
        ${escapeHtml(meta.description)}
      </p>

      ${revokedBanner}

      <div class="mt-6 space-y-2.5">
        <a
          href="${escapeHtml(checkoutUrl)}"
          ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''}
          class="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-vermelho hover:bg-vermelho-light active:scale-[0.99] py-3.5 px-5 text-sm font-bold text-creme shadow-md shadow-vermelho/20 transition"
        >
          <span>Desbloquear na Hubla</span>
          <svg class="w-4 h-4 text-dourado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/>
            <path d="m12 5 7 7-7 7"/>
          </svg>
        </a>

        <a
          href="${escapeHtml(loginUrl)}"
          class="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-pinheiro hover:bg-pinheiro-light active:scale-[0.99] py-3.5 px-5 text-sm font-semibold text-creme transition"
        >
          <span>Já comprei! Entrar com e-mail</span>
        </a>
      </div>

      <button
        type="button"
        id="paywall-back-roteiro"
        class="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-pinheiro hover:underline underline-offset-2"
      >
        ← Voltar para o Roteiro gratuito
      </button>
    </section>
  `;

  document.getElementById('paywall-back-roteiro')?.addEventListener('click', () => {
    navigateTo(DEFAULT_TAB);
  });
}

async function loadProtectedModule(tabId) {
  if (moduleCache.has(tabId)) {
    return moduleCache.get(tabId);
  }

  const response = await fetch(`/api/content/module?name=${encodeURIComponent(tabId)}`, {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (response.status === 401 || response.status === 403) {
    const err = new Error('ACCESS_REQUIRED');
    err.code = 'ACCESS_REQUIRED';
    throw err;
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ao carregar módulo ${tabId}`);
  }

  const rawCode = await response.text();
  const storageUrl = new URL('/js/storage.js', window.location.origin).href;
  const resolvedCode = rawCode.replace(/(['"])\/js\/storage\.js\1/g, JSON.stringify(storageUrl));

  const blob = new Blob([resolvedCode], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  try {
    const mod = await import(blobUrl);
    moduleCache.set(tabId, mod);
    return mod;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

async function navigateTo(tabId, { save = true } = {}) {
  const targetTab = isValidTab(tabId) ? tabId : DEFAULT_TAB;
  const currentToken = ++navigationToken;
  currentTab = targetTab;

  if (save) {
    setState('activeTab', targetTab);
  }

  updateBottomNav(targetTab);
  updateHeaderHomeIndicator(targetTab);
  window.scrollTo({ top: 0, behavior: 'instant' });

  const container = document.getElementById('app-content');
  if (!container) return;

  const isProtected = PROTECTED_TABS.has(targetTab);

  if (isProtected && !currentSession.hasAccess) {
    container.classList.remove('view-enter');
    void container.offsetWidth;
    container.classList.add('view-enter');
    renderPaywall(container, targetTab);
    return;
  }

  try {
    let mod;
    if (isProtected) {
      mod = await loadProtectedModule(targetTab);
    } else {
      mod = moduleCache.get(targetTab);
      if (!mod) {
        mod = await import(`./modules/${targetTab}.js`);
        moduleCache.set(targetTab, mod);
      }
    }

    if (currentToken !== navigationToken) return;

    container.classList.remove('view-enter');
    container.innerHTML = '';
    void container.offsetWidth;
    container.classList.add('view-enter');

    if (typeof mod.render === 'function') {
      mod.render(container, (nextTab) => navigateTo(nextTab));
    } else {
      throw new Error(`Módulo "${targetTab}" não exporta render().`);
    }
  } catch (err) {
    if (currentToken !== navigationToken) return;

    if (err && err.code === 'ACCESS_REQUIRED') {
      moduleCache.clear();
      currentSession = await fetchSession();
      updateHeaderAuthUI();
      updateBottomNav(targetTab);
      updateHeaderHomeIndicator(targetTab);
      renderPaywall(container, targetTab);
      return;
    }

    console.error('Erro ao carregar módulo:', targetTab, err);
    container.innerHTML = `
      <section class="mt-6 rounded-2xl border border-creme-dark bg-white p-6 text-center shadow-sm">
        <p class="font-serif text-lg font-bold text-pinheiro">Ops! Não conseguimos abrir esta seção</p>
        <p class="mt-2 text-sm text-stone-600">Tente recarregar a página ou voltar para o Roteiro.</p>
        <button
          type="button"
          id="retry-tab-btn"
          class="mt-4 inline-flex items-center justify-center rounded-xl bg-pinheiro px-4 py-2.5 text-sm font-semibold text-creme transition hover:bg-pinheiro-light"
        >
          Tentar novamente
        </button>
      </section>
    `;
    document.getElementById('retry-tab-btn')?.addEventListener('click', () => {
      moduleCache.delete(targetTab);
      navigateTo(targetTab);
    });
  }
}

function consumeInitialTabFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tabParam = (params.get('tab') || '').trim();
    if (tabParam && isValidTab(tabParam)) {
      params.delete('tab');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      return tabParam;
    }
  } catch {
    // Ignore URL errors
  }
  return null;
}

function setupNavigation() {
  const nav = document.getElementById('bottom-nav');
  if (nav) {
    nav.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tab]');
      if (!button) return;
      const tabId = button.dataset.tab;
      if (tabId) {
        navigateTo(tabId);
      }
    });
  }

  document.getElementById('header-home-btn')?.addEventListener('click', () => {
    navigateTo(DEFAULT_TAB);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('header-back-pill')?.addEventListener('click', () => {
    navigateTo(DEFAULT_TAB);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('header-logout-btn')?.addEventListener('click', async () => {
    await logout();
    moduleCache.clear();
    currentSession = { authenticated: false, hasAccess: false, email: null, name: null };
    updateHeaderAuthUI();
    updateBottomNav(currentTab);
    updateHeaderHomeIndicator(currentTab);
    showToast('Você saiu da sua conta.', 'info');
    navigateTo(currentTab, { save: false });
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fail if service worker registration is blocked
      });
    });
  }
}

async function init() {
  setupNavigation();
  registerServiceWorker();

  const urlTab = consumeInitialTabFromUrl();
  const [session, config] = await Promise.all([fetchSession(), fetchPublicConfig()]);
  currentSession = session;
  publicConfig = config;

  updateHeaderAuthUI();

  let initialTab = urlTab;
  if (!initialTab) {
    if (currentSession.hasAccess) {
      initialTab = getState('activeTab', DEFAULT_TAB);
    } else {
      initialTab = DEFAULT_TAB;
    }
  }

  await navigateTo(initialTab, { save: Boolean(urlTab) });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
