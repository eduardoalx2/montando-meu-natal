import { getState, setState, showToast, escapeHtml } from '../storage.js';

const CHIPS_VALOR = ['Até R$ 20', 'Até R$ 30', 'Feito à mão', 'Chocolate/Doce'];

function gerarId() {
  return 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/**
 * Gera um derangement (permutação sem pontos fixos):
 * garante matematicamente que nenhum participante tire a si mesmo.
 */
function gerarDerangement(participantes) {
  const n = participantes.length;
  if (n < 3) return null;

  // Tentativa via Fisher-Yates (distribuição uniforme entre todos os derangements)
  for (let tentativa = 0; tentativa < 60; tentativa++) {
    const copia = [...participantes];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    const valido = copia.every((recebedor, idx) => recebedor.id !== participantes[idx].id);
    if (valido) return copia;
  }

  // Fallback garantido: algoritmo de Sattolo (sempre produz um único ciclo sem pontos fixos)
  const ciclo = [...participantes];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * i); // estritamente menor que i
    [ciclo[i], ciclo[j]] = [ciclo[j], ciclo[i]];
  }
  return ciclo;
}

function normalizarTelefoneBrasil(raw) {
  if (!raw) return '';
  const digitos = raw.replace(/\D/g, '');
  if (digitos.length < 10) return '';
  if (digitos.length === 10 || digitos.length === 11) {
    return '55' + digitos;
  }
  return digitos;
}

function montarLinkWhatsApp(par, valorTema) {
  const dicaTexto = par.receiverDica && par.receiverDica.trim()
    ? par.receiverDica.trim()
    : 'Surpresa! Use a criatividade e o carinho.';
  const temaTexto = valorTema && valorTema.trim() ? valorTema.trim() : 'Livre / Combinado em família';

  const mensagem = [
    '🎄✨ *Amigo Secreto de Natal!* ✨🎄',
    '',
    `Olá, *${par.giverName}*!`,
    'O sorteio acabou de sair e o seu Amigo Secreto é:',
    '',
    `🎁 *${par.receiverName}*`,
    '',
    `💰 *Valor / Tema:* ${temaTexto}`,
    `💡 *Dica de presente:* ${dicaTexto}`,
    '',
    '🤫 Guarde segredo até a hora da revelação! Feliz Natal! 🎅'
  ].join('\n');

  const telefone = normalizarTelefoneBrasil(par.giverWhatsapp);
  const textoCodificado = encodeURIComponent(mensagem);

  if (telefone) {
    return `https://wa.me/${telefone}?text=${textoCodificado}`;
  }
  return `https://api.whatsapp.com/send?text=${textoCodificado}`;
}

