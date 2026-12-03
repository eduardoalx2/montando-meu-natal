import { getState, setState, showToast, escapeHtml } from '../storage.js';
import { CEIA_RECIPES, SHOPPING_CATEGORIES } from '../data/ceiaData.js';

const expandedRecipes = new Set();

function getDefaultActiveIds() {
  return CEIA_RECIPES.map((r) => r.id);
}

function formatNumberPt(num) {
  return Number.isInteger(num)
    ? String(num)
    : num.toFixed(1).replace(/\.0$/, '').replace('.', ',');
}

function pluralizeUnit(unit, qty) {
  const plural = qty > 1;
  switch (unit) {
    case 'colher (sopa)':
      return plural ? 'colheres (sopa)' : 'colher (sopa)';
    case 'lata':
      return plural ? 'latas' : 'lata';
    case 'caixa':
      return plural ? 'caixas' : 'caixa';
    case 'pacote':
      return plural ? 'pacotes' : 'pacote';
    case 'maço':
      return plural ? 'maços' : 'maço';
    case 'un':
      return 'un';
    default:
      return unit;
  }
}

function formatScaledQuantity(rawAmount, unidade) {
  if (unidade === 'g') {
    const step = rawAmount < 100 ? 5 : 10;
    const rounded = Math.max(10, Math.round(rawAmount / step) * step);
    if (rounded >= 1000) {
      const kg = Math.round((rounded / 1000) * 10) / 10;
      return `${formatNumberPt(kg)} kg`;
    }
    return `${rounded} g`;
  }

  if (unidade === 'ml') {
    const step = rawAmount < 100 ? 10 : 50;
    const rounded = Math.max(50, Math.round(rawAmount / step) * step);
    if (rounded >= 1000) {
      const liters = Math.round((rounded / 1000) * 10) / 10;
      return `${formatNumberPt(liters)} L`;
    }
    return `${rounded} ml`;
  }

  const rounded = Math.max(0.5, Math.round(rawAmount * 2) / 2);
  return `${formatNumberPt(rounded)} ${pluralizeUnit(unidade, rounded)}`;
}

