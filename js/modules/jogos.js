import { getState, setState, showToast, escapeHtml } from '../storage.js';
import {
  MIMICA_PALAVRAS,
  QUIZ_PERGUNTAS,
  QUEM_SOU_EU_PERSONAGENS,
  CACA_TESOURO_PISTAS,
  ROUBA_MONTE_PASSOS
} from '../data/jogosData.js';

let activeTimerId = null;
let audioCtx = null;

function getAudioContext() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function tocarBipe(frequencia = 780, duracao = 0.12, volume = 0.22, atraso = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const agora = ctx.currentTime + atraso;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequencia, agora);

    gain.gain.setValueAtTime(0.001, agora);
    gain.gain.exponentialRampToValueAtTime(volume, agora + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, agora + duracao);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(agora);
    osc.stop(agora + duracao + 0.02);
  } catch {
    // Ignora silenciosamente se áudio estiver bloqueado pelo navegador
  }
}

function tocarAlarmeFinal() {
  tocarBipe(880, 0.14, 0.26, 0);
  tocarBipe(880, 0.14, 0.26, 0.18);
  tocarBipe(1174.66, 0.45, 0.3, 0.36);
}

function limparTimerGlobal() {
  if (activeTimerId !== null) {
    clearInterval(activeTimerId);
    activeTimerId = null;
  }
}

async function copiarTexto(texto, mensagemSucesso) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(texto);
      showToast(mensagemSucesso, 'success');
      return;
    }
  } catch {
    // Fallback abaixo
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast(mensagemSucesso, 'success');
  } catch {
    showToast('Não foi possível copiar automaticamente. Selecione e copie manualmente.', 'error');
  }
}

const NIVEL_LABEL = {
  facil: { texto: 'Fácil', classe: 'bg-pinheiro/10 text-pinheiro' },
  medio: { texto: 'Médio', classe: 'bg-dourado/25 text-dourado-dark' },
  dificil: { texto: 'Difícil', classe: 'bg-vermelho/10 text-vermelho' }
};

