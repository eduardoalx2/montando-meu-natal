// Shared state & UI helpers for "Montando o meu Natal"

const STORAGE_KEY = 'montando_meu_natal_v1';
let memoryStore = {};
let activeToastTimer = null;

function readStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...memoryStore };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    // Fallback to in-memory store if localStorage is unavailable or corrupted
  }
  return { ...memoryStore };
}

function writeStore(store) {
  memoryStore = store;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota or privacy mode errors gracefully
  }
}

/**
 * Reads a persisted value from localStorage under 'montando_meu_natal_v1'.
 * @param {string} key
 * @param {*} defaultValue
 * @returns {*}
 */
export function getState(key, defaultValue) {
  const store = readStore();
  if (Object.prototype.hasOwnProperty.call(store, key) && store[key] !== undefined) {
    return store[key];
  }
  return defaultValue;
}

/**
 * Persists a value to localStorage under 'montando_meu_natal_v1'.
 * @param {string} key
 * @param {*} value
 */
export function setState(key, value) {
  const store = readStore();
  store[key] = value;
  writeStore(store);
}

/**
 * Safely escapes HTML special characters.
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Displays a floating toast notification.
 * @param {string} message
 * @param {'success'|'info'|'error'} [type='success']
 */
export function showToast(message, type = 'success') {
  let root = document.getElementById('toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'toast-root';
    root.setAttribute('aria-live', 'polite');
    root.setAttribute('aria-atomic', 'true');
    document.body.appendChild(root);
  }

  if (activeToastTimer) {
    clearTimeout(activeToastTimer);
    activeToastTimer = null;
  }

  const styles = {
    success: {
      classes: 'bg-pinheiro text-creme border-pinheiro-light/60',
      icon: `<svg class="w-4 h-4 shrink-0 text-dourado" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    },
    info: {
      classes: 'bg-dourado-dark text-creme border-dourado/60',
      icon: `<svg class="w-4 h-4 shrink-0 text-creme" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
    },
    error: {
      classes: 'bg-vermelho text-creme border-vermelho-light/70',
      icon: `<svg class="w-4 h-4 shrink-0 text-creme" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>`,
    },
  };

  const config = styles[type] || styles.success;

  root.innerHTML = `
    <div id="active-toast" role="status" class="toast-enter fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[360px] pointer-events-none">
      <div class="flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-lg text-sm font-medium leading-snug ${config.classes}">
        ${config.icon}
        <span>${escapeHtml(message)}</span>
      </div>
    </div>
  `;

  activeToastTimer = setTimeout(() => {
    const toastEl = document.getElementById('active-toast');
    if (toastEl) {
      toastEl.classList.remove('toast-enter');
      toastEl.classList.add('toast-exit');
      setTimeout(() => {
        if (toastEl.parentNode) {
          toastEl.remove();
        }
      }, 220);
    }
    activeToastTimer = null;
  }, 2800);
}