export function render(container) {
  // Estado UI efêmero (modais)
  let modalParticipanteId = null;
  let modalRevelado = false;
  let modalConfirmarRefazer = false;

  const carregarDados = () => ({
    config: getState('amigo_config', { valorTema: 'Até R$ 25,00' }),
    participantes: getState('amigo_participantes', []),
    sorteio: getState('amigo_sorteio', null),
    modo: getState('amigo_modo', 'celular')
  });

  function realizarSorteio() {
    const { participantes } = carregarDados();
    if (participantes.length < 3) {
      showToast('Adicione pelo menos 3 participantes para fazer o sorteio!', 'error');
      return;
    }

    const sorteados = gerarDerangement(participantes);
    if (!sorteados) {
      showToast('Não foi possível realizar o sorteio. Tente novamente.', 'error');
      return;
    }

    const pares = participantes.map((doador, idx) => {
      const recebedor = sorteados[idx];
      return {
        giverId: doador.id,
        giverName: doador.nome,
        giverWhatsapp: doador.whatsapp || '',
        receiverId: recebedor.id,
        receiverName: recebedor.nome,
        receiverDica: recebedor.dica || '',
        revelado: false,
        enviadoWhatsapp: false
      };
    });

    // Checagem defensiva de derangement
    const temAutoSorteio = pares.some((p) => p.giverId === p.receiverId);
    if (temAutoSorteio) {
      showToast('Ops! Tente sortear novamente.', 'error');
      return;
    }

    setState('amigo_sorteio', pares);
    modalConfirmarRefazer = false;
    modalParticipanteId = null;
    modalRevelado = false;
    showToast('Sorteio realizado! Ninguém tirou a si mesmo.', 'success');
    atualizarTela();
  }

  function atualizarTela() {
    const { config, participantes, sorteio, modo } = carregarDados();
    const temSorteio = Array.isArray(sorteio) && sorteio.length >= 3;

    container.innerHTML = `
      <div class="space-y-5 pb-6">
        <!-- Cabeçalho da Seção -->
        <section class="bg-pinheiro text-creme rounded-2xl p-5 shadow-sm relative overflow-hidden">
          <div class="relative z-10">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-dourado bg-white/10 px-2.5 py-1 rounded-full mb-2">
              🎁 Sem papelzinho, sem bagunça
            </span>
            <h2 class="font-serif text-2xl font-bold leading-tight">Amigo Secreto Express</h2>
            <p class="text-sm text-creme/85 mt-1">
              Cadastre a família, sorteie em 1 toque e revele passando o celular ou mandando no WhatsApp.
            </p>
          </div>
        </section>

        <!-- Configuração Rápida (Valor / Tema) -->
        <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <label for="amigo-valor-input" class="text-sm font-semibold text-pinheiro flex items-center gap-1.5">
              <span>🏷️</span> Valor sugerido ou tema
            </label>
            <span class="text-xs text-pinheiro/60">Salvo automaticamente</span>
          </div>
          <input
            id="amigo-valor-input"
            type="text"
            value="${escapeHtml(config.valorTema || '')}"
            placeholder="Ex: Até R$ 25,00 ou Lembrancinha criativa"
            class="w-full rounded-xl border border-creme-dark bg-creme/60 px-3.5 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:ring-2 focus:ring-dourado"
          />
          <div class="flex flex-wrap gap-2">
            ${CHIPS_VALOR.map((chip) => {
              const ativo = (config.valorTema || '').trim().toLowerCase() === chip.toLowerCase();
              return `
                <button
                  type="button"
                  data-chip-valor="${escapeHtml(chip)}"
                  class="px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    ativo
                      ? 'bg-pinheiro text-creme'
                      : 'bg-creme-dark/70 text-pinheiro hover:bg-dourado/30'
                  }"
                >
                  ${escapeHtml(chip)}
                </button>
              `;
            }).join('')}
          </div>
        </section>

        ${temSorteio ? renderAreaSorteio(sorteio, modo, config) : renderAreaCadastro(participantes)}
      </div>

      ${renderModalRevelacao(sorteio, config)}
      ${renderModalConfirmarRefazer()}
    `;

    vincularEventos();
  }

  function renderAreaCadastro(participantes) {
    const faltam = Math.max(0, 3 - participantes.length);

    return `
      <!-- Formulário de Cadastro -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-3">
        <h3 class="font-serif text-lg font-bold text-pinheiro">Adicionar participante</h3>
        <form id="amigo-form-add" class="space-y-3">
          <div>
            <label for="amigo-nome" class="block text-xs font-semibold text-pinheiro/80 mb-1">
              Nome *
            </label>
            <input
              id="amigo-nome"
              type="text"
              required
              autocomplete="off"
              placeholder="Ex: Tia Maria, João, Primo Lucas..."
              class="w-full rounded-xl border border-creme-dark bg-creme/60 px-3.5 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:ring-2 focus:ring-dourado"
            />
          </div>

          <div class="grid grid-cols-1 gap-3">
            <div>
              <label for="amigo-dica" class="block text-xs font-semibold text-pinheiro/80 mb-1">
                Dica de presente <span class="font-normal text-pinheiro/50">(opcional)</span>
              </label>
              <input
                id="amigo-dica"
                type="text"
                autocomplete="off"
                placeholder="Ex: Gosta de chocolate amargo, caneca ou meias divertidas"
                class="w-full rounded-xl border border-creme-dark bg-creme/60 px-3.5 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:ring-2 focus:ring-dourado"
              />
            </div>

            <div>
              <label for="amigo-whatsapp" class="block text-xs font-semibold text-pinheiro/80 mb-1">
                WhatsApp com DDD <span class="font-normal text-pinheiro/50">(opcional)</span>
              </label>
              <input
                id="amigo-whatsapp"
                type="tel"
                inputmode="tel"
                autocomplete="off"
                placeholder="Ex: 11 99999-9999"
                class="w-full rounded-xl border border-creme-dark bg-creme/60 px-3.5 py-2.5 text-sm text-pinheiro placeholder:text-pinheiro/40 focus:outline-none focus:ring-2 focus:ring-dourado"
              />
            </div>
          </div>

          <button
            type="submit"
            class="w-full bg-pinheiro hover:bg-pinheiro-light text-creme font-semibold text-sm py-3 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <span>+ Adicionar à lista</span>
          </button>
        </form>
      </section>

      <!-- Lista de Participantes -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-serif text-lg font-bold text-pinheiro">
            Participantes (${participantes.length})
          </h3>
          ${
            participantes.length > 0
              ? `<button type="button" id="amigo-limpar-lista" class="text-xs font-semibold text-vermelho hover:underline">Limpar lista</button>`
              : ''
          }
        </div>

        ${
          participantes.length === 0
            ? `
              <div class="text-center py-6 px-3 bg-creme/70 rounded-xl border border-dashed border-dourado/50">
                <p class="text-2xl mb-1">🎅</p>
                <p class="text-sm font-medium text-pinheiro">Nenhum participante ainda</p>
                <p class="text-xs text-pinheiro/65 mt-1">
                  Cadastre pelo menos 3 pessoas da família ou amigos para liberar o sorteio.
                </p>
              </div>
            `
            : `
              <ul class="space-y-2">
                ${participantes
                  .map(
                    (p, idx) => `
                  <li class="flex items-start justify-between gap-3 p-3 rounded-xl bg-creme/70 border border-creme-dark">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <span class="w-6 h-6 rounded-full bg-pinheiro/10 text-pinheiro text-xs font-bold flex items-center justify-center shrink-0">
                          ${idx + 1}
                        </span>
                        <p class="font-semibold text-sm text-pinheiro truncate">${escapeHtml(p.nome)}</p>
                      </div>
                      ${
                        p.dica
                          ? `<p class="text-xs text-pinheiro/75 mt-1 ml-8">💡 ${escapeHtml(p.dica)}</p>`
                          : ''
                      }
                      ${
                        p.whatsapp
                          ? `<p class="text-xs text-pinheiro-light mt-0.5 ml-8">📱 ${escapeHtml(p.whatsapp)}</p>`
                          : ''
                      }
                    </div>
                    <button
                      type="button"
                      data-remover-id="${escapeHtml(p.id)}"
                      aria-label="Remover ${escapeHtml(p.nome)}"
                      class="text-xs font-semibold text-vermelho/80 hover:text-vermelho bg-white border border-creme-dark px-2.5 py-1.5 rounded-lg shrink-0"
                    >
                      Remover
                    </button>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            `
        }

        <!-- Botão de Sorteio -->
        <div class="pt-2 space-y-2">
          ${
            faltam > 0
              ? `
                <div class="bg-dourado/15 border border-dourado/40 text-pinheiro rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2">
                  <span>ℹ️</span>
                  <span>Falta${faltam > 1 ? 'm' : ''} <strong>${faltam} participante${faltam > 1 ? 's' : ''}</strong> para completar o mínimo de 3 e sortear.</span>
                </div>
              `
              : ''
          }
          <button
            type="button"
            id="amigo-btn-sortear"
            class="w-full py-3.5 rounded-xl font-bold text-base shadow-sm transition-all flex items-center justify-center gap-2 ${
              participantes.length >= 3
                ? 'bg-vermelho hover:bg-vermelho-light text-creme cursor-pointer'
                : 'bg-creme-dark text-pinheiro/45 cursor-not-allowed'
            }"
          >
            <span>🎲 Sortear Amigo Secreto</span>
          </button>
        </div>
      </section>
    `;
  }

  function renderAreaSorteio(sorteio, modo, config) {
    const total = sorteio.length;
    const jaViram = sorteio.filter((p) => p.revelado).length;
    const enviados = sorteio.filter((p) => p.enviadoWhatsapp).length;
    const progressoPct = Math.round((jaViram / total) * 100);

    return `
      <!-- Banner Sorteio Pronto -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="inline-flex items-center gap-1 text-xs font-bold text-pinheiro-light bg-pinheiro/10 px-2.5 py-0.5 rounded-full">
              ✅ Sorteio pronto (${total} pessoas)
            </span>
            <h3 class="font-serif text-lg font-bold text-pinheiro mt-1">Hora de revelar!</h3>
          </div>
          <button
            type="button"
            id="amigo-btn-refazer"
            class="text-xs font-semibold text-vermelho bg-vermelho/10 hover:bg-vermelho/15 px-3 py-1.5 rounded-lg shrink-0"
          >
            🔄 Refazer / Editar
          </button>
        </div>

        <!-- Seletor de Modo -->
        <div class="grid grid-cols-2 gap-2 p-1 bg-creme rounded-xl border border-creme-dark">
          <button
            type="button"
            data-modo="celular"
            class="py-2.5 px-2 rounded-lg text-xs font-bold transition-all ${
              modo === 'celular'
                ? 'bg-pinheiro text-creme shadow-sm'
                : 'text-pinheiro/75 hover:text-pinheiro'
            }"
          >
            📱 Passar o Celular
          </button>
          <button
            type="button"
            data-modo="whatsapp"
            class="py-2.5 px-2 rounded-lg text-xs font-bold transition-all ${
              modo === 'whatsapp'
                ? 'bg-pinheiro text-creme shadow-sm'
                : 'text-pinheiro/75 hover:text-pinheiro'
            }"
          >
            💬 Enviar no WhatsApp
          </button>
        </div>

        ${
          modo === 'celular'
            ? `
              <!-- Modo Passar o Celular -->
              <div class="space-y-3">
                <div class="bg-creme/80 rounded-xl p-3 border border-creme-dark">
                  <div class="flex items-center justify-between text-xs font-semibold text-pinheiro mb-1.5">
                    <span>Progresso das revelações</span>
                    <span>${jaViram} de ${total} já viram</span>
                  </div>
                  <div class="w-full h-2 bg-creme-dark rounded-full overflow-hidden">
                    <div class="h-full bg-pinheiro-light transition-all duration-300" style="width: ${progressoPct}%"></div>
                  </div>
                  <p class="text-xs text-pinheiro/70 mt-2">
                    Passe o celular na roda! Cada pessoa toca no <strong>próprio nome</strong> para ver em segredo quem tirou.
                  </p>
                </div>

                <div class="space-y-2">
                  ${sorteio
                    .map(
                      (par) => `
                    <button
                      type="button"
                      data-revelar-id="${escapeHtml(par.giverId)}"
                      class="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-all ${
                        par.revelado
                          ? 'bg-pinheiro/5 border-pinheiro/20'
                          : 'bg-white border-creme-dark hover:border-dourado shadow-sm'
                      }"
                    >
                      <div class="flex items-center gap-3 min-w-0">
                        <span class="w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0 ${
                          par.revelado ? 'bg-pinheiro text-creme' : 'bg-dourado/25 text-pinheiro'
                        }">
                          ${par.revelado ? '✓' : '🎁'}
                        </span>
                        <div class="min-w-0">
                          <p class="font-bold text-sm text-pinheiro truncate">${escapeHtml(par.giverName)}</p>
                          <p class="text-xs text-pinheiro/65">
                            ${par.revelado ? 'Toque se precisar ver novamente' : 'Toque para revelar seu amigo'}
                          </p>
                        </div>
                      </div>
                      <span class="text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        par.revelado
                          ? 'bg-pinheiro/15 text-pinheiro'
                          : 'bg-dourado/25 text-dourado-dark'
                      }">
                        ${par.revelado ? 'Já viu' : 'Pendente'}
                      </span>
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
            : `
              <!-- Modo Enviar no WhatsApp -->
              <div class="space-y-3">
                <div class="bg-creme/80 rounded-xl p-3 border border-creme-dark text-xs text-pinheiro/80 space-y-1">
                  <p class="font-semibold text-pinheiro">
                    Envios iniciados: ${enviados} de ${total}
                  </p>
                  <p>
                    Toque em <strong>Enviar</strong> para abrir o WhatsApp com a mensagem festiva pronta — você não precisa ler quem cada pessoa tirou!
                  </p>
                </div>

                <div class="space-y-2">
                  ${sorteio
                    .map((par) => {
                      const temNumero = Boolean(normalizarTelefoneBrasil(par.giverWhatsapp));
                      const url = montarLinkWhatsApp(par, config.valorTema);
                      return `
                        <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                          par.enviadoWhatsapp
                            ? 'bg-pinheiro/5 border-pinheiro/20'
                            : 'bg-white border-creme-dark'
                        }">
                          <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2">
                              <p class="font-bold text-sm text-pinheiro truncate">${escapeHtml(par.giverName)}</p>
                              ${
                                par.enviadoWhatsapp
                                  ? '<span class="text-[11px] font-bold text-pinheiro-light bg-pinheiro/10 px-2 py-0.5 rounded-full">Enviado ✓</span>'
                                  : ''
                              }
                            </div>
                            <p class="text-xs text-pinheiro/60 truncate mt-0.5">
                              ${
                                temNumero
                                  ? `📱 ${escapeHtml(par.giverWhatsapp)}`
                                  : 'Sem número — você escolhe o contato no WhatsApp'
                              }
                            </p>
                          </div>
                          <a
                            href="${url}"
                            target="_blank"
                            rel="noopener noreferrer"
                            data-whatsapp-id="${escapeHtml(par.giverId)}"
                            class="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-sm shrink-0 transition-colors"
                          >
                            <span>Enviar</span>
                            <span>↗</span>
                          </a>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `
        }
      </section>
    `;
  }

  function renderModalRevelacao(sorteio, config) {
    if (!modalParticipanteId || !Array.isArray(sorteio)) return '';
    const par = sorteio.find((p) => p.giverId === modalParticipanteId);
    if (!par) return '';

    return `
      <div class="fixed inset-0 z-50 bg-pinheiro/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
        <div class="bg-creme w-full max-w-sm rounded-3xl p-6 shadow-2xl border-2 border-dourado/50 text-center space-y-5">
          ${
            !modalRevelado
              ? `
                <div class="w-16 h-16 mx-auto rounded-full bg-vermelho/10 flex items-center justify-center text-3xl">
                  🤫
                </div>
                <div class="space-y-2">
                  <p class="text-xs font-bold uppercase tracking-wider text-vermelho">Confirmação de Privacidade</p>
                  <h3 class="font-serif text-2xl font-bold text-pinheiro">
                    Você é ${escapeHtml(par.giverName)}?
                  </h3>
                  <p class="text-sm text-pinheiro/75">
                    Garanta que ninguém está espiando a tela do celular antes de revelar!
                  </p>
                </div>
                <div class="space-y-2.5 pt-2">
                  <button
                    type="button"
                    id="amigo-modal-confirmar"
                    class="w-full bg-vermelho hover:bg-vermelho-light text-creme font-bold py-3.5 rounded-xl shadow-sm transition-colors"
                  >
                    Sim, sou ${escapeHtml(par.giverName)} — Revelar
                  </button>
                  <button
                    type="button"
                    id="amigo-modal-cancelar"
                    class="w-full bg-creme-dark text-pinheiro font-semibold py-2.5 rounded-xl text-sm"
                  >
                    Cancelar
                  </button>
                </div>
              `
              : `
                <div class="w-16 h-16 mx-auto rounded-full bg-pinheiro/10 flex items-center justify-center text-3xl">
                  🎁
                </div>
                <div class="space-y-2">
                  <p class="text-xs font-bold uppercase tracking-wider text-dourado-dark">
                    ${escapeHtml(par.giverName)}, seu Amigo Secreto é:
                  </p>
                  <div class="bg-white rounded-2xl p-4 border-2 border-dourado shadow-inner">
                    <p class="font-serif text-3xl font-bold text-vermelho break-words">
                      ${escapeHtml(par.receiverName)}
                    </p>
                  </div>
                </div>

                <div class="bg-white/90 rounded-2xl p-3.5 border border-creme-dark text-left space-y-2 text-sm">
                  <div>
                    <span class="text-xs font-bold uppercase text-pinheiro/60 block">Valor / Tema sugerido</span>
                    <span class="font-semibold text-pinheiro">${escapeHtml(config.valorTema || 'Livre / Combinado em família')}</span>
                  </div>
                  <div class="border-t border-creme-dark pt-2">
                    <span class="text-xs font-bold uppercase text-pinheiro/60 block">Dica de presente</span>
                    <span class="text-pinheiro/90">
                      ${
                        par.receiverDica && par.receiverDica.trim()
                          ? escapeHtml(par.receiverDica)
                          : 'Nenhuma dica cadastrada — use a criatividade!'
                      }
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  id="amigo-modal-esconder"
                  class="w-full bg-pinheiro hover:bg-pinheiro-light text-creme font-bold py-3.5 rounded-xl shadow-sm transition-colors"
                >
                  🙈 Esconder e Passar o Celular
                </button>
              `
          }
        </div>
      </div>
    `;
  }

  function renderModalConfirmarRefazer() {
    if (!modalConfirmarRefazer) return '';
    return `
      <div class="fixed inset-0 z-50 bg-pinheiro/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
        <div class="bg-creme w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-creme-dark space-y-4 text-center">
          <div class="text-3xl">🔄</div>
          <h3 class="font-serif text-xl font-bold text-pinheiro">Refazer ou editar lista?</h3>
          <p class="text-sm text-pinheiro/75">
            O sorteio atual será substituído. Se alguém já viu o resultado, avise a turma antes!
          </p>
          <div class="space-y-2 pt-1">
            <button
              type="button"
              id="amigo-confirmar-sortear-novo"
              class="w-full bg-vermelho hover:bg-vermelho-light text-creme font-bold py-3 rounded-xl text-sm"
            >
              🎲 Fazer novo sorteio agora
            </button>
            <button
              type="button"
              id="amigo-confirmar-voltar-lista"
              class="w-full bg-pinheiro hover:bg-pinheiro-light text-creme font-bold py-3 rounded-xl text-sm"
            >
              ✏️ Voltar para editar participantes
            </button>
            <button
              type="button"
              id="amigo-confirmar-fechar"
              class="w-full bg-creme-dark text-pinheiro font-semibold py-2.5 rounded-xl text-sm"
            >
              Manter sorteio atual
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function vincularEventos() {
    // Valor / Tema
    const valorInput = container.querySelector('#amigo-valor-input');
    if (valorInput) {
      valorInput.addEventListener('input', (e) => {
        setState('amigo_config', { valorTema: e.target.value });
      });
    }

    container.querySelectorAll('[data-chip-valor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const valor = btn.getAttribute('data-chip-valor');
        setState('amigo_config', { valorTema: valor });
        atualizarTela();
      });
    });

    // Formulário adicionar participante
    const formAdd = container.querySelector('#amigo-form-add');
    if (formAdd) {
      formAdd.addEventListener('submit', (e) => {
        e.preventDefault();
        const nomeEl = container.querySelector('#amigo-nome');
        const dicaEl = container.querySelector('#amigo-dica');
        const whatsEl = container.querySelector('#amigo-whatsapp');

        const nome = nomeEl.value.trim();
        const dica = dicaEl.value.trim();
        const whatsapp = whatsEl.value.trim();

        if (!nome) {
          showToast('Digite o nome do participante.', 'error');
          nomeEl.focus();
          return;
        }

        const { participantes } = carregarDados();
        const jaExiste = participantes.some((p) => p.nome.toLowerCase() === nome.toLowerCase());
        if (jaExiste) {
          showToast('Já existe um participante com esse nome! Use um apelido ou sobrenome.', 'info');
          nomeEl.focus();
          return;
        }

        participantes.push({
          id: gerarId(),
          nome,
          dica,
          whatsapp
        });

        setState('amigo_participantes', participantes);
        showToast(`${nome} entrou na lista!`, 'success');
        atualizarTela();
        const novoInput = container.querySelector('#amigo-nome');
        if (novoInput) novoInput.focus();
      });
    }

    // Remover participante
    container.querySelectorAll('[data-remover-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remover-id');
        const { participantes } = carregarDados();
        const filtrados = participantes.filter((p) => p.id !== id);
        setState('amigo_participantes', filtrados);
        atualizarTela();
      });
    });

    // Limpar lista
    const btnLimpar = container.querySelector('#amigo-limpar-lista');
    if (btnLimpar) {
      btnLimpar.addEventListener('click', () => {
        setState('amigo_participantes', []);
        setState('amigo_sorteio', null);
        showToast('Lista limpa!', 'info');
        atualizarTela();
      });
    }

    // Botão Sortear
    const btnSortear = container.querySelector('#amigo-btn-sortear');
    if (btnSortear) {
      btnSortear.addEventListener('click', realizarSorteio);
    }

    // Trocar modo (Passar o Celular / WhatsApp)
    container.querySelectorAll('[data-modo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const novoModo = btn.getAttribute('data-modo');
        setState('amigo_modo', novoModo);
        atualizarTela();
      });
    });

    // Abrir modal de revelação (Passar o Celular)
    container.querySelectorAll('[data-revelar-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalParticipanteId = btn.getAttribute('data-revelar-id');
        modalRevelado = false;
        atualizarTela();
      });
    });

    // Botões do modal de revelação
    const btnModalConfirmar = container.querySelector('#amigo-modal-confirmar');
    if (btnModalConfirmar) {
      btnModalConfirmar.addEventListener('click', () => {
        modalRevelado = true;
        atualizarTela();
      });
    }

    const btnModalCancelar = container.querySelector('#amigo-modal-cancelar');
    if (btnModalCancelar) {
      btnModalCancelar.addEventListener('click', () => {
        modalParticipanteId = null;
        modalRevelado = false;
        atualizarTela();
      });
    }

    const btnModalEsconder = container.querySelector('#amigo-modal-esconder');
    if (btnModalEsconder) {
      btnModalEsconder.addEventListener('click', () => {
        const { sorteio } = carregarDados();
        if (Array.isArray(sorteio)) {
          const atualizado = sorteio.map((par) =>
            par.giverId === modalParticipanteId ? { ...par, revelado: true } : par
          );
          setState('amigo_sorteio', atualizado);
        }
        modalParticipanteId = null;
        modalRevelado = false;
        showToast('Segredo escondido! Pode passar o celular.', 'success');
        atualizarTela();
      });
    }

    // Links do WhatsApp (marca como enviado ao clicar)
    container.querySelectorAll('[data-whatsapp-id]').forEach((link) => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('data-whatsapp-id');
        const { sorteio } = carregarDados();
        if (Array.isArray(sorteio)) {
          const atualizado = sorteio.map((par) =>
            par.giverId === id ? { ...par, enviadoWhatsapp: true } : par
          );
          setState('amigo_sorteio', atualizado);
          setTimeout(() => atualizarTela(), 150);
        }
      });
    });

    // Modal Refazer / Editar
    const btnRefazer = container.querySelector('#amigo-btn-refazer');
    if (btnRefazer) {
      btnRefazer.addEventListener('click', () => {
        modalConfirmarRefazer = true;
        atualizarTela();
      });
    }

    const btnSortearNovo = container.querySelector('#amigo-confirmar-sortear-novo');
    if (btnSortearNovo) {
      btnSortearNovo.addEventListener('click', realizarSorteio);
    }

    const btnVoltarLista = container.querySelector('#amigo-confirmar-voltar-lista');
    if (btnVoltarLista) {
      btnVoltarLista.addEventListener('click', () => {
        setState('amigo_sorteio', null);
        modalConfirmarRefazer = false;
        showToast('Você voltou para a lista de participantes.', 'info');
        atualizarTela();
      });
    }

    const btnFecharConfirm = container.querySelector('#amigo-confirmar-fechar');
    if (btnFecharConfirm) {
      btnFecharConfirm.addEventListener('click', () => {
        modalConfirmarRefazer = false;
        atualizarTela();
      });
    }
  }

  atualizarTela();
}
