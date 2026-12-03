import { getState, setState, showToast } from './storage.js';

const ACCESS_KEYWORD = 'NATALFELIZ26';
const URL_ACCESS_TOKEN = 'natal2026';
const DEFAULT_TAB = 'roteiro';

const MODULE_PATHS = {
  roteiro: './modules/roteiro.js',
  ceia: './modules/ceia.js',
  decor: './modules/decor.js',
  amigo: './modules/amigo.js',
  jogos: './modules/jogos.js',
  clima: './modules/clima.js',
};

const moduleCache = new Map();
let navigationToken = 0;

function isValidTab(tabId) {
  return Object.prototype.hasOwnProperty.call(MODULE_PATHS, tabId);
}

function updateBottomNav(activeTab) {
  const buttons = document.querySelectorAll('[data-tab]');
  buttons.forEach((btn) => {
    const isActive = btn.dataset.tab === activeTab;
    if (isActive) {
      btn.setAttribute('aria-current', 'page');
      btn.classList.remove('text-stone-500');
      btn.classList.add('text-pinheiro', 'font-semibold');
    } else {
      btn.removeAttribute('aria-current');
      btn.classList.remove('text-pinheiro', 'font-semibold');
      btn.classList.add('text-stone-500');
    }
  });
}

function updateHeaderHomeIndicator(activeTab) {
  const hint = document.getElementById('header-home-hint');
  const backPill = document.getElementById('header-back-pill');
  const yearBadge = document.getElementById('header-year-badge');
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
        <span>Caderno de Natal · Início</span>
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

  if (backPill && yearBadge) {
    if (isHome) {
      backPill.classList.add('hidden');
      backPill.classList.remove('inline-flex');
      yearBadge.classList.remove('hidden');
      yearBadge.classList.add('inline-flex');
    } else {
      backPill.classList.remove('hidden');
      backPill.classList.add('inline-flex');
      yearBadge.classList.add('hidden');
      yearBadge.classList.remove('inline-flex');
    }
  }
}

async function navigateTo(tabId, { save = true } = {}) {
  const targetTab = isValidTab(tabId) ? tabId : DEFAULT_TAB;
  const currentToken = ++navigationToken;

  if (save) {
    setState('activeTab', targetTab);
  }

  updateBottomNav(targetTab);
  updateHeaderHomeIndicator(targetTab);
  window.scrollTo({ top: 0, behavior: 'instant' });

  const container = document.getElementById('app-content');
  if (!container) return;

  try {
    let mod = moduleCache.get(targetTab);
    if (!mod) {
      mod = await import(MODULE_PATHS[targetTab]);
      moduleCache.set(targetTab, mod);
    }

    if (currentToken !== navigationToken) return;

    container.classList.remove('view-enter');
    container.innerHTML = '';
    // Force reflow so the subtle entry animation replays on tab change
    void container.offsetWidth;
    container.classList.add('view-enter');

    if (typeof mod.render === 'function') {
      mod.render(container, (nextTab) => navigateTo(nextTab));
    } else {
      throw new Error(`Módulo "${targetTab}" não exporta render().`);
    }
  } catch (err) {
    if (currentToken !== navigationToken) return;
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
    const retryBtn = document.getElementById('retry-tab-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        moduleCache.delete(targetTab);
        navigateTo(targetTab);
      });
    }
  }
}

function openAppShell(initialTab) {
  const gate = document.getElementById('access-gate');
  const shell = document.getElementById('app-shell');

  if (gate) gate.classList.add('hidden');
  if (shell) shell.classList.remove('hidden');

  const savedTab = initialTab || getState('activeTab', DEFAULT_TAB);
  navigateTo(savedTab, { save: false });
}

function checkUrlUnlock() {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = (params.get('acesso') || '').trim().toLowerCase();
    if (token === URL_ACCESS_TOKEN) {
      setState('unlocked', true);
      // Keep the URL clean after unlocking
      params.delete('acesso');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      return true;
    }
  } catch {
    // Ignore URL parsing issues
  }
  return false;
}

function setupAccessGate() {
  const gate = document.getElementById('access-gate');
  const form = document.getElementById('access-form');
  const input = document.getElementById('access-input');
  const inputWrap = document.getElementById('access-input-wrap');
  const errorEl = document.getElementById('access-error');

  if (gate) gate.classList.remove('hidden');

  if (!form || !input) return;

  input.addEventListener('input', () => {
    if (errorEl && !errorEl.classList.contains('hidden')) {
      errorEl.classList.add('hidden');
    }
    if (inputWrap) {
      inputWrap.classList.remove('border-vermelho', 'ring-2', 'ring-vermelho/20');
      inputWrap.classList.add('border-dourado/50');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const typed = input.value.trim().toUpperCase();

    if (typed === ACCESS_KEYWORD) {
      setState('unlocked', true);
      openAppShell();
      showToast('Acesso liberado! Bem-vindo(a) ao seu Natal.', 'success');
      return;
    }

    if (errorEl) {
      errorEl.textContent = typed
        ? 'Palavra-chave não reconhecida. Confira as letras e tente novamente.'
        : 'Digite a palavra-chave de acesso para abrir seu caderno.';
      errorEl.classList.remove('hidden');
    }

    if (inputWrap) {
      inputWrap.classList.remove('border-dourado/50', 'animate-shake');
      inputWrap.classList.add('border-vermelho', 'ring-2', 'ring-vermelho/20');
      void inputWrap.offsetWidth;
      inputWrap.classList.add('animate-shake');
    }

    input.focus();
  });
}

function setupNavigation() {
  const nav = document.getElementById('bottom-nav');
  if (!nav) return;

  nav.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tab]');
    if (!button) return;
    const tabId = button.dataset.tab;
    if (tabId) {
      navigateTo(tabId);
    }
  });

  const headerHome = document.getElementById('header-home-btn');
  if (headerHome) {
    headerHome.addEventListener('click', () => {
      navigateTo(DEFAULT_TAB);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const headerBackPill = document.getElementById('header-back-pill');
  if (headerBackPill) {
    headerBackPill.addEventListener('click', () => {
      navigateTo(DEFAULT_TAB);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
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

function init() {
  setupNavigation();
  registerServiceWorker();

  const unlockedViaUrl = checkUrlUnlock();
  const isUnlocked = unlockedViaUrl || Boolean(getState('unlocked', false));

  if (isUnlocked) {
    openAppShell();
    if (unlockedViaUrl) {
      showToast('Acesso liberado automaticamente. Bom Natal!', 'success');
    }
  } else {
    setupAccessGate();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