function buildShoppingList(activeRecipeIds, factor, extraItems) {
  const activeSet = new Set(activeRecipeIds);
  const aggregated = new Map();

  CEIA_RECIPES.forEach((recipe) => {
    if (!activeSet.has(recipe.id)) return;
    recipe.ingredientes.forEach((ing) => {
      const key = `${ing.id}__${ing.unidade}`;
      if (!aggregated.has(key)) {
        aggregated.set(key, {
          key,
          nome: ing.nome,
          qtdBaseTotal: 0,
          unidade: ing.unidade,
          categoria: ing.categoria,
          isExtra: false,
        });
      }
      aggregated.get(key).qtdBaseTotal += ing.qtdBase;
    });
  });

  const grouped = {};
  SHOPPING_CATEGORIES.forEach((cat) => {
    grouped[cat.id] = [];
  });

  aggregated.forEach((item) => {
    const targetCat = grouped[item.categoria] ? item.categoria : 'Mercearia';
    grouped[targetCat].push({
      key: item.key,
      nome: item.nome,
      qtdFormatada: formatScaledQuantity(item.qtdBaseTotal * factor, item.unidade),
      categoria: targetCat,
      isExtra: false,
    });
  });

  extraItems.forEach((extra) => {
    const targetCat = grouped[extra.categoria] ? extra.categoria : 'Mercearia';
    grouped[targetCat].push({
      key: `extra__${extra.id}`,
      extraId: extra.id,
      nome: extra.nome,
      qtdFormatada: extra.qtdTexto || '',
      categoria: targetCat,
      isExtra: true,
    });
  });

  return grouped;
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback below
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function buildRecipesPrintHtml(recipes, { adults, children, effectivePortions, factor }) {
  const guestsLabel = `${adults} adulto${adults > 1 ? 's' : ''}${
    children > 0 ? ` e ${children} criança${children > 1 ? 's' : ''}` : ''
  } (${formatNumberPt(effectivePortions)} porções)`;

  const pagesHtml = recipes
    .map((recipe, index) => {
      const scaledCost = Math.max(5, Math.round(recipe.custoBase * factor));
      const categoryLabel = recipe.categoria === 'Principal' ? 'Prato Principal' : 'Sobremesa';
      const categoryClass = recipe.categoria === 'Principal' ? 'cat-principal' : 'cat-sobremesa';

      return `
        <section class="recipe-page">
          <header class="sheet-top">
            <span class="brand">🎄 Montando o meu Natal — Ficha de Receita</span>
            <span class="page-count">${
              recipes.length > 1 ? `Receita ${index + 1} de ${recipes.length}` : 'Folha A4'
            }</span>
          </header>

          <div class="title-block">
            <span class="category-pill ${categoryClass}">${escapeHtml(categoryLabel)}</span>
            <h1>${escapeHtml(recipe.titulo)}</h1>
            <p class="subtitle">${escapeHtml(recipe.subtitulo)}</p>
          </div>

          <div class="meta-bar">
            <div class="meta-item">
              <span class="meta-label">Rendimento recalculado</span>
              <strong class="meta-value">${escapeHtml(guestsLabel)}</strong>
            </div>
            <div class="meta-item">
              <span class="meta-label">Tempo de preparo</span>
              <strong class="meta-value">${escapeHtml(recipe.tempo)}</strong>
            </div>
            <div class="meta-item">
              <span class="meta-label">Custo estimado</span>
              <strong class="meta-value">~R$ ${scaledCost}</strong>
            </div>
          </div>

          <div class="tip-box">
            <strong>Dica de Economia:</strong> ${escapeHtml(recipe.dicaEconomia)}
          </div>

          <div class="ingredients-box">
            <h2>Ingredientes</h2>
            <ul class="ingredients-list">
              ${recipe.ingredientes
                .map(
                  (ing) => `
                <li>
                  <span class="ing-left">
                    <span class="checkbox" aria-hidden="true"></span>
                    <span class="ing-name">${escapeHtml(ing.nome)}</span>
                  </span>
                  <strong class="ing-qty">${escapeHtml(formatScaledQuantity(ing.qtdBase * factor, ing.unidade))}</strong>
                </li>
              `
                )
                .join('')}
            </ul>
          </div>

          <div class="steps-box">
            <h2>Modo de Preparo</h2>
            <ol class="steps-list">
              ${recipe.preparo
                .map(
                  (passo, idx) => `
                <li class="step-item">
                  <span class="step-num">${idx + 1}</span>
                  <span class="step-text">${escapeHtml(passo)}</span>
                </li>
              `
                )
                .join('')}
            </ol>
          </div>

          <footer class="sheet-footer">
            <span>Montando o meu Natal • Ceia Econômica</span>
            <span>Boas Festas! ✨</span>
          </footer>
        </section>
      `;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Receitas da Ceia — Montando o meu Natal</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm;
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    html, body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #222222;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 10.5pt;
      line-height: 1.45;
    }

    .recipe-page {
      min-height: 267mm;
      display: flex;
      flex-direction: column;
      break-after: page;
      page-break-after: always;
    }

    .recipe-page:last-child {
      break-after: auto;
      page-break-after: auto;
    }

    .sheet-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1.2pt solid #D4A373;
      padding-bottom: 2.5mm;
      margin-bottom: 5mm;
      font-size: 8.5pt;
      color: #5C554E;
    }

    .sheet-top .brand {
      font-weight: 700;
      color: #1B4332;
      letter-spacing: 0.02em;
    }

    .sheet-top .page-count {
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-size: 7.5pt;
    }

    .title-block {
      margin-bottom: 4.5mm;
      break-inside: avoid;
    }

    .category-pill {
      display: inline-block;
      padding: 1mm 3mm;
      border-radius: 999px;
      font-size: 8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 2mm;
    }

    .cat-principal {
      background: #E9F2ED;
      color: #1B4332;
      border: 0.6pt solid #1B4332;
    }

    .cat-sobremesa {
      background: #FAECEC;
      color: #9B2226;
      border: 0.6pt solid #9B2226;
    }

    h1 {
      font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
      font-size: 20pt;
      line-height: 1.15;
      color: #1B4332;
      margin: 0 0 1.5mm;
    }

    .subtitle {
      margin: 0;
      font-size: 9.8pt;
      color: #55504B;
    }

    .meta-bar {
      display: grid;
      grid-template-columns: 1.5fr 1fr 0.85fr;
      gap: 3mm;
      border: 0.8pt solid #E5D9CE;
      border-radius: 3mm;
      padding: 3mm 4mm;
      background: #FDF8F5;
      margin-bottom: 4.5mm;
      break-inside: avoid;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 0.6mm;
    }

    .meta-label {
      font-size: 7.5pt;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6B625A;
      font-weight: 600;
    }

    .meta-value {
      font-size: 9.8pt;
      color: #1B4332;
      font-weight: 700;
    }

    .tip-box {
      border-left: 3pt solid #D4A373;
      background: #FDF8F5;
      padding: 2.8mm 3.8mm;
      border-radius: 0 2.5mm 2.5mm 0;
      font-size: 9.4pt;
      color: #3A342F;
      margin-bottom: 5.5mm;
      break-inside: avoid;
    }

    .tip-box strong {
      color: #9B2226;
    }

    h2 {
      font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
      font-size: 13pt;
      color: #1B4332;
      margin: 0 0 2.8mm;
      padding-bottom: 1.2mm;
      border-bottom: 0.8pt solid #E9DFD6;
    }

    .ingredients-box {
      margin-bottom: 5.5mm;
      break-inside: avoid;
    }

    .ingredients-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .ingredients-list li {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 4mm;
      padding: 1.7mm 0;
      border-bottom: 0.5pt dotted #D9CEC3;
      font-size: 10pt;
    }

    .ingredients-list li:last-child {
      border-bottom: none;
    }

    .ing-left {
      display: flex;
      align-items: center;
      gap: 2.5mm;
    }

    .checkbox {
      display: inline-block;
      width: 3.4mm;
      height: 3.4mm;
      border: 0.9pt solid #1B4332;
      border-radius: 0.7mm;
      flex-shrink: 0;
      background: #FFFFFF;
    }

    .ing-qty {
      color: #1B4332;
      font-weight: 700;
      white-space: nowrap;
    }

    .steps-box {
      margin-bottom: 4mm;
    }

    .steps-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 2.8mm;
    }

    .step-item {
      display: flex;
      align-items: flex-start;
      gap: 3mm;
      font-size: 10pt;
      line-height: 1.5;
      break-inside: avoid;
    }

    .step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 5.5mm;
      height: 5.5mm;
      border-radius: 50%;
      background: #1B4332;
      color: #FFFFFF;
      font-size: 8.5pt;
      font-weight: 700;
      flex-shrink: 0;
      margin-top: 0.4mm;
    }

    .step-text {
      flex: 1;
      color: #242424;
    }

    .sheet-footer {
      margin-top: auto;
      padding-top: 3mm;
      border-top: 0.6pt solid #E9DFD6;
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
      color: #7A7168;
    }
  </style>
