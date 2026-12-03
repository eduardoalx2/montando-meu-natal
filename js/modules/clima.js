import { getState, setState, showToast, escapeHtml } from '../storage.js';
import {
  PLAYLISTS_NATAL,
  ILUMINACAO_DICAS,
  RODADA_GRATIDAO_PASSOS,
  BRINDE_TEXTOS
} from '../data/climaData.js';

const STORAGE_LUZ_KEY = 'clima_iluminacao_done_v1';
const STORAGE_BRINDE_TAB_KEY = 'clima_brinde_tab_v1';

async function copyTextToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function render(container, navigateTo) {
  const paint = () => {
    const luzDone = getState(STORAGE_LUZ_KEY, {});
    const activeTabId = getState(STORAGE_BRINDE_TAB_KEY, 'gratidao');

    const totalLuz = ILUMINACAO_DICAS.length;
    const doneLuz = ILUMINACAO_DICAS.filter((d) => Boolean(luzDone[d.id])).length;
    const luzPercent = Math.round((doneLuz / totalLuz) * 100);

    const activeBrinde =
      BRINDE_TEXTOS.find((b) => b.id === activeTabId) || BRINDE_TEXTOS[0];

    const playlistsHtml = PLAYLISTS_NATAL.map(
      (pl) => `
        <article class="rounded-2xl bg-white border border-creme-dark shadow-sm p-4 space-y-3">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${pl.corBadge}">
                ${escapeHtml(pl.momento)}
              </span>
              <h3 class="font-serif text-lg font-bold text-pinheiro mt-1.5 leading-snug">
                ${escapeHtml(pl.titulo)}
              </h3>
              <p class="text-xs font-semibold text-dourado-dark mt-0.5">
                ${escapeHtml(pl.subtitulo)}
              </p>
            </div>
            <div class="w-10 h-10 shrink-0 rounded-xl bg-creme-dark/70 text-pinheiro flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 19V6l12-3v13M9 19a2 2 0 11-4 0 2 2 0 014 0zm12-3a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>

          <p class="text-xs text-pinheiro/75 leading-relaxed">
            ${escapeHtml(pl.vibe)}
          </p>

          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <a
              href="${pl.spotifyUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-pinheiro text-white hover:bg-pinheiro-light active:scale-[0.98] transition"
            >
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm4.59 14.42a.62.62 0 01-.85.21c-2.33-1.42-5.27-1.74-8.73-.95a.62.62 0 11-.28-1.21c3.79-.87 7.04-.5 9.65 1.1a.62.62 0 01.21.85zm1.22-2.72a.78.78 0 01-1.07.26c-2.67-1.64-6.74-2.12-9.9-1.16a.78.78 0 11-.45-1.49c3.61-1.1 8.1-.57 11.16 1.32a.78.78 0 01.26 1.07zm.11-2.83c-3.2-1.9-8.48-2.08-11.54-1.15a.93.93 0 11-.54-1.78c3.52-1.07 9.35-.86 13.03 1.32a.93.93 0 01-.95 1.61z"/>
              </svg>
              <span>Spotify</span>
            </a>

            <a
              href="${pl.youtubeUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold bg-vermelho text-white hover:bg-vermelho-light active:scale-[0.98] transition"
            >
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M21.58 7.19a2.75 2.75 0 00-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 00-1.94 1.95A28.7 28.7 0 002 12a28.7 28.7 0 00.42 4.81 2.75 2.75 0 001.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 001.94-1.95A28.7 28.7 0 0022 12a28.7 28.7 0 00-.42-4.81zM10 15.2V8.8l5.5 3.2-5.5 3.2z"/>
              </svg>
              <span>YouTube</span>
            </a>
          </div>
        </article>
      `
    ).join('');

    const iluminacaoHtml = ILUMINACAO_DICAS.map((dica) => {
      const checked = Boolean(luzDone[dica.id]);
      return `
        <div class="rounded-2xl border p-4 transition ${
          checked
            ? 'bg-pinheiro/5 border-pinheiro/30'
            : 'bg-white border-creme-dark shadow-sm'
        }">
          <div class="flex items-start gap-3">
            <button
              type="button"
              data-toggle-luz="${escapeHtml(dica.id)}"
              aria-label="${checked ? 'Desmarcar item de iluminação' : 'Marcar item de iluminação como pronto'}"
              aria-pressed="${checked ? 'true' : 'false'}"
              class="mt-0.5 w-6 h-6 shrink-0 rounded-lg border-2 flex items-center justify-center transition ${
                checked
                  ? 'bg-pinheiro border-pinheiro text-white'
                  : 'border-dourado-dark/50 bg-creme hover:border-pinheiro'
              }"
            >
              ${
                checked
                  ? `<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.8">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>`
                  : ''
              }
            </button>

            <div class="flex-1 min-w-0 space-y-1.5">
              <h4 class="text-sm font-bold leading-snug ${
                checked ? 'line-through text-pinheiro/60' : 'text-pinheiro'
              }">
                ${escapeHtml(dica.titulo)}
              </h4>
              <p class="text-xs leading-relaxed ${
                checked ? 'text-pinheiro/55' : 'text-pinheiro/80'
              }">
                ${escapeHtml(dica.descricao)}
              </p>
              <div class="rounded-xl bg-dourado/15 border border-dourado/30 px-3 py-2 text-[11px] text-pinheiro/85 leading-relaxed">
                <span class="font-bold text-dourado-dark">Truque de ouro:</span>
                ${escapeHtml(dica.truque)}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const passosRodadaHtml = RODADA_GRATIDAO_PASSOS.map(
      (p) => `
        <div class="flex items-start gap-3">
          <span class="w-7 h-7 shrink-0 rounded-full bg-vermelho text-white text-xs font-bold flex items-center justify-center mt-0.5">
            ${escapeHtml(p.numero)}
          </span>
          <div class="min-w-0">
            <p class="text-xs font-bold text-pinheiro">${escapeHtml(p.titulo)}</p>
            <p class="text-xs text-pinheiro/75 leading-relaxed mt-0.5">${escapeHtml(p.descricao)}</p>
          </div>
        </div>
      `
    ).join('');

    const brindeTabsHtml = BRINDE_TEXTOS.map((b) => {
      const isActive = b.id === activeBrinde.id;
      return `
        <button
          type="button"
          data-brinde-tab="${escapeHtml(b.id)}"
          class="px-3 py-2 rounded-xl text-xs font-bold transition text-center leading-tight ${
            isActive
              ? 'bg-pinheiro text-white shadow-sm'
              : 'bg-creme-dark/80 text-pinheiro/75 hover:text-pinheiro'
          }"
        >
          ${escapeHtml(b.aba)}
        </button>
      `;
    }).join('');

    const brindeParagrafosHtml = activeBrinde.texto
      .split('\n\n')
      .map((p) => `<p class="leading-relaxed">${escapeHtml(p)}</p>`)
      .join('');

    container.innerHTML = `
      <div class="space-y-7 pb-4">
        <!-- Cabeçalho do Módulo -->
        <section class="rounded-3xl bg-gradient-to-br from-pinheiro to-pinheiro-light text-creme p-5 shadow-md space-y-3">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-dourado/25 text-creme border border-dourado/40">
            Ambiente & Música
          </span>
          <div>
            <h2 class="font-serif text-2xl font-bold text-white leading-tight">
              O clima faz metade da magia
            </h2>
            <p class="text-xs text-creme/85 mt-1.5 leading-relaxed">
              Luz quente, música certa e um brinde sincero transformam qualquer casa em cenário de Natal — sem gastar nada a mais.
            </p>
          </div>

          <!-- Navegação rápida interna -->
          <div class="grid grid-cols-3 gap-2 pt-1">
            <button type="button" data-scroll-to="sec-playlists" class="py-2 px-2 rounded-xl bg-white/12 hover:bg-white/20 text-[11px] font-bold text-white transition">
              Playlists
            </button>
            <button type="button" data-scroll-to="sec-iluminacao" class="py-2 px-2 rounded-xl bg-white/12 hover:bg-white/20 text-[11px] font-bold text-white transition">
              Iluminação
            </button>
            <button type="button" data-scroll-to="sec-brinde" class="py-2 px-2 rounded-xl bg-white/12 hover:bg-white/20 text-[11px] font-bold text-white transition">
              Brinde
            </button>
          </div>
        </section>

        <!-- 1. Curadoria de Playlists Natalinas -->
        <section id="sec-playlists" class="space-y-3 scroll-mt-20">
          <div>
            <h3 class="font-serif text-xl font-bold text-pinheiro">Curadoria de Playlists</h3>
            <p class="text-xs text-pinheiro/70 mt-0.5">
              Escolha o estilo do momento e abra direto no Spotify ou YouTube.
            </p>
          </div>

          <div class="space-y-3">
            ${playlistsHtml}
          </div>
        </section>

        <!-- 2. Guia de Iluminação Caseira (O Truque de Ouro) -->
        <section id="sec-iluminacao" class="space-y-3 scroll-mt-20">
          <div class="flex items-end justify-between gap-2">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wide text-dourado-dark">O Truque de Ouro</span>
              <h3 class="font-serif text-xl font-bold text-pinheiro leading-tight">
                Guia de Iluminação Caseira
              </h3>
              <p class="text-xs text-pinheiro/70 mt-0.5">
                5 ajustes simples usando só o que você já tem em casa.
              </p>
            </div>
          </div>

          <!-- Checklist Clima Pronto -->
          <div class="rounded-2xl bg-white border border-creme-dark p-3.5 shadow-sm space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-pinheiro">Checklist "Clima Pronto"</span>
              <span class="font-bold ${doneLuz === totalLuz ? 'text-pinheiro' : 'text-vermelho'}">
                ${doneLuz} de ${totalLuz} prontos
              </span>
            </div>
            <div class="w-full h-2 rounded-full bg-creme-dark overflow-hidden">
              <div
                class="h-full rounded-full bg-gradient-to-r from-pinheiro to-dourado transition-all duration-300"
                style="width: ${luzPercent}%"
              ></div>
            </div>
            ${
              doneLuz === totalLuz
                ? `<p class="text-xs font-semibold text-pinheiro pt-0.5">
                    Clima mágico ativado! Sua sala está pronta para receber a ceia e render fotos lindas.
                  </p>`
                : ''
            }
          </div>

          <div class="space-y-3">
            ${iluminacaoHtml}
          </div>
        </section>

        <!-- 3. Roteiro do Momento de Gratidão & Brinde -->
        <section id="sec-brinde" class="space-y-4 scroll-mt-20">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wide text-vermelho">Antes da Ceia</span>
            <h3 class="font-serif text-xl font-bold text-pinheiro leading-tight">
              Momento de Gratidão & Brinde
            </h3>
            <p class="text-xs text-pinheiro/70 mt-0.5">
              Um ritual simples de 3 minutos que todo mundo lembra com carinho.
            </p>
          </div>

          <!-- Mini-roteiro de 3 passos da Rodada da Gratidão -->
          <div class="rounded-2xl bg-white border border-creme-dark p-4 shadow-sm space-y-3">
            <h4 class="font-serif text-base font-bold text-pinheiro">
              Rodada da Gratidão (3 passos)
            </h4>
            <div class="space-y-3">
              ${passosRodadaHtml}
            </div>
          </div>

          <!-- Seletor de 3 Textos Prontos -->
          <div class="space-y-3">
            <div class="grid grid-cols-3 gap-2">
              ${brindeTabsHtml}
            </div>

            <article class="rounded-3xl bg-white border-2 border-dourado/45 p-5 shadow-sm space-y-4">
              <div class="border-b border-creme-dark pb-3">
                <span class="text-[11px] font-bold uppercase tracking-wide text-dourado-dark">
                  Para ler direto do celular
                </span>
                <h4 class="font-serif text-lg font-bold text-pinheiro mt-0.5">
                  ${escapeHtml(activeBrinde.titulo)}
                </h4>
                <p class="text-xs text-pinheiro/65 mt-0.5">
                  ${escapeHtml(activeBrinde.subtitulo)}
                </p>
              </div>

              <div class="space-y-3 text-sm text-pinheiro/90 font-sans">
                ${brindeParagrafosHtml}
              </div>

              <div class="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  id="btn-copy-brinde"
                  class="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-vermelho text-white hover:bg-vermelho-light active:scale-[0.98] transition shadow-sm"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copiar texto do brinde</span>
                </button>
              </div>
            </article>
          </div>
        </section>

        <!-- Rodapé gentil ligando de volta ao Roteiro -->
        <div class="rounded-2xl bg-creme-dark/70 p-4 flex items-center justify-between gap-3">
          <div>
            <p class="text-xs font-bold text-pinheiro">Tudo no clima certo?</p>
            <p class="text-[11px] text-pinheiro/70">Volte ao Roteiro do Dia 24 para marcar sua etapa.</p>
          </div>
          <button
            type="button"
            id="btn-voltar-roteiro"
            class="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-pinheiro text-white hover:bg-pinheiro-light transition"
          >
            Ver Roteiro
          </button>
        </div>
      </div>
    `;

    // Smooth scroll anchors
    container.querySelectorAll('[data-scroll-to]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-scroll-to');
        const el = container.querySelector(`#${targetId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Toggle lighting checklist
    container.querySelectorAll('[data-toggle-luz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-luz');
        const current = getState(STORAGE_LUZ_KEY, {});
        const nextVal = !current[id];
        current[id] = nextVal;
        setState(STORAGE_LUZ_KEY, current);

        const doneCountNow = ILUMINACAO_DICAS.filter((d) => Boolean(current[d.id])).length;
        if (nextVal && doneCountNow === ILUMINACAO_DICAS.length) {
          showToast('Clima Pronto! Sua casa está linda e aconchegante.', 'success');
        }
        paint();
      });
    });

    // Switch toast text tab
    container.querySelectorAll('[data-brinde-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-brinde-tab');
        setState(STORAGE_BRINDE_TAB_KEY, tabId);
        paint();
      });
    });

    // Copy toast text
    const btnCopy = container.querySelector('#btn-copy-brinde');
    if (btnCopy) {
      btnCopy.addEventListener('click', async () => {
        const fullText = `${activeBrinde.titulo}\n\n${activeBrinde.texto}`;
        const copied = await copyTextToClipboard(fullText);
        if (copied) {
          showToast('Texto do brinde copiado! Pronto para ler ou mandar no grupo.', 'success');
        } else {
          showToast('Não foi possível copiar automaticamente. Selecione o texto acima.', 'error');
        }
      });
    }

    // Back to Roteiro
    const btnRoteiro = container.querySelector('#btn-voltar-roteiro');
    if (btnRoteiro) {
      btnRoteiro.addEventListener('click', () => {
        if (typeof navigateTo === 'function') {
          navigateTo('roteiro');
        }
      });
    }
  };

  paint();
}
