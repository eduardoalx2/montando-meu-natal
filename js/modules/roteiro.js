import { getState, setState, showToast, escapeHtml } from '../storage.js';
import { ROTEIRO_ATALHOS, ROTEIRO_FASES } from '../data/roteiroData.js';

const STORAGE_DONE_KEY = 'roteiro_done_v1';
const STORAGE_CUSTOM_KEY = 'roteiro_custom_v1';
const STORAGE_FILTER_KEY = 'roteiro_filter_v1';

function getSaudacao() {
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return 'Bom dia';
  if (hora >= 12 && hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getNatalCountdown() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = agora.getMonth(); // 0 = Jan, 11 = Dez
  const dia = agora.getDate();

  if (mes === 11 && dia === 24) {
    return {
      isSpecial: true,
      badge: 'É Véspera de Natal!',
      headline: 'Hoje é o grande dia da ceia',
      subtext: 'Respire fundo, siga uma etapa de cada vez e aproveite cada abraço.'
    };
  }

  if (mes === 11 && dia === 25) {
    return {
      isSpecial: true,
      badge: 'Feliz Natal!',
      headline: 'O Natal chegou na sua casa',
      subtext: 'Que o seu dia seja cheio de paz, mesa farta e momentos inesquecíveis.'
    };
  }

  const hojeZero = new Date(ano, mes, dia);
  let proximoNatal = new Date(ano, 11, 25);
  if (hojeZero > proximoNatal) {
    proximoNatal = new Date(ano + 1, 11, 25);
  }

  const diffMs = proximoNatal.getTime() - hojeZero.getTime();
  const dias = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const labelDias = dias === 1 ? 'Falta 1 dia' : `Faltam ${dias} dias`;

  return {
    isSpecial: false,
    badge: `Contagem para 25/12`,
    headline: `${labelDias} para o Natal`,
    subtext:
      dias <= 7
        ? 'Reta final! Vamos organizar tudo com leveza e zero correria.'
        : 'Planejar aos poucos é o segredo de um Natal bonito, econômico e tranquilo.'
  };
}

function getAllEtapasPorFase(customTasks) {
  return ROTEIRO_FASES.map((fase) => {
    const extras = customTasks.filter((t) => t.faseId === fase.id);
    return {
      ...fase,
      etapas: [...fase.etapas, ...extras]
    };
  });
}

export function render(container, navigateTo) {
  let showForm = false;
  let formFaseId = ROTEIRO_FASES[0].id;

  const paint = () => {
    const doneMap = getState(STORAGE_DONE_KEY, {});
    const customTasks = getState(STORAGE_CUSTOM_KEY, []);
    const activeFilter = getState(STORAGE_FILTER_KEY, 'todas'); // 'todas' | 'faltam'

    const fasesCompletas = getAllEtapasPorFase(customTasks);
    const todasEtapas = fasesCompletas.flatMap((f) => f.etapas);
    const totalCount = todasEtapas.length;
    const doneCount = todasEtapas.filter((e) => Boolean(doneMap[e.id])).length;
    const pendingCount = totalCount - doneCount;
    const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    const countdown = getNatalCountdown();
    const saudacao = getSaudacao();

    const atalhosHtml = ROTEIRO_ATALHOS.map(
      (item) => `
        <button
          type="button"
          data-goto="${item.id}"
          class="flex flex-col items-start gap-1.5 p-3 rounded-2xl bg-white border border-creme-dark shadow-sm hover:border-dourado active:scale-[0.98] transition text-left"
        >
          <span class="w-9 h-9 rounded-xl flex items-center justify-center ${item.bgClass}">
            ${item.icon}
          </span>
          <div>
            <p class="text-xs font-bold text-pinheiro leading-tight">${escapeHtml(item.label)}</p>
            <p class="text-[11px] text-pinheiro/65 leading-tight mt-0.5">${escapeHtml(item.subtitle)}</p>
          </div>
        </button>
      `
    ).join('');

    const fasesOptionsHtml = ROTEIRO_FASES.map(
      (f) => `<option value="${f.id}" ${f.id === formFaseId ? 'selected' : ''}>${escapeHtml(f.titulo)}</option>`
    ).join('');

    const timelineHtml = fasesCompletas
      .map((fase) => {
        const faseTotal = fase.etapas.length;
        const faseDone = fase.etapas.filter((e) => Boolean(doneMap[e.id])).length;
        const etapasVisiveis =
          activeFilter === 'faltam'
            ? fase.etapas.filter((e) => !doneMap[e.id])
            : fase.etapas;

        if (activeFilter === 'faltam' && etapasVisiveis.length === 0) {
          return '';
        }

        const etapasHtml = etapasVisiveis
          .map((etapa) => {
            const isDone = Boolean(doneMap[etapa.id]);
            const isCustom = Boolean(etapa.custom);
            return `
              <div class="relative pl-6 pb-3 last:pb-0">
                <span class="absolute left-[7px] top-6 bottom-0 w-px bg-creme-dark"></span>
                <span class="absolute left-0 top-4 w-4 h-4 rounded-full border-2 border-creme ${
                  isDone ? 'bg-pinheiro-light' : fase.dotClass
                }"></span>

                <div class="rounded-2xl border transition ${
                  isDone
                    ? 'bg-creme-dark/45 border-creme-dark'
                    : 'bg-white border-creme-dark shadow-sm'
                } p-3.5">
                  <div class="flex items-start gap-3">
                    <button
                      type="button"
                      data-toggle-step="${escapeHtml(etapa.id)}"
                      aria-label="${isDone ? 'Desmarcar etapa' : 'Marcar etapa como concluída'}"
                      aria-pressed="${isDone ? 'true' : 'false'}"
                      class="mt-0.5 w-6 h-6 shrink-0 rounded-lg border-2 flex items-center justify-center transition ${
                        isDone
                          ? 'bg-pinheiro border-pinheiro text-white'
                          : 'border-dourado-dark/50 bg-creme hover:border-pinheiro'
                      }"
                    >
                      ${
                        isDone
                          ? `<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.8">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                            </svg>`
                          : ''
                      }
                    </button>

                    <div class="flex-1 min-w-0">
                      <div class="flex items-center flex-wrap gap-1.5 mb-1">
                        ${
                          etapa.horario
                            ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                isDone
                                  ? 'bg-pinheiro/10 text-pinheiro/60'
                                  : 'bg-creme-dark text-pinheiro'
                              }">${escapeHtml(etapa.horario)}</span>`
                            : ''
                        }
                        ${
                          isCustom
                            ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-dourado/25 text-dourado-dark">Sua tarefa</span>`
                            : ''
                        }
                      </div>

                      <p class="text-sm font-semibold leading-snug ${
                        isDone ? 'line-through text-pinheiro/50' : 'text-pinheiro'
                      }">
                        ${escapeHtml(etapa.titulo)}
                      </p>

                      ${
                        etapa.dica
                          ? `<p class="text-xs leading-relaxed mt-1 ${
                              isDone ? 'text-pinheiro/45' : 'text-pinheiro/75'
                            }">${escapeHtml(etapa.dica)}</p>`
                          : ''
                      }
                    </div>

                    ${
                      isCustom
                        ? `<button
                            type="button"
                            data-remove-custom="${escapeHtml(etapa.id)}"
                            aria-label="Remover tarefa personalizada"
                            class="w-7 h-7 shrink-0 rounded-lg text-vermelho/70 hover:bg-vermelho/10 hover:text-vermelho flex items-center justify-center transition"
                          >
                            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>`
                        : ''
                    }
                  </div>
                </div>
              </div>
            `;
          })
          .join('');

        return `
          <section class="space-y-3" aria-label="${escapeHtml(fase.titulo)}">
            <div class="flex items-center justify-between gap-2 pt-1">
              <div>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase ${fase.badgeClass}">
                  ${escapeHtml(fase.badge)}
                </span>
                <h3 class="font-serif text-lg font-bold text-pinheiro mt-1 leading-tight">
                  ${escapeHtml(fase.titulo)}
                </h3>
                <p class="text-xs text-pinheiro/70 mt-0.5">${escapeHtml(fase.subtitulo)}</p>
              </div>
              <span class="shrink-0 text-xs font-bold px-2.5 py-1 rounded-xl ${
                faseDone === faseTotal && faseTotal > 0
                  ? 'bg-pinheiro text-white'
                  : 'bg-creme-dark text-pinheiro'
              }">
                ${faseDone}/${faseTotal}
              </span>
            </div>

            <div>
              ${etapasHtml}
            </div>
          </section>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="space-y-6 pb-4">
        <!-- Hero / Resumo do Natal -->
        <section class="rounded-3xl bg-gradient-to-br from-pinheiro via-pinheiro to-pinheiro-light text-creme p-5 shadow-md relative overflow-hidden">
          <div class="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-dourado/15 pointer-events-none"></div>
          <div class="absolute -left-8 -bottom-8 w-24 h-24 rounded-full bg-vermelho/25 pointer-events-none"></div>

          <div class="relative z-10 space-y-4">
            <div class="flex items-center justify-between gap-2">
              <p class="text-xs font-medium text-creme/85">${saudacao}! Que bom ter você aqui.</p>
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                countdown.isSpecial
                  ? 'bg-vermelho text-white'
                  : 'bg-dourado/25 text-creme border border-dourado/40'
              }">
                ${escapeHtml(countdown.badge)}
              </span>
            </div>

            <div>
              <h2 class="font-serif text-2xl font-bold leading-tight text-white">
                ${escapeHtml(countdown.headline)}
              </h2>
              <p class="text-xs text-creme/85 mt-1.5 leading-relaxed">
                ${escapeHtml(countdown.subtext)}
              </p>
            </div>

            <!-- Barra de Progresso do Roteiro -->
            <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/15">
              <div class="flex items-center justify-between text-xs mb-2">
                <span class="font-semibold text-white">Progresso do Roteiro</span>
                <span class="font-bold text-dourado">${percent}% concluído</span>
              </div>
              <div class="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-dourado to-amber-300 transition-all duration-300"
                  style="width: ${percent}%"
                ></div>
              </div>
              <div class="flex items-center justify-between text-[11px] text-creme/80 mt-2">
                <span>${doneCount} de ${totalCount} etapas prontas</span>
                <span>${
                  percent === 100
                    ? 'Tudo pronto para celebrar!'
                    : pendingCount === 1
                    ? 'Só falta 1 etapa!'
                    : `Faltam ${pendingCount} etapas`
                }</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Grade Compacta de Atalhos Rápidos -->
        <section class="space-y-2.5" aria-label="Atalhos rápidos">
          <div class="flex items-center justify-between">
            <h3 class="font-serif text-base font-bold text-pinheiro">Atalhos do seu Natal</h3>
            <span class="text-[11px] text-pinheiro/60">Toque para abrir</span>
          </div>
          <div class="grid grid-cols-3 gap-2.5">
            ${atalhosHtml}
          </div>
        </section>

        <!-- Cabeçalho da Timeline + Filtro + Nova Tarefa -->
        <section class="space-y-4">
          <div class="flex items-end justify-between gap-2">
            <div>
              <h2 class="font-serif text-xl font-bold text-pinheiro leading-tight">
                Roteiro do Dia 24
              </h2>
              <p class="text-xs text-pinheiro/70 mt-0.5">
                Passo a passo em 5 fases para curtir sem correria.
              </p>
            </div>
            <button
              type="button"
              id="btn-toggle-custom-form"
              class="shrink-0 inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-vermelho text-white hover:bg-vermelho-light active:scale-[0.98] transition shadow-sm"
            >
              <span>${showForm ? 'Fechar' : '+ Tarefa'}</span>
            </button>
          </div>

          <!-- Formulário de Tarefa Personalizada -->
          ${
            showForm
              ? `
            <form id="form-custom-step" class="rounded-2xl bg-white border border-dourado/50 p-4 shadow-sm space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="font-serif text-base font-bold text-pinheiro">Adicionar etapa ao roteiro</h3>
                <span class="text-[11px] text-dourado-dark font-semibold">Salvo no aparelho</span>
              </div>

              <div class="space-y-1">
                <label for="custom-fase" class="block text-xs font-semibold text-pinheiro">Em qual fase?</label>
                <select
                  id="custom-fase"
                  name="faseId"
                  class="w-full rounded-xl border border-creme-dark bg-creme px-3 py-2.5 text-sm text-pinheiro focus:outline-none focus:border-pinheiro"
                >
                  ${fasesOptionsHtml}
                </select>
              </div>

              <div class="grid grid-cols-3 gap-2.5">
                <div class="col-span-1 space-y-1">
                  <label for="custom-horario" class="block text-xs font-semibold text-pinheiro">Horário</label>
                  <input
                    id="custom-horario"
                    name="horario"
                    type="text"
                    maxlength="12"
                    placeholder="Ex: 16:30"
                    class="w-full rounded-xl border border-creme-dark bg-creme px-3 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:border-pinheiro"
                  />
                </div>
                <div class="col-span-2 space-y-1">
                  <label for="custom-titulo" class="block text-xs font-semibold text-pinheiro">O que fazer? *</label>
                  <input
                    id="custom-titulo"
                    name="titulo"
                    type="text"
                    required
                    maxlength="90"
                    placeholder="Ex: Buscar a torta da tia"
                    class="w-full rounded-xl border border-creme-dark bg-creme px-3 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:border-pinheiro"
                  />
                </div>
              </div>

              <div class="space-y-1">
                <label for="custom-dica" class="block text-xs font-semibold text-pinheiro">Dica ou lembrete (opcional)</label>
                <input
                  id="custom-dica"
                  name="dica"
                  type="text"
                  maxlength="140"
                  placeholder="Ex: Levar caixa térmica no carro"
                  class="w-full rounded-xl border border-creme-dark bg-creme px-3 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:border-pinheiro"
                />
              </div>

              <div class="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  id="btn-cancel-custom"
                  class="px-3.5 py-2 rounded-xl text-xs font-semibold text-pinheiro/75 hover:bg-creme-dark transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  class="px-4 py-2 rounded-xl text-xs font-bold bg-pinheiro text-white hover:bg-pinheiro-light transition"
                >
                  Salvar no roteiro
                </button>
              </div>
            </form>
          `
              : ''
          }

          <!-- Filtro Rápido -->
          <div class="flex items-center gap-2 bg-creme-dark/70 p-1 rounded-2xl">
            <button
              type="button"
              data-filter="todas"
              class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${
                activeFilter === 'todas'
                  ? 'bg-white text-pinheiro shadow-sm'
                  : 'text-pinheiro/70 hover:text-pinheiro'
              }"
            >
              Todas (${totalCount})
            </button>
            <button
              type="button"
              data-filter="faltam"
              class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${
                activeFilter === 'faltam'
                  ? 'bg-white text-vermelho shadow-sm'
                  : 'text-pinheiro/70 hover:text-pinheiro'
              }"
            >
              Faltam fazer (${pendingCount})
            </button>
          </div>

          <!-- Lista das 5 Fases -->
          <div class="space-y-6">
            ${
              timelineHtml ||
              `
              <div class="rounded-3xl bg-white border border-creme-dark p-6 text-center space-y-2 shadow-sm">
                <div class="w-12 h-12 mx-auto rounded-2xl bg-pinheiro/10 text-pinheiro flex items-center justify-center">
                  <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 class="font-serif text-lg font-bold text-pinheiro">Todas as etapas concluídas!</h3>
                <p class="text-xs text-pinheiro/75 leading-relaxed">
                  Você arrasou na organização. Agora é só desligar o modo correria e curtir o Natal com quem você ama.
                </p>
                <button
                  type="button"
                  data-filter="todas"
                  class="mt-2 inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-pinheiro text-white hover:bg-pinheiro-light transition"
                >
                  Ver roteiro completo
                </button>
              </div>
            `
            }
          </div>
        </section>
      </div>
    `;

    // Bind quick shortcuts
    container.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-goto');
        if (typeof navigateTo === 'function' && target) {
          navigateTo(target);
        }
      });
    });

    // Bind filter buttons
    container.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.getAttribute('data-filter');
        setState(STORAGE_FILTER_KEY, nextFilter);
        paint();
      });
    });

    // Bind step checkboxes
    container.querySelectorAll('[data-toggle-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stepId = btn.getAttribute('data-toggle-step');
        const current = getState(STORAGE_DONE_KEY, {});
        const nextVal = !current[stepId];
        current[stepId] = nextVal;
        setState(STORAGE_DONE_KEY, current);
        if (nextVal) {
          showToast('Etapa concluída! Um passo mais perto de um Natal leve.', 'success');
        }
        paint();
      });
    });

    // Bind remove custom step
    container.querySelectorAll('[data-remove-custom]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stepId = btn.getAttribute('data-remove-custom');
        const list = getState(STORAGE_CUSTOM_KEY, []).filter((t) => t.id !== stepId);
        setState(STORAGE_CUSTOM_KEY, list);

        const done = getState(STORAGE_DONE_KEY, {});
        if (stepId in done) {
          delete done[stepId];
          setState(STORAGE_DONE_KEY, done);
        }

        showToast('Tarefa removida do roteiro.', 'info');
        paint();
      });
    });

    // Bind toggle custom form
    const btnToggle = container.querySelector('#btn-toggle-custom-form');
    if (btnToggle) {
      btnToggle.addEventListener('click', () => {
        showForm = !showForm;
        paint();
      });
    }

    const btnCancel = container.querySelector('#btn-cancel-custom');
    if (btnCancel) {
      btnCancel.addEventListener('click', () => {
        showForm = false;
        paint();
      });
    }

    const form = container.querySelector('#form-custom-step');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const faseId = form.querySelector('#custom-fase').value;
        const horario = form.querySelector('#custom-horario').value.trim();
        const titulo = form.querySelector('#custom-titulo').value.trim();
        const dica = form.querySelector('#custom-dica').value.trim();

        if (!titulo) {
          showToast('Escreva o título da tarefa antes de salvar.', 'error');
          return;
        }

        const list = getState(STORAGE_CUSTOM_KEY, []);
        list.push({
          id: `custom-${Date.now()}`,
          faseId,
          horario: horario || 'Extra',
          titulo,
          dica,
          custom: true
        });
        setState(STORAGE_CUSTOM_KEY, list);

        formFaseId = faseId;
        showForm = false;
        showToast('Nova tarefa adicionada ao seu roteiro!', 'success');
        paint();
      });
    }
  };

  paint();
}