</head>
<body>
  ${pagesHtml}
</body>
</html>`;
}

function printRecipesA4(recipes, guestInfo) {
  if (!recipes || recipes.length === 0) {
    showToast('Selecione pelo menos uma receita para imprimir.', 'error');
    return;
  }

  const html = buildRecipesPrintHtml(recipes, guestInfo);
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  let cleaned = false;
  let fallbackTimer = null;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (fallbackTimer) clearTimeout(fallbackTimer);
    if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  };

  document.body.appendChild(iframe);

  const iframeWin = iframe.contentWindow;
  const iframeDoc = iframe.contentDocument || (iframeWin && iframeWin.document);
  if (!iframeWin || !iframeDoc) {
    cleanup();
    showToast('Não foi possível abrir a impressão neste navegador.', 'error');
    return;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  const triggerPrint = () => {
    try {
      iframeWin.addEventListener('afterprint', cleanup, { once: true });
      fallbackTimer = setTimeout(cleanup, 60000);
      iframeWin.focus();
      iframeWin.print();
    } catch (_) {
      cleanup();
      showToast('Não foi possível iniciar a impressão.', 'error');
    }
  };

  setTimeout(triggerPrint, 150);
}

export function render(container, navigateTo) {
  const subtab = getState('ceia_subtab', 'receitas');
  const filter = getState('ceia_filter', 'todas');
  const activeRecipes = getState('ceia_active_recipes', getDefaultActiveIds());
  const adults = Math.max(1, Number(getState('ceia_adults', 6)) || 6);
  const children = Math.max(0, Number(getState('ceia_children', 2)) || 0);
  const checkedMap = getState('ceia_checked_items', {});
  const extraItems = getState('ceia_extra_items', []);

  const effectivePortions = adults + children * 0.5;
  const factor = effectivePortions / 6;
  const activeSet = new Set(activeRecipes);

  const groupedShopping = buildShoppingList(activeRecipes, factor, extraItems);
  const allShoppingItems = Object.values(groupedShopping).flat();
  const totalItems = allShoppingItems.length;
  const checkedCount = allShoppingItems.filter((item) => Boolean(checkedMap[item.key])).length;
  const progressPct = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0;

  const estimatedTotalCost = CEIA_RECIPES.reduce((acc, r) => {
    if (!activeSet.has(r.id)) return acc;
    return acc + Math.round(r.custoBase * factor);
  }, 0);

  const filteredRecipes = CEIA_RECIPES.filter((r) => {
    if (filter === 'todas') return true;
    return r.categoria === filter;
  });

  const renderRecipesTab = () => {
    const filterButtons = [
      { id: 'todas', label: `Todas (${CEIA_RECIPES.length})` },
      { id: 'Principal', label: `Principais (${CEIA_RECIPES.filter((r) => r.categoria === 'Principal').length})` },
      { id: 'Sobremesa', label: `Sobremesas (${CEIA_RECIPES.filter((r) => r.categoria === 'Sobremesa').length})` },
    ];

    return `
      <!-- Resumo do Cardápio -->
      <div class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm mb-4">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-pinheiro-light">Seu cardápio da ceia</p>
            <p class="text-sm text-gray-700 mt-0.5">
              <strong class="text-pinheiro">${activeRecipes.length} de ${CEIA_RECIPES.length}</strong> receitas selecionadas
              <span class="text-gray-400">•</span>
              <span>${adults} adulto${adults > 1 ? 's' : ''}${children > 0 ? ` e ${children} criança${children > 1 ? 's' : ''}` : ''}</span>
            </p>
          </div>
          <div class="text-right shrink-0">
            <span class="block text-[11px] text-gray-500">Custo estimado</span>
            <span class="font-serif text-lg font-bold text-pinheiro">~R$ ${estimatedTotalCost}</span>
          </div>
        </div>
        <div class="mt-3 pt-3 border-t border-creme-dark flex items-center justify-between gap-2 text-xs text-gray-600">
          <span>Ative ou desative pratos para atualizar a lista de compras automaticamente.</span>
          <button type="button" data-action="go-compras" class="shrink-0 font-semibold text-vermelho hover:text-vermelho-light underline underline-offset-2">
            Ver lista →
          </button>
        </div>
        <button
          type="button"
          data-action="print-selected-recipes"
          class="mt-3 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-pinheiro hover:bg-pinheiro-light text-white text-xs font-bold shadow-sm active:scale-[0.99] transition"
        >
          <span>🖨️</span>
          <span>Imprimir Receitas Selecionadas (${activeRecipes.length}) — A4</span>
        </button>
      </div>

      <!-- Filtros -->
      <div class="flex gap-2 overflow-x-auto pb-1 mb-4">
        ${filterButtons
          .map(
            (btn) => `
          <button
            type="button"
            data-action="set-filter"
            data-filter="${btn.id}"
            class="px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              filter === btn.id
                ? 'bg-pinheiro text-white shadow-sm'
                : 'bg-white text-gray-700 border border-creme-dark hover:bg-creme-dark'
            }"
          >
            ${btn.label}
          </button>
        `
          )
          .join('')}
      </div>

      <!-- Lista de Receitas -->
      <div class="space-y-3.5">
        ${filteredRecipes
          .map((recipe) => {
            const isActive = activeSet.has(recipe.id);
            const isExpanded = expandedRecipes.has(recipe.id);
            const scaledCost = Math.max(5, Math.round(recipe.custoBase * factor));
            const catStyle =
              recipe.categoria === 'Principal'
                ? 'bg-pinheiro/10 text-pinheiro'
                : 'bg-vermelho/10 text-vermelho';

            return `
              <article class="bg-white rounded-2xl border ${
                isActive ? 'border-pinheiro/25' : 'border-creme-dark opacity-80'
              } shadow-sm overflow-hidden transition">
                <div class="p-4">
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${catStyle}">
                          ${escapeHtml(recipe.categoria)}
                        </span>
                        <span class="inline-flex items-center gap-1 text-[11px] text-gray-500">
                          ⏱ ${escapeHtml(recipe.tempo)}
                        </span>
                        <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-dourado-dark">
                          💰 ~R$ ${scaledCost}
                        </span>
                      </div>
                      <h3 class="font-serif text-lg font-bold text-gray-900 leading-snug">
                        ${escapeHtml(recipe.titulo)}
                      </h3>
                      <p class="text-xs text-gray-600 mt-1 leading-relaxed">
                        ${escapeHtml(recipe.subtitulo)}
                      </p>
                    </div>

                    <button
                      type="button"
                      data-action="toggle-recipe"
                      data-id="${recipe.id}"
                      aria-pressed="${isActive}"
                      class="shrink-0 flex flex-col items-center justify-center px-2.5 py-2 rounded-xl border text-[11px] font-semibold transition min-w-[78px] ${
                        isActive
                          ? 'bg-pinheiro text-white border-pinheiro shadow-sm'
                          : 'bg-creme text-gray-500 border-creme-dark hover:bg-creme-dark'
                      }"
                    >
                      <span class="text-sm leading-none mb-0.5">${isActive ? '✓' : '+'}</span>
                      <span>${isActive ? 'Na Ceia' : 'Adicionar'}</span>
                    </button>
                  </div>

                  <!-- Dica de Economia -->
                  <div class="mt-3 bg-creme rounded-xl p-3 border-l-4 border-dourado">
                    <p class="text-xs text-gray-700 leading-relaxed">
                      <strong class="text-dourado-dark">💡 Dica de economia:</strong> ${escapeHtml(recipe.dicaEconomia)}
                    </p>
                  </div>

                  <!-- Botão Expandir -->
                  <button
                    type="button"
                    data-action="toggle-expand-recipe"
                    data-id="${recipe.id}"
                    class="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-creme-dark/60 hover:bg-creme-dark text-xs font-semibold text-pinheiro transition"
                  >
                    <span>${isExpanded ? 'Recolher receita' : 'Ver ingredientes e modo de preparo'}</span>
                    <span class="transition-transform ${isExpanded ? 'rotate-180' : ''}">▾</span>
                  </button>
                </div>

                ${
                  isExpanded
                    ? `
                  <div class="px-4 pb-4 pt-2 border-t border-creme-dark bg-creme/40 space-y-4">
                    <div>
                      <div class="flex items-center justify-between mb-2">
                        <h4 class="font-serif text-sm font-bold text-pinheiro">Ingredientes</h4>
                        <span class="text-[11px] text-gray-500">Ajustado p/ ${formatNumberPt(effectivePortions)} porções</span>
                      </div>
                      <ul class="space-y-1.5">
                        ${recipe.ingredientes
                          .map(
                            (ing) => `
                          <li class="flex items-baseline justify-between gap-2 text-xs text-gray-700 py-1 border-b border-creme-dark/70 last:border-0">
                            <span>${escapeHtml(ing.nome)}</span>
                            <strong class="text-pinheiro shrink-0">${escapeHtml(formatScaledQuantity(ing.qtdBase * factor, ing.unidade))}</strong>
                          </li>
                        `
                          )
                          .join('')}
                      </ul>
                    </div>

                    <div>
                      <h4 class="font-serif text-sm font-bold text-pinheiro mb-2">Modo de preparo</h4>
                      <ol class="space-y-2.5">
                        ${recipe.preparo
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

                    <div class="pt-2 border-t border-creme-dark/80">
                      <button
                        type="button"
                        data-action="print-single-recipe"
                        data-id="${recipe.id}"
                        class="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white hover:bg-creme border border-pinheiro/30 text-pinheiro text-xs font-bold shadow-sm active:scale-[0.99] transition"
                      >
                        <span>🖨️</span>
                        <span>Imprimir esta receita (A4)</span>
                      </button>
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
    `;
  };

  const renderShoppingTab = () => {
    return `
      <!-- Calculadora de Convidados -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm mb-4">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h3 class="font-serif text-base font-bold text-pinheiro">Calculadora de Convidados</h3>
            <p class="text-xs text-gray-500">As quantidades abaixo se ajustam na hora</p>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-creme text-xs font-semibold text-pinheiro">
            ${formatNumberPt(effectivePortions)} porções
          </span>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <!-- Adultos -->
          <div class="bg-creme rounded-xl p-3 border border-creme-dark">
            <p class="text-xs font-semibold text-gray-800 text-center">Adultos</p>
            <p class="text-[11px] text-gray-500 text-center mb-2">1 porção cada</p>
            <div class="flex items-center justify-between gap-1">
              <button
                type="button"
                data-action="step-adults"
                data-delta="-1"
                aria-label="Diminuir adultos"
                class="w-11 h-11 rounded-xl bg-white border border-creme-dark text-pinheiro font-bold text-xl flex items-center justify-center shadow-sm active:scale-95 transition"
              >−</button>
              <span class="font-serif text-2xl font-bold text-pinheiro">${adults}</span>
              <button
                type="button"
                data-action="step-adults"
                data-delta="1"
                aria-label="Aumentar adultos"
                class="w-11 h-11 rounded-xl bg-pinheiro text-white font-bold text-xl flex items-center justify-center shadow-sm active:scale-95 transition"
              >+</button>
            </div>
          </div>

          <!-- Crianças -->
          <div class="bg-creme rounded-xl p-3 border border-creme-dark">
            <p class="text-xs font-semibold text-gray-800 text-center">Crianças</p>
            <p class="text-[11px] text-gray-500 text-center mb-2">0,5 porção cada</p>
            <div class="flex items-center justify-between gap-1">
              <button
                type="button"
                data-action="step-children"
                data-delta="-1"
                aria-label="Diminuir crianças"
                class="w-11 h-11 rounded-xl bg-white border border-creme-dark text-pinheiro font-bold text-xl flex items-center justify-center shadow-sm active:scale-95 transition"
              >−</button>
              <span class="font-serif text-2xl font-bold text-pinheiro">${children}</span>
              <button
                type="button"
                data-action="step-children"
                data-delta="1"
                aria-label="Aumentar crianças"
                class="w-11 h-11 rounded-xl bg-pinheiro text-white font-bold text-xl flex items-center justify-center shadow-sm active:scale-95 transition"
              >+</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Barra de Progresso + Botão WhatsApp -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm mb-4">
        <div class="flex items-center justify-between text-xs mb-2">
          <span class="font-semibold text-gray-700">
            Já tenho / Comprado: <strong class="text-pinheiro">${checkedCount} de ${totalItems}</strong>
          </span>
          <span class="font-bold text-pinheiro">${progressPct}%</span>
        </div>
        <div class="w-full h-2.5 bg-creme-dark rounded-full overflow-hidden">
          <div class="h-full bg-pinheiro rounded-full transition-all duration-300" style="width: ${progressPct}%"></div>
        </div>

        <div class="mt-3.5 flex gap-2">
          <button
            type="button"
            data-action="copy-whatsapp"
            class="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-pinheiro hover:bg-pinheiro-light text-white text-xs font-bold shadow-sm active:scale-[0.99] transition"
          >
            <span>📲</span>
            <span>Copiar Lista para WhatsApp</span>
          </button>
          ${
            checkedCount > 0
              ? `
            <button
              type="button"
              data-action="clear-checked"
              class="px-3 py-3 rounded-xl bg-creme text-gray-600 hover:bg-creme-dark text-xs font-semibold transition"
              title="Desmarcar todos os itens"
            >
              Limpar
            </button>
          `
              : ''
          }
        </div>
      </section>

      <!-- Lista Agrupada por Categoria -->
      ${
        totalItems === 0
          ? `
        <div class="bg-white rounded-2xl p-6 border border-creme-dark text-center mb-4">
          <p class="font-serif text-base font-bold text-gray-800">Nenhuma receita selecionada</p>
          <p class="text-xs text-gray-600 mt-1 mb-3">Volte na aba Receitas e escolha os pratos da sua ceia para montar a lista automaticamente.</p>
          <button type="button" data-action="go-receitas" class="px-4 py-2.5 rounded-xl bg-pinheiro text-white text-xs font-semibold">
            Escolher Receitas
          </button>
        </div>
      `
          : `
        <div class="space-y-4 mb-5">
          ${SHOPPING_CATEGORIES.map((cat) => {
            const items = groupedShopping[cat.id] || [];
            if (items.length === 0) return '';
            const catChecked = items.filter((i) => Boolean(checkedMap[i.key])).length;

            return `
              <section class="bg-white rounded-2xl border border-creme-dark shadow-sm overflow-hidden">
                <div class="px-4 py-3 bg-creme/70 border-b border-creme-dark flex items-center justify-between">
                  <h4 class="font-serif text-sm font-bold text-pinheiro flex items-center gap-1.5">
                    <span>${cat.icon}</span>
                    <span>${escapeHtml(cat.label)}</span>
                  </h4>
                  <span class="text-[11px] font-semibold text-gray-500">${catChecked}/${items.length}</span>
                </div>
                <ul class="divide-y divide-creme-dark/70">
                  ${items
                    .map((item) => {
                      const isChecked = Boolean(checkedMap[item.key]);
                      return `
                        <li class="flex items-center gap-3 px-4 py-3 ${isChecked ? 'bg-creme/40' : ''}">
                          <label class="flex items-center gap-3 flex-1 min-w-0 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              data-action="toggle-shop-item"
                              data-key="${escapeHtml(item.key)}"
                              ${isChecked ? 'checked' : ''}
                              class="w-5 h-5 rounded-md border-gray-300 text-pinheiro accent-[#1B4332] shrink-0 cursor-pointer"
                            />
                            <div class="flex-1 min-w-0">
                              <span class="block text-sm ${
                                isChecked ? 'line-through text-gray-400' : 'text-gray-800 font-medium'
                              }">
                                ${escapeHtml(item.nome)}
                                ${
                                  item.isExtra
                                    ? '<span class="ml-1 inline-block px-1.5 py-0.5 rounded bg-dourado/20 text-dourado-dark text-[10px] font-semibold align-middle">Extra</span>'
                                    : ''
                                }
                              </span>
                            </div>
                            ${
                              item.qtdFormatada
                                ? `<span class="text-xs font-semibold shrink-0 ${
                                    isChecked ? 'line-through text-gray-400' : 'text-pinheiro'
                                  }">${escapeHtml(item.qtdFormatada)}</span>`
                                : ''
                            }
                          </label>
                          ${
                            item.isExtra
                              ? `
                            <button
                              type="button"
                              data-action="remove-extra"
                              data-extra-id="${escapeHtml(item.extraId)}"
                              aria-label="Remover item extra"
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
            `;
          }).join('')}
        </div>
      `
      }

      <!-- Formulário Rápido: Adicionar Item Extra -->
      <section class="bg-white rounded-2xl p-4 border border-creme-dark shadow-sm">
        <h4 class="font-serif text-sm font-bold text-pinheiro mb-1">Adicionar item extra</h4>
        <p class="text-xs text-gray-500 mb-3">Faltou algo da sua família (ex: panetone, refrigerante, carvão, guardanapo)?</p>
        <form id="ceia-extra-form" class="space-y-2.5">
          <input
            type="text"
            name="nome"
            required
            maxlength="80"
            placeholder="Ex: Panetone de frutas"
            class="w-full px-3.5 py-2.5 rounded-xl bg-creme border border-creme-dark text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pinheiro/30"
          />
          <div class="grid grid-cols-2 gap-2">
            <input
              type="text"
              name="qtd"
              maxlength="30"
              placeholder="Qtd (ex: 2 un)"
              class="px-3.5 py-2.5 rounded-xl bg-creme border border-creme-dark text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pinheiro/30"
            />
            <select
              name="categoria"
              class="px-3 py-2.5 rounded-xl bg-creme border border-creme-dark text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-pinheiro/30"
            >
              ${SHOPPING_CATEGORIES.map(
                (cat) => `<option value="${escapeHtml(cat.id)}">${escapeHtml(cat.label)}</option>`
              ).join('')}
            </select>
          </div>
          <button
            type="submit"
            class="w-full py-2.5 px-4 rounded-xl bg-vermelho hover:bg-vermelho-light text-white text-xs font-bold shadow-sm active:scale-[0.99] transition"
          >
            + Adicionar à Lista de Compras
          </button>
        </form>
      </section>
    `;
  };

  container.innerHTML = `
    <div class="pb-4">
      <!-- Cabeçalho do Módulo -->
      <header class="mb-4">
        <span class="inline-block text-[11px] font-bold uppercase tracking-wider text-vermelho mb-1">Módulo 1 • Economia Real</span>
        <h2 class="font-serif text-2xl font-bold text-pinheiro leading-tight">Ceia Econômica</h2>
        <p class="text-xs text-gray-600 mt-1">Receitas completas, fartas e acessíveis com lista de compras automática para a sua família.</p>
      </header>

      <!-- Sub-abas Internas -->
      <div class="grid grid-cols-2 gap-1.5 p-1 bg-creme-dark rounded-2xl mb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected="${subtab === 'receitas'}"
          data-action="set-subtab"
          data-subtab="receitas"
          class="py-2.5 px-3 rounded-xl text-xs font-bold transition ${
            subtab === 'receitas'
              ? 'bg-white text-pinheiro shadow-sm'
              : 'text-gray-600 hover:text-pinheiro'
          }"
        >
          🍽️ Receitas (${CEIA_RECIPES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${subtab === 'compras'}"
          data-action="set-subtab"
          data-subtab="compras"
          class="py-2.5 px-3 rounded-xl text-xs font-bold transition ${
            subtab === 'compras'
              ? 'bg-white text-pinheiro shadow-sm'
              : 'text-gray-600 hover:text-pinheiro'
          }"
        >
          🛒 Lista de Compras
          ${totalItems > 0 ? `<span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${subtab === 'compras' ? 'bg-pinheiro/10 text-pinheiro' : 'bg-white/70 text-gray-700'}">${totalItems - checkedCount}</span>` : ''}
        </button>
      </div>

      ${subtab === 'receitas' ? renderRecipesTab() : renderShoppingTab()}
    </div>
  `;

  // Event listeners
  container.querySelectorAll('[data-action="set-subtab"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState('ceia_subtab', btn.dataset.subtab);
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="go-compras"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState('ceia_subtab', 'compras');
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="go-receitas"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState('ceia_subtab', 'receitas');
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="set-filter"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setState('ceia_filter', btn.dataset.filter);
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="toggle-recipe"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const current = new Set(getState('ceia_active_recipes', getDefaultActiveIds()));
      if (current.has(id)) {
        current.delete(id);
        showToast('Receita removida do cardápio e da lista.', 'info');
      } else {
        current.add(id);
        showToast('Receita adicionada à sua Ceia!', 'success');
      }
      setState('ceia_active_recipes', Array.from(current));
      render(container, navigateTo);
    });
  });

  container.querySelectorAll('[data-action="toggle-expand-recipe"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (expandedRecipes.has(id)) {
        expandedRecipes.delete(id);
      } else {
        expandedRecipes.add(id);
      }
      render(container, navigateTo);
    });
  });

  const printSelectedBtn = container.querySelector('[data-action="print-selected-recipes"]');
  if (printSelectedBtn) {
    printSelectedBtn.addEventListener('click', () => {
      const selectedRecipes = CEIA_RECIPES.filter((r) => activeSet.has(r.id));
      printRecipesA4(selectedRecipes, { adults, children, effectivePortions, factor });
    });
  }

  container.querySelectorAll('[data-action="print-single-recipe"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const recipe = CEIA_RECIPES.find((r) => r.id === btn.dataset.id);
      if (recipe) {
        printRecipesA4([recipe], { adults, children, effectivePortions, factor });
      }
    });
  });

  container.querySelectorAll('[data-action="step-adults"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.delta);
      const next = Math.min(50, Math.max(1, adults + delta));
      if (next !== adults) {
        setState('ceia_adults', next);
        render(container, navigateTo);
      }
    });
  });

  container.querySelectorAll('[data-action="step-children"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.delta);
      const next = Math.min(30, Math.max(0, children + delta));
      if (next !== children) {
        setState('ceia_children', next);
        render(container, navigateTo);
      }
    });
  });

  container.querySelectorAll('[data-action="toggle-shop-item"]').forEach((input) => {
    input.addEventListener('change', () => {
      const key = input.dataset.key;
      const nextMap = { ...getState('ceia_checked_items', {}) };
      if (input.checked) {
        nextMap[key] = true;
      } else {
        delete nextMap[key];
      }
      setState('ceia_checked_items', nextMap);
      render(container, navigateTo);
    });
  });

  const clearBtn = container.querySelector('[data-action="clear-checked"]');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      setState('ceia_checked_items', {});
      showToast('Marcações da lista limpas.', 'info');
      render(container, navigateTo);
    });
  }

  container.querySelectorAll('[data-action="remove-extra"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const extraId = btn.dataset.extraId;
      const updated = getState('ceia_extra_items', []).filter((item) => item.id !== extraId);
      setState('ceia_extra_items', updated);
      const nextMap = { ...getState('ceia_checked_items', {}) };
      delete nextMap[`extra__${extraId}`];
      setState('ceia_checked_items', nextMap);
      showToast('Item extra removido.', 'info');
      render(container, navigateTo);
    });
  });

  const extraForm = container.querySelector('#ceia-extra-form');
  if (extraForm) {
    extraForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(extraForm);
      const nome = String(fd.get('nome') || '').trim();
      const qtdTexto = String(fd.get('qtd') || '').trim();
      const categoria = String(fd.get('categoria') || 'Mercearia');
      if (!nome) return;

      const updated = [
        ...getState('ceia_extra_items', []),
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          nome,
          qtdTexto,
          categoria,
        },
      ];
      setState('ceia_extra_items', updated);
      showToast(`"${nome}" adicionado à lista!`, 'success');
      render(container, navigateTo);
    });
  }

  const copyBtn = container.querySelector('[data-action="copy-whatsapp"]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (totalItems === 0) {
        showToast('Adicione pelo menos uma receita ou item antes de copiar.', 'info');
        return;
      }

      const activeTitles = CEIA_RECIPES.filter((r) => activeSet.has(r.id)).map((r) => `• ${r.titulo}`);
      const lines = [
        '🎄 *LISTA DE COMPRAS — CEIA DE NATAL*',
        `👥 ${adults} adulto${adults > 1 ? 's' : ''}${children > 0 ? ` e ${children} criança${children > 1 ? 's' : ''}` : ''} (${formatNumberPt(effectivePortions)} porções)`,
        '',
      ];

      if (activeTitles.length > 0) {
        lines.push('🍽️ *Cardápio escolhido:*');
        lines.push(...activeTitles);
        lines.push('');
      }

      SHOPPING_CATEGORIES.forEach((cat) => {
        const items = groupedShopping[cat.id] || [];
        if (items.length === 0) return;
        lines.push(`${cat.icon} *${cat.label}*`);
        items.forEach((item) => {
          const mark = checkedMap[item.key] ? '✅' : '⬜';
          const qty = item.qtdFormatada ? ` — ${item.qtdFormatada}` : '';
          lines.push(`${mark} ${item.nome}${qty}`);
        });
        lines.push('');
      });

      lines.push('_Feito com o app Montando o meu Natal_ ✨');

      const ok = await copyTextToClipboard(lines.join('\n').trim());
      if (ok) {
        showToast('Lista copiada! É só colar no WhatsApp.', 'success');
      } else {
        showToast('Não foi possível copiar automaticamente neste navegador.', 'error');
      }
    });
  }
}
