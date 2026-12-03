import { getState, setState, showToast, escapeHtml } from '../storage.js';
import { DECOR_IDEAS, DECOR_CHECKLIST_BASE } from '../data/decorData.js';

const expandedIdeas = new Set();

export function render(container, navigateTo) {
  const subtab = getState('decor_subtab', 'ideias');
  const filter = getState('decor_filter', 'todas');
  const chosenIds = getState('decor_chosen_ideas', []);
  const checkedMap = getState('decor_checked_items', {});
  const extraItems = getState('decor_extra_items', []);

  const chosenSet = new Set(chosenIds);
  const allChecklist = [
    ...DECOR_CHECKLIST_BASE.map((item) => ({ ...item, isExtra: false })),
    ...extraItems.map((item) => ({ id: item.id, texto: item.texto, dica: '', isExtra: true })),
  ];
  const totalCheck = allChecklist.length;
  const doneCheck = allChecklist.filter((item) => Boolean(checkedMap[item.id])).length;
  const checkPct = totalCheck > 0 ? Math.round((doneCheck / totalCheck) * 100) : 0;

  const visibleIdeas = DECOR_IDEAS.filter((idea) => {
    if (filter === 'escolhidas') return chosenSet.has(idea.id);
    return true;
  });

  const renderIdeasTab = () => {
    return `
      <!-- Resumo e Filtros -->
      <div class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm mb-4">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-pinheiro-light">Seu plano de decoração</p>
            <p class="text-sm text-gray-700 mt-0.5">
              <strong class="text-pinheiro">${chosenIds.length} de ${DECOR_IDEAS.length}</strong> ideias marcadas para fazer
            </p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-pinheiro/10 text-pinheiro text-[11px] font-bold shrink-0">
            R$ 0 de gasto
          </span>
        </div>

        <div class="mt-3 flex gap-2">
          <button
            type="button"
            data-action="set-filter"
            data-filter="todas"
            class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              filter === 'todas'
                ? 'bg-pinheiro text-white shadow-sm'
                : 'bg-creme text-gray-700 border border-creme-dark hover:bg-creme-dark'
            }"
          >
            Todas (${DECOR_IDEAS.length})
          </button>
          <button
            type="button"
            data-action="set-filter"
            data-filter="escolhidas"
            class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              filter === 'escolhidas'
                ? 'bg-pinheiro text-white shadow-sm'
                : 'bg-creme text-gray-700 border border-creme-dark hover:bg-creme-dark'
            }"
          >
            Vou fazer (${chosenIds.length})
          </button>
        </div>
      </div>

      ${
        visibleIdeas.length === 0
          ? `
        <div class="bg-white rounded-2xl p-6 border border-creme-dark text-center">
          <p class="font-serif text-base font-bold text-gray-800">Nenhuma ideia marcada ainda</p>
          <p class="text-xs text-gray-600 mt-1 mb-3">Toque em "Vou fazer esta!" nas ideias que combinam com a sua casa para montar seu cantinho de Natal.</p>
          <button type="button" data-action="set-filter" data-filter="todas" class="px-4 py-2 rounded-xl bg-pinheiro text-white text-xs font-semibold">
            Ver todas as 6 ideias
          </button>
        </div>
      `
          : `
        <div class="space-y-3.5">
          ${visibleIdeas
            .map((idea) => {
              const isChosen = chosenSet.has(idea.id);
              const isExpanded = expandedIdeas.has(idea.id);

              return `
                <article class="bg-white rounded-2xl border ${
                  isChosen ? 'border-pinheiro/40 ring-1 ring-pinheiro/15' : 'border-creme-dark'
                } shadow-sm overflow-hidden transition">
                  <div class="p-4">
                    <div class="flex items-start gap-3.5">
                      <div class="shrink-0 rounded-2xl border border-creme-dark overflow-hidden bg-creme">
                        ${idea.svg}
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex flex-wrap items-center gap-1.5 mb-1">
                          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-pinheiro/10 text-pinheiro">
                            ✨ ${escapeHtml(idea.badge)}
                          </span>
                          <span class="text-[11px] text-gray-500">⏱ ${escapeHtml(idea.tempo)}</span>
                        </div>
                        <h3 class="font-serif text-base font-bold text-gray-900 leading-snug">
                          ${escapeHtml(idea.titulo)}
                        </h3>
                        <p class="text-xs text-gray-600 mt-1 leading-relaxed">
                          ${escapeHtml(idea.efeitoVisual)}
                        </p>
                        <p class="text-[11px] text-dourado-dark font-medium mt-1.5">
                          📍 Onde usar: ${escapeHtml(idea.ondeUsar)}
                        </p>
                      </div>
                    </div>

                    <div class="mt-3.5 flex gap-2">
                      <button
                        type="button"
                        data-action="toggle-choose-idea"
                        data-id="${idea.id}"
                        aria-pressed="${isChosen}"
                        class="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition active:scale-[0.99] ${
                          isChosen
                            ? 'bg-pinheiro text-white shadow-sm'
                            : 'bg-vermelho text-white hover:bg-vermelho-light shadow-sm'
                        }"
                      >
                        ${isChosen ? '✓ Escolhida! Vou fazer' : '⭐ Vou fazer esta!'}
                      </button>

                      <button
                        type="button"
                        data-action="toggle-expand-idea"
                        data-id="${idea.id}"
                        class="px-3.5 py-2.5 rounded-xl bg-creme-dark/70 hover:bg-creme-dark text-xs font-semibold text-pinheiro transition"
                      >
                        ${isExpanded ? 'Fechar ▴' : 'Passo a passo ▾'}
                      </button>
                    </div>
                  </div>

                  ${
                    isExpanded
                      ? `
                    <div class="px-4 pb-4 pt-3 border-t border-creme-dark bg-creme/40 space-y-4">
                      <div>
                        <h4 class="font-serif text-sm font-bold text-pinheiro mb-2">Materiais que você já tem em casa</h4>
                        <ul class="space-y-1.5">
                          ${idea.materiais
                            .map(
                              (mat) => `
                            <li class="flex items-start gap-2 text-xs text-gray-700">
                              <span class="text-dourado-dark font-bold mt-0.5">•</span>
                              <span>${escapeHtml(mat)}</span>
                            </li>
                          `
                            )
                            .join('')}
                        </ul>
                      </div>

                      <div>
                        <h4 class="font-serif text-sm font-bold text-pinheiro mb-2">Como montar</h4>
                        <ol class="space-y-2.5">
                          ${idea.passos
                            .map(
                              (passo, idx) => `
                            <li class="flex gap-2.5 text-xs text-gray-700 leading-relaxed">
                              <span class="shrink-0 w-5 h-5 rounded-full bg-pinheiro text-white text-[11px] font-bold flex items-center justify-center mt-0.5">
                                ${idx + 1}
                              </span>
                              <span>${escapeHtml(passo)}</span>
                            </li>
                          `
                            )
                            .join('')}
                        </ol>
                      </div>

                      <div class="bg-white rounded-xl p-3 border-l-4 border-dourado">
                        <p class="text-xs text-gray-700 leading-relaxed">
                          <strong class="text-dourado-dark">💡 Toque especial:</strong> ${escapeHtml(idea.dicaExtra)}
                        </p>
                      </div>
                    </div>
                  `
                      : ''
                  }
                </article>
              `;
            })
            .join('')}
        </div>
      `
      }
    `;
  };

  const renderChecklistTab = () => {
    return `
      <!-- Introdução e Progresso -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm mb-4">
        <h3 class="font-serif text-base font-bold text-pinheiro">Separe em Casa Antes de Comprar</h3>
        <p class="text-xs text-gray-600 mt-1 leading-relaxed">
          Antes de sair comprando enfeites novos, dê uma volta nos armários e junte tudo o que já existe em casa em um cantinho só. Você vai se surpreender com quanto já tem!
        </p>

        <div class="mt-3.5">
          <div class="flex items-center justify-between text-xs mb-1.5">
            <span class="font-semibold text-gray-700">
              Separados: <strong class="text-pinheiro">${doneCheck} de ${totalCheck}</strong> itens
            </span>
            <span class="font-bold text-pinheiro">${checkPct}%</span>
          </div>
          <div class="w-full h-2.5 bg-creme-dark rounded-full overflow-hidden">
            <div class="h-full bg-pinheiro rounded-full transition-all duration-300" style="width: ${checkPct}%"></div>
          </div>
        </div>
      </section>

      <!-- Lista de Itens Domésticos -->
      <section class="bg-white rounded-2xl border border-creme-dark shadow-sm overflow-hidden mb-4">
        <ul class="divide-y divide-creme-dark/70">
          ${allChecklist
            .map((item) => {
              const isChecked = Boolean(checkedMap[item.id]);
              return `
                <li class="flex items-start gap-3 px-4 py-3.5 ${isChecked ? 'bg-creme/40' : ''}">
                  <label class="flex items-start gap-3 flex-1 min-w-0 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      data-action="toggle-decor-check"
                      data-id="${escapeHtml(item.id)}"
                      ${isChecked ? 'checked' : ''}
                      class="w-5 h-5 mt-0.5 rounded-md border-gray-300 text-pinheiro accent-[#1B4332] shrink-0 cursor-pointer"
                    />
                    <div class="flex-1 min-w-0">
                      <span class="block text-sm leading-snug ${
                        isChecked ? 'line-through text-gray-400' : 'text-gray-800 font-medium'
                      }">
                        ${escapeHtml(item.texto)}
                        ${
                          item.isExtra
                            ? '<span class="ml-1 inline-block px-1.5 py-0.5 rounded bg-dourado/20 text-dourado-dark text-[10px] font-semibold align-middle">Meu item</span>'
                            : ''
                        }
                      </span>
                      ${
                        item.dica
                          ? `<span class="block text-[11px] mt-0.5 ${isChecked ? 'text-gray-400' : 'text-gray-500'}">${escapeHtml(item.dica)}</span>`
                          : ''
                      }
                    </div>
                  </label>
                  ${
                    item.isExtra
                      ? `
                    <button
                      type="button"
                      data-action="remove-decor-extra"
                      data-id="${escapeHtml(item.id)}"
                      aria-label="Remover item"
                      class="shrink-0 w-7 h-7 rounded-lg text-gray-400 hover:text-vermelho hover:bg-vermelho/10 flex items-center justify-center transition"
                    >✕</button>
                  `
                      : ''
                  }
                </li>
              `;
            })
            .join('')}
        </ul>
      </section>

      <!-- Formulário para Adicionar Item Extra -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm">
        <h4 class="font-serif text-sm font-bold text-pinheiro mb-1">Adicionar outro item que você encontrou</h4>
        <p class="text-xs text-gray-500 mb-3">Ex: caminho de mesa da avó, lanterna antiga, vasinho branco...</p>
        <form id="decor-extra-form" class="flex gap-2">
          <input
            type="text"
            name="texto"
            required
            maxlength="90"
            placeholder="Digite o item doméstico..."
            class="flex-1 px-3.5 py-2.5 rounded-xl bg-creme border border-creme-dark text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pinheiro/30"
          />
          <button
            type="submit"
            class="shrink-0 px-4 py-2.5 rounded-xl bg-pinheiro hover:bg-pinheiro-light text-white text-xs font-bold shadow-sm active:scale-[0.99] transition"
          >
            + Incluir
          </button>
        </form>
      </section>
    `;
  };

  container.innerHTML = `
    <div class="pb-4">
      <!-- Cabeçalho do Módulo -->
      <header class="mb-4">
        <span class="inline-block text-[11px] font-bold uppercase tracking-wider text-vermelho mb-1">Módulo 2 • Criatividade Custo Zero</span>
        <h2 class="font-serif text-2xl font-bold text-pinheiro leading-tight">Decoração "Do Zero"</h2>
        <p class="text-xs text-gray-600 mt-1">Ideias rápidas e elegantes usando taças, garrafas, frutas e luzinhas que você já tem em casa.</p>
      </header>

      <!-- Sub-abas Internas -->
      <div class="grid grid-cols-2 gap-1.5 p-1 bg-creme-dark rounded-2xl mb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected="${subtab === 'ideias'}"
          data-action="set-subtab"
          data-subtab="ideias"
          class="py-2.5 px-3 rounded-xl text-xs font-bold transition ${
            subtab === 'ideias'
              ? 'bg-white text-pinheiro shadow-sm'
              : 'text-gray-600 hover:text-pinheiro'
          }"
        >
          ✨ 6 Ideias DIY
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${subtab === 'checklist'}"
          data-action="set-subtab"
          data-subtab="checklist"
          class="py-2.5 px-3 rounded-xl text-xs font-bold transition ${
            subtab === 'checklist'
              ? 'bg-white text-pinheiro shadow-sm'
              : 'text-gray-600 hover:text-pinheiro'
          }"
        >
          🏠 O Que Já Tenho
          <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${
            subtab === 'checklist' ? 'bg-pinheiro/10 text-pinheiro' : 'bg-white/70 text-gray-700'
          }">${doneCheck}/${totalCheck}</span>
        </button>
      </div>

      ${subtab === 'ideias' ? renderIdeasTab() : renderChecklistTab()}
    </div>
  `;

  // Event listeners
  container.querySelectorAll('[data-action="set-subtab"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState('decor_subtab', btn.dataset.subtab);
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="set-filter"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState('decor_filter', btn.dataset.filter);
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="toggle-choose-idea"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const current = new Set(getState('decor_chosen_ideas', []));
      if (current.has(id)) {
        current.delete(id);
        showToast('Ideia removida das suas escolhidas.', 'info');
      } else {
        current.add(id);
        showToast('Anotado! Essa ideia vai ficar linda no seu Natal.', 'success');
      }
      setState('decor_chosen_ideas', Array.from(current));
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="toggle-expand-idea"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (expandedIdeas.has(id)) {
        expandedIdeas.delete(id);
      } else {
        expandedIdeas.add(id);
      }
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="toggle-decor-check"]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.dataset.id;
      const nextMap = { ...getState('decor_checked_items', {}) };
      if (input.checked) {
        nextMap[id] = true;
      } else {
        delete nextMap[id];
      }
      setState('decor_checked_items', nextMap);
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="remove-decor-extra"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const updated = getState('decor_extra_items', []).filter((item) => item.id !== id);
      setState('decor_extra_items', updated);
      const nextMap = { ...getState('decor_checked_items', {}) };
      delete nextMap[id];
      setState('decor_checked_items', nextMap);
      showToast('Item removido da lista.', 'info');
      render(container, navigateTo);
    });
  });

  const extraForm = container.querySelector('#decor-extra-form');
  if (extraForm) {
    extraForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(extraForm);
      const texto = String(fd.get('texto') || '').trim();
      if (!texto) return;

      const updated = [
        ...getState('decor_extra_items', []),
        {
          id: `decor_extra_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          texto,
        },
      ];
      setState('decor_extra_items', updated);
      showToast(`"${texto}" incluído no checklist!`, 'success');
      render(container, navigateTo);
    });
  }
}