export function render(container) {
  limparTimerGlobal();

  // Estado local da Mímica (cronômetro + carta visível)
  const DURACAO_TOTAL = 60;
  let segundosRestantes = DURACAO_TOTAL;
  let timerRodando = false;
  let tempoEsgotado = false;
  let somAtivo = getState('jogos_som_ativo', true);
  let palavraOculta = false;

  // Estado local do Quem Sou Eu
  let personagemAtual = null;
  let personagensUsados = [];
  let telaCheiaPersonagem = false;

  const getAbaAtiva = () => getState('jogos_tab', 'mimica');
  const getMimicaState = () =>
    getState('jogos_mimica', {
      filtro: 'todas',
      usadas: [],
      atualId: null
    });

  const getQuizState = () =>
    getState('jogos_quiz', {
      indice: 0,
      revelada: false,
      finalizado: false,
      timeA: 'Time Panetone',
      timeB: 'Time Rabanada',
      pontosA: 0,
      pontosB: 0
    });

  function formatarTempo(seg) {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function atualizarVisualTimer() {
    const displayEl = container.querySelector('#mimica-timer-display');
    const barEl = container.querySelector('#mimica-timer-bar');
    const statusEl = container.querySelector('#mimica-timer-status');
    const btnToggle = container.querySelector('#mimica-btn-toggle');

    if (!displayEl || !barEl) {
      // Usuário saiu da aba Mímica ou da seção Jogos
      limparTimerGlobal();
      timerRodando = false;
      return;
    }

    displayEl.textContent = formatarTempo(segundosRestantes);

    // Cor do texto e barra conforme tempo restante
    const pct = Math.max(0, Math.min(100, (segundosRestantes / DURACAO_TOTAL) * 100));
    barEl.style.width = `${pct}%`;

    displayEl.classList.remove('text-pinheiro', 'text-dourado-dark', 'text-vermelho', 'animate-pulse');
    barEl.classList.remove('bg-pinheiro-light', 'bg-dourado', 'bg-vermelho');

    if (segundosRestantes <= 5) {
      displayEl.classList.add('text-vermelho');
      if (timerRodando || tempoEsgotado) displayEl.classList.add('animate-pulse');
      barEl.classList.add('bg-vermelho');
    } else if (segundosRestantes <= 15) {
      displayEl.classList.add('text-dourado-dark');
      barEl.classList.add('bg-dourado');
    } else {
      displayEl.classList.add('text-pinheiro');
      barEl.classList.add('bg-pinheiro-light');
    }

    if (statusEl) {
      if (tempoEsgotado) {
        statusEl.innerHTML = `<span class="inline-flex items-center gap-1.5 bg-vermelho text-creme text-xs font-bold px-3 py-1 rounded-full">⏰ Tempo Esgotado!</span>`;
      } else if (timerRodando && segundosRestantes <= 5) {
        statusEl.innerHTML = `<span class="text-xs font-bold text-vermelho">🔥 Últimos segundos!</span>`;
      } else if (timerRodando) {
        statusEl.innerHTML = `<span class="text-xs font-semibold text-pinheiro-light">Valendo! Sem falar nem apontar objetos!</span>`;
      } else if (segundosRestantes < DURACAO_TOTAL) {
        statusEl.innerHTML = `<span class="text-xs font-semibold text-dourado-dark">Cronômetro pausado</span>`;
      } else {
        statusEl.innerHTML = `<span class="text-xs text-pinheiro/65">60 segundos por rodada</span>`;
      }
    }

    if (btnToggle) {
      if (timerRodando) {
        btnToggle.textContent = '⏸️ Pausar';
        btnToggle.className =
          'flex-1 py-3 rounded-xl font-bold text-sm bg-dourado text-pinheiro hover:bg-dourado-dark hover:text-creme transition-colors shadow-sm';
      } else {
        btnToggle.textContent = segundosRestantes === 0 ? '▶️ Novo minuto' : '▶️ Iniciar';
        btnToggle.className =
          'flex-1 py-3 rounded-xl font-bold text-sm bg-pinheiro hover:bg-pinheiro-light text-creme transition-colors shadow-sm';
      }
    }
  }

  function iniciarOuPausarTimer() {
    if (timerRodando) {
      limparTimerGlobal();
      timerRodando = false;
      atualizarVisualTimer();
      return;
    }

    // Desbloqueia Web Audio na interação do usuário
    if (somAtivo) getAudioContext();

    if (segundosRestantes <= 0) {
      segundosRestantes = DURACAO_TOTAL;
    }
    tempoEsgotado = false;
    timerRodando = true;
    atualizarVisualTimer();

    limparTimerGlobal();
    activeTimerId = setInterval(() => {
      // Verifica se o container ainda está montado na aba Mímica
      if (!document.body.contains(container) || !container.querySelector('#mimica-timer-display')) {
        limparTimerGlobal();
        timerRodando = false;
        return;
      }

      segundosRestantes = Math.max(0, segundosRestantes - 1);

      if (segundosRestantes > 0 && segundosRestantes <= 5) {
        if (somAtivo) tocarBipe(740, 0.1, 0.22);
      } else if (segundosRestantes === 0) {
        limparTimerGlobal();
        timerRodando = false;
        tempoEsgotado = true;
        if (somAtivo) tocarAlarmeFinal();
        showToast('⏰ Tempo esgotado!', 'info');
      }

      atualizarVisualTimer();
    }, 1000);
  }

  function resetarTimer() {
    limparTimerGlobal();
    timerRodando = false;
    tempoEsgotado = false;
    segundosRestantes = DURACAO_TOTAL;
    atualizarVisualTimer();
  }

  function sortearPalavraMimica() {
    const state = getMimicaState();
    const pool =
      state.filtro === 'todas'
        ? MIMICA_PALAVRAS
        : MIMICA_PALAVRAS.filter((p) => p.nivel === state.filtro);

    let usadas = Array.isArray(state.usadas) ? [...state.usadas] : [];
    let disponiveis = pool.filter((p) => !usadas.includes(p.id));

    if (disponiveis.length === 0) {
      // Esgotou o baralho desse filtro: limpa os IDs desse filtro e reembaralha
      const idsDoPool = new Set(pool.map((p) => p.id));
      usadas = usadas.filter((id) => !idsDoPool.has(id));
      disponiveis = [...pool];
      showToast('Todas as cartas desse filtro já saíram! Baralho embaralhado novamente.', 'info');
    }

    const escolhida = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    usadas.push(escolhida.id);
    palavraOculta = false;

    setState('jogos_mimica', {
      ...state,
      usadas,
      atualId: escolhida.id
    });

    resetarTimer();
    atualizarTela();
  }

  function sortearPersonagem() {
    let disponiveis = QUEM_SOU_EU_PERSONAGENS.filter((p) => !personagensUsados.includes(p));
    if (disponiveis.length === 0) {
      personagensUsados = [];
      disponiveis = [...QUEM_SOU_EU_PERSONAGENS];
      showToast('Todos os personagens já saíram! Reiniciando baralho.', 'info');
    }
    const escolhido = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    personagensUsados.push(escolhido);
    personagemAtual = escolhido;
    atualizarTela();
  }

  function atualizarTela() {
    const aba = getAbaAtiva();
    if (aba !== 'mimica') {
      limparTimerGlobal();
      timerRodando = false;
    }

    container.innerHTML = `
      <div class="space-y-5 pb-6">
        <!-- Cabeçalho -->
        <section class="bg-vermelho text-creme rounded-2xl p-5 shadow-sm">
          <span class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-creme/90 bg-white/15 px-2.5 py-1 rounded-full mb-2">
            🎲 Diversão garantida na sala
          </span>
          <h2 class="font-serif text-2xl font-bold leading-tight">Diversão &amp; Quiz</h2>
          <p class="text-sm text-creme/85 mt-1">
            Mímica com cronômetro, Quiz da Família com placar e brincadeiras custo zero para animar a noite!
          </p>
        </section>

        <!-- Sub-abas -->
        <nav class="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-2xl border border-creme-dark shadow-sm" aria-label="Jogos de Natal">
          <button
            type="button"
            data-jogos-tab="mimica"
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
              aba === 'mimica'
                ? 'bg-pinheiro text-creme shadow-sm'
                : 'text-pinheiro/75 hover:bg-creme'
            }"
          >
            🎭 Mímica
          </button>
          <button
            type="button"
            data-jogos-tab="quiz"
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
              aba === 'quiz'
                ? 'bg-pinheiro text-creme shadow-sm'
                : 'text-pinheiro/75 hover:bg-creme'
            }"
          >
            🧠 Quiz (20)
          </button>
          <button
            type="button"
            data-jogos-tab="brincadeiras"
            class="py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
              aba === 'brincadeiras'
                ? 'bg-pinheiro text-creme shadow-sm'
                : 'text-pinheiro/75 hover:bg-creme'
            }"
          >
            🎉 Brincadeiras
          </button>
        </nav>

        ${aba === 'mimica' ? renderMimica() : ''}
        ${aba === 'quiz' ? renderQuiz() : ''}
        ${aba === 'brincadeiras' ? renderBrincadeiras() : ''}
      </div>

      ${renderModalTelaCheiaPersonagem()}
    `;

    vincularEventos();
    if (aba === 'mimica') {
      atualizarVisualTimer();
    }
  }

  function renderMimica() {
    const state = getMimicaState();
    const pool =
      state.filtro === 'todas'
        ? MIMICA_PALAVRAS
        : MIMICA_PALAVRAS.filter((p) => p.nivel === state.filtro);

    const usadasNoPool = pool.filter((p) => (state.usadas || []).includes(p.id)).length;
    const restantes = pool.length - usadasNoPool;
    const palavraAtual = MIMICA_PALAVRAS.find((p) => p.id === state.atualId) || null;
    const nivelInfo = palavraAtual ? NIVEL_LABEL[palavraAtual.nivel] : null;

    const filtros = [
      { id: 'todas', label: `Todas (${MIMICA_PALAVRAS.length})` },
      { id: 'facil', label: 'Fácil' },
      { id: 'medio', label: 'Médio' },
      { id: 'dificil', label: 'Difícil' }
    ];

    return `
      <div class="space-y-4">
        <!-- Filtro de Dificuldade -->
        <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-pinheiro/70">Nível das cartas</span>
            <span class="text-xs font-semibold text-pinheiro-light">
              ${usadasNoPool} de ${pool.length} usadas (${restantes} restantes)
            </span>
          </div>
          <div class="flex flex-wrap gap-2">
            ${filtros
              .map(
                (f) => `
              <button
                type="button"
                data-mimica-filtro="${f.id}"
                class="px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  state.filtro === f.id
                    ? 'bg-pinheiro text-creme'
                    : 'bg-creme text-pinheiro/80 border border-creme-dark hover:bg-creme-dark/60'
                }"
              >
                ${f.label}
              </button>
            `
              )
              .join('')}
          </div>
        </section>

        <!-- Carta da Palavra -->
        <section class="bg-white rounded-2xl p-5 border-2 border-dourado/50 shadow-sm text-center space-y-4">
          ${
            palavraAtual
              ? `
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold px-2.5 py-1 rounded-full ${nivelInfo.classe}">
                    Nível: ${nivelInfo.texto}
                  </span>
                  <button
                    type="button"
                    id="mimica-btn-ocultar"
                    class="text-xs font-semibold text-pinheiro/70 hover:text-pinheiro underline"
                  >
                    ${palavraOculta ? '👁️ Mostrar carta' : '🙈 Esconder carta'}
                  </button>
                </div>

                <div class="min-h-[112px] flex items-center justify-center bg-creme rounded-2xl p-5 border border-creme-dark">
                  ${
                    palavraOculta
                      ? `<p class="text-sm font-semibold text-pinheiro/55">Carta escondida! Toque em "Mostrar carta" quando só o mímico estiver olhando.</p>`
                      : `<p class="font-serif text-2xl font-bold text-pinheiro leading-snug">${escapeHtml(palavraAtual.texto)}</p>`
                  }
                </div>
              `
              : `
                <div class="min-h-[112px] flex flex-col items-center justify-center bg-creme rounded-2xl p-5 border border-dashed border-dourado/60">
                  <span class="text-3xl mb-2">🎭</span>
                  <p class="font-serif text-lg font-bold text-pinheiro">Pronto para começar?</p>
                  <p class="text-xs text-pinheiro/70 mt-1">
                    Sorteie uma carta, mostre apenas para quem vai fazer a mímica e solte o cronômetro!
                  </p>
                </div>
              `
          }

          <button
            type="button"
            id="mimica-btn-sortear"
            class="w-full py-3.5 rounded-xl bg-vermelho hover:bg-vermelho-light text-creme font-bold text-base shadow-sm transition-colors"
          >
            🎲 Sortear Nova Palavra
          </button>
        </section>

        <!-- Cronômetro 60s -->
        <section class="bg-white rounded-2xl p-5 border border-creme-dark shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-serif text-lg font-bold text-pinheiro">⏱️ Cronômetro</h3>
            <button
              type="button"
              id="mimica-btn-som"
              class="text-xs font-semibold px-2.5 py-1 rounded-full border border-creme-dark bg-creme text-pinheiro"
            >
              ${somAtivo ? '🔊 Som ligado' : '🔇 Mudo'}
            </button>
          </div>

          <div class="text-center space-y-2">
            <div id="mimica-timer-display" class="font-serif text-5xl font-bold tabular-nums text-pinheiro">
              ${formatarTempo(segundosRestantes)}
            </div>
            <div id="mimica-timer-status" class="min-h-[24px] flex items-center justify-center"></div>
          </div>

          <!-- Barra de Progresso -->
          <div class="w-full h-3 bg-creme-dark rounded-full overflow-hidden">
            <div
              id="mimica-timer-bar"
              class="h-full bg-pinheiro-light transition-all duration-300 rounded-full"
              style="width: ${(segundosRestantes / DURACAO_TOTAL) * 100}%"
            ></div>
          </div>

          <div class="flex gap-2.5">
            <button
              type="button"
              id="mimica-btn-toggle"
              class="flex-1 py-3 rounded-xl font-bold text-sm bg-pinheiro hover:bg-pinheiro-light text-creme transition-colors shadow-sm"
            >
              ▶️ Iniciar
            </button>
            <button
              type="button"
              id="mimica-btn-reset"
              class="px-4 py-3 rounded-xl font-bold text-sm bg-creme-dark text-pinheiro hover:bg-dourado/30 transition-colors"
            >
              🔄 Resetar
            </button>
          </div>
        </section>
      </div>
    `;
  }

  function renderQuiz() {
    const q = getQuizState();
    const total = QUIZ_PERGUNTAS.length;
    const indiceSeguro = Math.max(0, Math.min(total - 1, q.indice || 0));
    const perguntaAtual = QUIZ_PERGUNTAS[indiceSeguro];
    const progressoPct = Math.round(((indiceSeguro + 1) / total) * 100);

    // Placar sempre visível
    const placarHtml = `
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-pinheiro/70">🏆 Placar das Equipes</span>
          <span class="text-[11px] text-pinheiro/55">Toque no nome para editar</span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <!-- Time A -->
          <div class="bg-creme/80 rounded-xl p-3 border border-creme-dark text-center space-y-2">
            <input
              type="text"
              id="quiz-nome-a"
              value="${escapeHtml(q.timeA)}"
              aria-label="Nome da Equipe 1"
              class="w-full text-center font-bold text-xs text-pinheiro bg-white/80 border border-creme-dark rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-dourado"
            />
            <div class="font-serif text-3xl font-bold text-pinheiro tabular-nums">${q.pontosA}</div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-quiz-ponto="A:-1"
                aria-label="Remover 1 ponto de ${escapeHtml(q.timeA)}"
                class="w-9 py-2 rounded-lg bg-creme-dark text-pinheiro font-bold text-xs hover:bg-dourado/30"
              >
                -1
              </button>
              <button
                type="button"
                data-quiz-ponto="A:1"
                class="flex-1 py-2 rounded-lg bg-pinheiro hover:bg-pinheiro-light text-creme font-bold text-xs shadow-sm"
              >
                +1 Ponto
              </button>
            </div>
          </div>

          <!-- Time B -->
          <div class="bg-creme/80 rounded-xl p-3 border border-creme-dark text-center space-y-2">
            <input
              type="text"
              id="quiz-nome-b"
              value="${escapeHtml(q.timeB)}"
              aria-label="Nome da Equipe 2"
              class="w-full text-center font-bold text-xs text-vermelho bg-white/80 border border-creme-dark rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-dourado"
            />
            <div class="font-serif text-3xl font-bold text-vermelho tabular-nums">${q.pontosB}</div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                data-quiz-ponto="B:-1"
                aria-label="Remover 1 ponto de ${escapeHtml(q.timeB)}"
                class="w-9 py-2 rounded-lg bg-creme-dark text-pinheiro font-bold text-xs hover:bg-dourado/30"
              >
                -1
              </button>
              <button
                type="button"
                data-quiz-ponto="B:1"
                class="flex-1 py-2 rounded-lg bg-vermelho hover:bg-vermelho-light text-creme font-bold text-xs shadow-sm"
              >
                +1 Ponto
              </button>
            </div>
          </div>
        </div>
      </section>
    `;

    if (q.finalizado) {
      let tituloVencedor = 'Empate Natalino! 🤝';
      let subtitulo = 'As duas equipes mandaram muito bem! Todo mundo merece repetir o pavê!';
      if (q.pontosA > q.pontosB) {
        tituloVencedor = `${q.timeA} venceu! 🏆`;
        subtitulo = `Vitória de ${q.pontosA} x ${q.pontosB}! Parabéns aos campeões da ceia!`;
      } else if (q.pontosB > q.pontosA) {
        tituloVencedor = `${q.timeB} venceu! 🏆`;
        subtitulo = `Vitória de ${q.pontosB} x ${q.pontosA}! Parabéns aos campeões da ceia!`;
      }

      return `
        <div class="space-y-4">
          ${placarHtml}

          <section class="bg-white rounded-2xl p-6 border-2 border-dourado shadow-sm text-center space-y-4">
            <div class="text-5xl">🎄🏆🎄</div>
            <div class="space-y-1.5">
              <p class="text-xs font-bold uppercase tracking-wider text-dourado-dark">Fim das 20 perguntas</p>
              <h3 class="font-serif text-2xl font-bold text-pinheiro">${escapeHtml(tituloVencedor)}</h3>
              <p class="text-sm text-pinheiro/80">${escapeHtml(subtitulo)}</p>
            </div>
            <div class="pt-2 space-y-2">
              <button
                type="button"
                id="quiz-btn-reiniciar"
                class="w-full py-3.5 rounded-xl bg-pinheiro hover:bg-pinheiro-light text-creme font-bold text-sm shadow-sm"
              >
                🔄 Jogar Novamente
              </button>
              <button
                type="button"
                id="quiz-btn-voltar-ultima"
                class="w-full py-2.5 rounded-xl bg-creme-dark text-pinheiro font-semibold text-xs"
              >
                ← Voltar para a pergunta 20
              </button>
            </div>
          </section>
        </div>
      `;
    }

    return `
      <div class="space-y-4">
        ${placarHtml}

        <!-- Progresso -->
        <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm space-y-2">
          <div class="flex items-center justify-between text-xs font-bold text-pinheiro">
            <span>Pergunta ${indiceSeguro + 1} de ${total}</span>
            <span class="text-pinheiro-light">${progressoPct}%</span>
          </div>
          <div class="w-full h-2.5 bg-creme-dark rounded-full overflow-hidden">
            <div class="h-full bg-pinheiro-light transition-all duration-300 rounded-full" style="width: ${progressoPct}%"></div>
          </div>
        </section>

        <!-- Card da Pergunta -->
        <section class="bg-white rounded-2xl p-5 border border-creme-dark shadow-sm space-y-4">
          <div class="flex items-center justify-between gap-2">
            <span class="inline-flex items-center text-xs font-bold text-dourado-dark bg-dourado/20 px-2.5 py-1 rounded-full">
              ${escapeHtml(perguntaAtual.categoria)}
            </span>
            <span class="text-xs font-semibold text-pinheiro/50">#${perguntaAtual.id}</span>
          </div>

          <p class="font-serif text-xl font-bold text-pinheiro leading-snug">
            ${escapeHtml(perguntaAtual.pergunta)}
          </p>

          ${
            !q.revelada
              ? `
                <button
                  type="button"
                  id="quiz-btn-revelar"
                  class="w-full py-3.5 rounded-xl bg-dourado hover:bg-dourado-dark text-pinheiro hover:text-creme font-bold text-sm transition-colors shadow-sm"
                >
                  👀 Revelar Resposta
                </button>
              `
              : `
                <div class="space-y-3 pt-1">
                  <div class="bg-pinheiro/10 border border-pinheiro/25 rounded-xl p-3.5 space-y-1">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-pinheiro-light block">
                      ✅ Resposta certa
                    </span>
                    <p class="font-bold text-base text-pinheiro">
                      ${escapeHtml(perguntaAtual.resposta)}
                    </p>
                  </div>

                  <div class="bg-creme border border-dourado/40 rounded-xl p-3.5 space-y-1">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-dourado-dark block">
                      ✨ Curiosidade
                    </span>
                    <p class="text-xs text-pinheiro/85 leading-relaxed">
                      ${escapeHtml(perguntaAtual.curiosidade)}
                    </p>
                  </div>

                  <p class="text-[11px] text-center text-pinheiro/60">
                    Não esqueça de marcar <strong>+1 Ponto</strong> no placar acima para quem acertou!
                  </p>
                </div>
              `
          }

          <!-- Navegação entre perguntas -->
          <div class="flex items-center gap-2.5 pt-2 border-t border-creme-dark">
            <button
              type="button"
              id="quiz-btn-anterior"
              ${indiceSeguro === 0 ? 'disabled' : ''}
              class="px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                indiceSeguro === 0
                  ? 'bg-creme text-pinheiro/35 cursor-not-allowed'
                  : 'bg-creme-dark text-pinheiro hover:bg-dourado/30'
              }"
            >
              ← Anterior
            </button>
            <button
              type="button"
              id="quiz-btn-proxima"
              class="flex-1 py-2.5 rounded-xl text-xs font-bold bg-pinheiro hover:bg-pinheiro-light text-creme shadow-sm transition-colors"
            >
              ${indiceSeguro === total - 1 ? '🏆 Ver Resultado Final' : 'Próxima Pergunta →'}
            </button>
          </div>
        </section>

        <div class="text-center">
          <button
            type="button"
            id="quiz-btn-reset-discreto"
            class="text-xs font-semibold text-pinheiro/60 hover:text-vermelho underline"
          >
            Reiniciar Quiz e zerar placar
          </button>
        </div>
      </div>
    `;
  }

  function renderBrincadeiras() {
    return `
      <div class="space-y-5">
        <!-- 1. Quem Sou Eu na Testa -->
        <section class="bg-white rounded-2xl p-5 border border-creme-dark shadow-sm space-y-4">
          <div class="flex items-start gap-3">
            <span class="w-10 h-10 rounded-xl bg-vermelho/10 text-vermelho flex items-center justify-center text-xl shrink-0">
              🤔
            </span>
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-dourado-dark">Custo Zero • Risada na hora</span>
              <h3 class="font-serif text-xl font-bold text-pinheiro">Quem Sou Eu na Testa</h3>
            </div>
          </div>

          <ol class="text-xs text-pinheiro/85 space-y-1.5 list-decimal list-inside bg-creme/80 p-3.5 rounded-xl border border-creme-dark">
            <li>Sorteie um personagem natalino abaixo <strong>sem deixar o jogador ver</strong>.</li>
            <li>O jogador segura o celular na testa com a tela virada para a família.</li>
            <li>Ele faz perguntas de <strong>"Sim" ou "Não"</strong> (ex: "Eu sou comida?", "Eu uso roupa vermelha?") até adivinhar quem é!</li>
          </ol>

          ${
            personagemAtual
              ? `
                <div class="bg-pinheiro text-creme rounded-2xl p-5 text-center space-y-3 shadow-inner">
                  <span class="text-[11px] font-bold uppercase tracking-wider text-dourado">Personagem sorteado</span>
                  <p class="font-serif text-2xl font-bold leading-tight">${escapeHtml(personagemAtual)}</p>
                  <button
                    type="button"
                    id="brinc-btn-tela-cheia"
                    class="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-creme text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                  >
                    📱 Abrir em Tela Cheia (para a testa)
                  </button>
                </div>
              `
              : ''
          }

          <button
            type="button"
            id="brinc-btn-sortear-personagem"
            class="w-full py-3.5 rounded-xl bg-vermelho hover:bg-vermelho-light text-creme font-bold text-sm shadow-sm transition-colors"
          >
            🎲 Sortear Personagem Natalino (${QUEM_SOU_EU_PERSONAGENS.length} opções)
          </button>
        </section>

        <!-- 2. Caça ao Tesouro em Casa -->
        <section class="bg-white rounded-2xl p-5 border border-creme-dark shadow-sm space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-start gap-3">
              <span class="w-10 h-10 rounded-xl bg-pinheiro/10 text-pinheiro flex items-center justify-center text-xl shrink-0">
                🗺️
              </span>
              <div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-dourado-dark">Perfeito com crianças</span>
                <h3 class="font-serif text-xl font-bold text-pinheiro">Caça ao Tesouro em Casa</h3>
              </div>
            </div>
          </div>

          <p class="text-xs text-pinheiro/80 leading-relaxed bg-creme/80 p-3.5 rounded-xl border border-creme-dark">
            <strong>Como brincar:</strong> Escreva as 6 pistas abaixo em papeizinhos (ou mande no WhatsApp de quem vai guiar). Esconda a pista 2 no local da pista 1, a pista 3 no local da pista 2, e assim por diante até o prêmio (uma caixa de bombons ou lembrancinha) na Árvore de Natal!
          </p>

          <button
            type="button"
            id="brinc-btn-copiar-todas"
            class="w-full py-2.5 rounded-xl bg-pinheiro hover:bg-pinheiro-light text-creme font-bold text-xs shadow-sm transition-colors"
          >
            📋 Copiar todas as 6 pistas de uma vez
          </button>

          <div class="space-y-2.5">
            ${CACA_TESOURO_PISTAS.map(
              (p) => `
              <div class="rounded-xl border border-creme-dark bg-creme/60 p-3.5 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold text-pinheiro flex items-center gap-1.5">
                    <span>${p.icone}</span>
                    <span>Pista ${p.numero} • ${escapeHtml(p.local)}</span>
                  </span>
                  <button
                    type="button"
                    data-copiar-pista="${p.numero}"
                    class="text-[11px] font-bold text-pinheiro bg-white border border-creme-dark hover:border-dourado px-2.5 py-1 rounded-lg shrink-0"
                  >
                    Copiar
                  </button>
                </div>
                <p class="text-sm font-serif italic text-pinheiro leading-snug">
                  "${escapeHtml(p.rima)}"
                </p>
                <p class="text-[11px] text-pinheiro/65">
                  📍 ${escapeHtml(p.dicaEsconderijo)}
                </p>
              </div>
            `
            ).join('')}
          </div>
        </section>

        <!-- 3. Passa o Presente (Rouba-Monte) -->
        <section class="bg-white rounded-2xl p-5 border border-creme-dark shadow-sm space-y-4">
          <div class="flex items-start gap-3">
            <span class="w-10 h-10 rounded-xl bg-dourado/25 text-pinheiro flex items-center justify-center text-xl shrink-0">
              🎁
            </span>
            <div>
              <span class="text-[11px] font-bold uppercase tracking-wider text-dourado-dark">Sucesso com adultos e jovens</span>
              <h3 class="font-serif text-xl font-bold text-pinheiro">Passa o Presente (Rouba-Monte)</h3>
            </div>
          </div>

          <div class="space-y-2.5">
            ${ROUBA_MONTE_PASSOS.map(
              (item) => `
              <div class="flex items-start gap-3 bg-creme/70 p-3.5 rounded-xl border border-creme-dark">
                <span class="w-6 h-6 rounded-full bg-pinheiro text-creme text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  ${item.passo}
                </span>
                <div class="space-y-0.5">
                  <h4 class="text-sm font-bold text-pinheiro">${escapeHtml(item.titulo)}</h4>
                  <p class="text-xs text-pinheiro/80 leading-relaxed">${escapeHtml(item.texto)}</p>
                </div>
              </div>
            `
            ).join('')}
          </div>

          <div class="bg-dourado/15 border border-dourado/40 rounded-xl p-3 text-xs text-pinheiro">
            <strong>💡 Dica bônus:</strong> Vale colocar 1 presente "pegadinha" engraçado bem embrulhado (como uma esponja de louça ou um pacote de uva passa) no meio das lembrancinhas boas — rende as melhores gargalhadas da noite!
          </div>
        </section>
      </div>
    `;
  }

  function renderModalTelaCheiaPersonagem() {
    if (!telaCheiaPersonagem || !personagemAtual) return '';
    return `
      <div class="fixed inset-0 z-50 bg-pinheiro text-creme flex flex-col items-center justify-between p-6 text-center" role="dialog" aria-modal="true">
        <div class="text-xs font-bold uppercase tracking-widest text-dourado pt-4">
          🎄 Quem Sou Eu na Testa 🎄
        </div>
        <div class="px-2">
          <p class="font-serif text-4xl sm:text-5xl font-bold leading-tight break-words">
            ${escapeHtml(personagemAtual)}
          </p>
        </div>
        <div class="w-full max-w-xs space-y-2.5 pb-4">
          <button
            type="button"
            id="brinc-tela-cheia-proximo"
            class="w-full py-3.5 rounded-xl bg-vermelho hover:bg-vermelho-light text-creme font-bold text-sm"
          >
            🎲 Próximo Personagem
          </button>
          <button
            type="button"
            id="brinc-tela-cheia-fechar"
            class="w-full py-3 rounded-xl bg-white/15 hover:bg-white/25 text-creme font-semibold text-sm"
          >
            Fechar tela cheia
          </button>
        </div>
      </div>
    `;
  }

  function vincularEventos() {
    // Sub-abas
    container.querySelectorAll('[data-jogos-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const novaAba = btn.getAttribute('data-jogos-tab');
        if (novaAba !== getAbaAtiva()) {
          limparTimerGlobal();
          timerRodando = false;
          setState('jogos_tab', novaAba);
          atualizarTela();
        }
      });
    });

    // === Eventos Mímica ===
    container.querySelectorAll('[data-mimica-filtro]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filtro = btn.getAttribute('data-mimica-filtro');
        const state = getMimicaState();
        setState('jogos_mimica', { ...state, filtro });
        atualizarTela();
      });
    });

    const btnSortearMimica = container.querySelector('#mimica-btn-sortear');
    if (btnSortearMimica) {
      btnSortearMimica.addEventListener('click', sortearPalavraMimica);
    }

    const btnOcultarMimica = container.querySelector('#mimica-btn-ocultar');
    if (btnOcultarMimica) {
      btnOcultarMimica.addEventListener('click', () => {
        palavraOculta = !palavraOculta;
        atualizarTela();
      });
    }

    const btnToggleTimer = container.querySelector('#mimica-btn-toggle');
    if (btnToggleTimer) {
      btnToggleTimer.addEventListener('click', iniciarOuPausarTimer);
    }

    const btnResetTimer = container.querySelector('#mimica-btn-reset');
    if (btnResetTimer) {
      btnResetTimer.addEventListener('click', resetarTimer);
    }

    const btnSom = container.querySelector('#mimica-btn-som');
    if (btnSom) {
      btnSom.addEventListener('click', () => {
        somAtivo = !somAtivo;
        setState('jogos_som_ativo', somAtivo);
        if (somAtivo) tocarBipe(880, 0.08, 0.16);
        atualizarTela();
      });
    }

    // === Eventos Quiz ===
    const inputNomeA = container.querySelector('#quiz-nome-a');
    if (inputNomeA) {
      inputNomeA.addEventListener('input', (e) => {
        const q = getQuizState();
        setState('jogos_quiz', { ...q, timeA: e.target.value || 'Time Panetone' });
      });
    }

    const inputNomeB = container.querySelector('#quiz-nome-b');
    if (inputNomeB) {
      inputNomeB.addEventListener('input', (e) => {
        const q = getQuizState();
        setState('jogos_quiz', { ...q, timeB: e.target.value || 'Time Rabanada' });
      });
    }

    container.querySelectorAll('[data-quiz-ponto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [time, deltaStr] = btn.getAttribute('data-quiz-ponto').split(':');
        const delta = Number(deltaStr);
        const q = getQuizState();
        if (time === 'A') {
          q.pontosA = Math.max(0, (q.pontosA || 0) + delta);
        } else {
          q.pontosB = Math.max(0, (q.pontosB || 0) + delta);
        }
        setState('jogos_quiz', q);
        atualizarTela();
      });
    });

    const btnRevelar = container.querySelector('#quiz-btn-revelar');
    if (btnRevelar) {
      btnRevelar.addEventListener('click', () => {
        const q = getQuizState();
        setState('jogos_quiz', { ...q, revelada: true });
        atualizarTela();
      });
    }

    const btnAnterior = container.querySelector('#quiz-btn-anterior');
    if (btnAnterior) {
      btnAnterior.addEventListener('click', () => {
        const q = getQuizState();
        if (q.indice > 0) {
          setState('jogos_quiz', { ...q, indice: q.indice - 1, revelada: false });
          atualizarTela();
        }
      });
    }

    const btnProxima = container.querySelector('#quiz-btn-proxima');
    if (btnProxima) {
      btnProxima.addEventListener('click', () => {
        const q = getQuizState();
        if (q.indice < QUIZ_PERGUNTAS.length - 1) {
          setState('jogos_quiz', { ...q, indice: q.indice + 1, revelada: false });
        } else {
          setState('jogos_quiz', { ...q, finalizado: true });
        }
        atualizarTela();
      });
    }

    const reiniciarQuiz = () => {
      const q = getQuizState();
      setState('jogos_quiz', {
        ...q,
        indice: 0,
        revelada: false,
        finalizado: false,
        pontosA: 0,
        pontosB: 0
      });
      showToast('Quiz reiniciado! Boa sorte às equipes!', 'success');
      atualizarTela();
    };

    const btnReiniciar = container.querySelector('#quiz-btn-reiniciar');
    if (btnReiniciar) btnReiniciar.addEventListener('click', reiniciarQuiz);

    const btnResetDiscreto = container.querySelector('#quiz-btn-reset-discreto');
    if (btnResetDiscreto) btnResetDiscreto.addEventListener('click', reiniciarQuiz);

    const btnVoltarUltima = container.querySelector('#quiz-btn-voltar-ultima');
    if (btnVoltarUltima) {
      btnVoltarUltima.addEventListener('click', () => {
        const q = getQuizState();
        setState('jogos_quiz', {
          ...q,
          finalizado: false,
          indice: QUIZ_PERGUNTAS.length - 1
        });
        atualizarTela();
      });
    }

    // === Eventos Brincadeiras ===
    const btnSortearPersonagem = container.querySelector('#brinc-btn-sortear-personagem');
    if (btnSortearPersonagem) {
      btnSortearPersonagem.addEventListener('click', sortearPersonagem);
    }

    const btnTelaCheia = container.querySelector('#brinc-btn-tela-cheia');
    if (btnTelaCheia) {
      btnTelaCheia.addEventListener('click', () => {
        telaCheiaPersonagem = true;
        atualizarTela();
      });
    }

    const btnTelaCheiaProximo = container.querySelector('#brinc-tela-cheia-proximo');
    if (btnTelaCheiaProximo) {
      btnTelaCheiaProximo.addEventListener('click', sortearPersonagem);
    }

    const btnTelaCheiaFechar = container.querySelector('#brinc-tela-cheia-fechar');
    if (btnTelaCheiaFechar) {
      btnTelaCheiaFechar.addEventListener('click', () => {
        telaCheiaPersonagem = false;
        atualizarTela();
      });
    }

    // Copiar pista individual
    container.querySelectorAll('[data-copiar-pista]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const num = Number(btn.getAttribute('data-copiar-pista'));
        const pista = CACA_TESOURO_PISTAS.find((p) => p.numero === num);
        if (pista) {
          const texto = `Pista ${pista.numero} (${pista.local}):\n"${pista.rima}"`;
          copiarTexto(texto, `Pista ${pista.numero} copiada!`);
        }
      });
    });

    // Copiar todas as 6 pistas
    const btnCopiarTodas = container.querySelector('#brinc-btn-copiar-todas');
    if (btnCopiarTodas) {
      btnCopiarTodas.addEventListener('click', () => {
        const textoCompleto = [
          '🎄🗺️ CAÇA AO TESOURO DE NATAL (6 PISTAS) 🗺️🎄',
          '',
          ...CACA_TESOURO_PISTAS.map(
            (p) => `Pista ${p.numero} — Esconder em: ${p.local}\n"${p.rima}"\n(${p.dicaEsconderijo})`
          )
        ].join('\n\n');
        copiarTexto(textoCompleto, 'Todas as 6 pistas foram copiadas!');
      });
    }
  }

  atualizarTela();
}
