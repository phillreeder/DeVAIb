import {
  COMMON_TEXT_SELECTOR, ICON_LIKE_SELECTOR, TYPOGRAPHY_HOVER_ATTRIBUTE, TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE,
  TYPOGRAPHY_SCOPE_ATTRIBUTE, isVisible, locationElementBelongsToTarget, mixTowardWhite, near, normalizeCssColor,
  ownTextContent, safeTypographyStorageGet, safeTypographyStorageSet,
  safeWidgetTypographyStorageGet, safeWidgetTypographyStorageSet, targetPreviewSelectors
} from '../runtime/shared.js';
import { labelForRegion } from './regions.js';

export function resolveTypographyLocationPointerMove(previous, event = {}) {
  const position = { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 };
  const movedByDelta = (Number(event.movementX) || 0) !== 0 || (Number(event.movementY) || 0) !== 0;
  const movedByPosition = Boolean(previous) && (previous.x !== position.x || previous.y !== position.y);
  return { position, moved: movedByDelta || movedByPosition };
}

export function setupTypography(ui) {
  const host = document.body;
  if (host.dataset.designReviewTypography !== 'enabled') {
    return { setSelectedRegion() {}, refreshPreview() {}, setTarget() {}, setHighlightActive() {} };
  }

  ui.modifiers.hidden = false;

  const rootStyles = getComputedStyle(document.documentElement);
  const config = {
    small: Number(host.dataset.reviewFontSmall || 13.5),
    mediumSmall: Number(host.dataset.reviewFontMediumSmall || 14.5),
    base: Number(host.dataset.reviewFontBase || 15),
    question: Number(host.dataset.reviewFontQuestion || 24),
    questionHeader: Number(host.dataset.reviewFontQuestionHeader || 23),
    lineHeight: Number(host.dataset.reviewLineHeight || 1.5),
    secondaryColor: normalizeCssColor(rootStyles.getPropertyValue('--text-2').trim() || '#c0cad7'),
    mutedColor: normalizeCssColor(rootStyles.getPropertyValue('--text-3').trim() || '#8795a6')
  };

  const definitions = [
    { key: 'small', label: 'Small text', detail: `${config.small}px original`, min: 10, max: 18, step: 0.5, original: config.small, unit: 'px', property: 'font-size', selectors: '[data-font-token="small"], [data-review-font-token="small"]' },
    { key: 'mediumSmall', label: 'Medium-small', detail: `${config.mediumSmall}px original`, min: 11, max: 20, step: 0.5, original: config.mediumSmall, unit: 'px', property: 'font-size', selectors: '[data-font-token="medium-small"], [data-review-font-token="medium-small"]' },
    { key: 'base', label: 'Base text', detail: `${config.base}px original`, min: 12, max: 21, step: 0.5, original: config.base, unit: 'px', property: 'font-size', selectors: '[data-font-token="base"], [data-review-font-token="base"]' },
    { key: 'question', label: 'Large question', detail: `${config.question}px original`, min: 18, max: 34, step: 0.5, original: config.question, unit: 'px', property: 'font-size', selectors: '[data-font-token="question"], [data-review-font-token="question"]' },
    { key: 'questionHeader', label: 'Question header', detail: `${config.questionHeader}px original`, min: 16, max: 30, step: 0.5, original: config.questionHeader, unit: 'px', property: 'font-size', selectors: '[data-font-token="question-header"], [data-review-font-token="question-header"], [data-design-region="question-header"] h1' },
    { key: 'lineHeight', label: 'Body line height', detail: `${config.lineHeight} original`, min: 1.2, max: 2, step: 0.05, original: config.lineHeight, unit: '', property: 'line-height', selectors: '[data-review-line-height-token="body"]' },
    { key: 'secondaryContrast', label: 'Secondary contrast', detail: 'mix toward white', min: 0, max: 50, step: 1, original: 0, unit: '%', property: 'color', selectors: '[data-review-text-tone="secondary"]', colorBase: config.secondaryColor },
    { key: 'mutedContrast', label: 'Muted contrast', detail: 'mix toward white', min: 0, max: 60, step: 1, original: 0, unit: '%', property: 'color', selectors: '[data-review-text-tone="muted"]', colorBase: config.mutedColor }
  ];

  const createState = (stored) => {
    const next = {
      scope: stored?.scope === 'region' ? 'region' : 'global',
      values: {},
      touched: {}
    };
    definitions.forEach((definition) => {
      const storedValue = Number(stored?.values?.[definition.key]);
      next.values[definition.key] = Number.isFinite(storedValue) ? storedValue : definition.original;
      next.touched[definition.key] = Boolean(stored?.touched?.[definition.key]);
    });
    return next;
  };

  const states = {
    site: createState(safeTypographyStorageGet()),
    widget: createState(safeWidgetTypographyStorageGet())
  };
  let activeTarget = 'site';
  let state = states.site;
  let selectedRegion = null;
  let highlightEnabled = false;
  let pointerHighlightArmed = false;
  let keyboardHighlightArmed = false;
  let lastPointerPosition = null;

  const sitePreviewStyle = document.querySelector('style[data-design-review-preview-styles]') || document.createElement('style');
  if (!sitePreviewStyle.isConnected) {
    sitePreviewStyle.dataset.designReviewPreviewStyles = 'true';
    document.head.append(sitePreviewStyle);
  }
  const widgetPreviewStyle = document.querySelector('style[data-design-review-widget-typography-styles]') || document.createElement('style');
  if (!widgetPreviewStyle.isConnected) {
    widgetPreviewStyle.dataset.designReviewWidgetTypographyStyles = 'true';
    document.head.append(widgetPreviewStyle);
  }

  const annotate = (root = document.body) => {
    const candidates = [];
    if (root.nodeType === Node.ELEMENT_NODE && root.matches?.(COMMON_TEXT_SELECTOR)) candidates.push(root);
    root.querySelectorAll?.(COMMON_TEXT_SELECTOR).forEach((element) => candidates.push(element));

    candidates.forEach((element) => {
      if (element.closest('.design-review-panel, .design-review-launcher')) return;
      if (!ownTextContent(element)) return;
      if (element.matches(ICON_LIKE_SELECTOR)) return;

      const styles = getComputedStyle(element);
      const size = parseFloat(styles.fontSize);

      if (!element.hasAttribute('data-font-token') && !element.hasAttribute('data-review-font-token')) {
        if (element.matches('[data-design-region="question-header"] h1, [data-design-region="question-header"] h2')) element.dataset.reviewFontToken = 'question-header';
        else if (near(size, config.small)) element.dataset.reviewFontToken = 'small';
        else if (near(size, config.mediumSmall)) element.dataset.reviewFontToken = 'medium-small';
        else if (near(size, config.base)) element.dataset.reviewFontToken = 'base';
        else if (near(size, config.question) && element.matches('h1, h2, h3, [data-design-region="question-prompt"] *')) element.dataset.reviewFontToken = 'question';
      }

      const color = normalizeCssColor(styles.color);
      if (!element.hasAttribute('data-review-text-tone')) {
        if (color === config.secondaryColor) element.dataset.reviewTextTone = 'secondary';
        else if (color === config.mutedColor) element.dataset.reviewTextTone = 'muted';
      }

      if (!element.hasAttribute('data-review-line-height-token') && element.matches('p, small, li, dd, td, th, .lead, .inspector-note, .context-hint')) {
        element.dataset.reviewLineHeightToken = 'body';
      }
    });
  };

  const clearTypographyHoverMatches = () => {
    document.querySelectorAll(`[${TYPOGRAPHY_HOVER_ATTRIBUTE}]`).forEach((element) => element.removeAttribute(TYPOGRAPHY_HOVER_ATTRIBUTE));
  };

  const highlightDefinition = (definition, { source = 'pointer' } = {}) => {
    if (!highlightEnabled) return;
    if (source === 'pointer' && !pointerHighlightArmed) return;
    if (source === 'focus' && !keyboardHighlightArmed) return;
    clearTypographyHoverMatches();
    if (activeTarget === 'site') annotate();
    const scopeRoot = activeTarget === 'widget'
      ? ui.panel
      : state.scope === 'region' && selectedRegion ? selectedRegion : document;
    const matches = [];
    if (scopeRoot.nodeType === Node.ELEMENT_NODE && scopeRoot.matches?.(definition.selectors)) matches.push(scopeRoot);
    scopeRoot.querySelectorAll?.(definition.selectors).forEach((element) => matches.push(element));
    const visible = [...new Set(matches)].filter((element) => locationElementBelongsToTarget(activeTarget, element) && isVisible(element));
    visible.forEach((element) => element.setAttribute(TYPOGRAPHY_HOVER_ATTRIBUTE, 'true'));
    ui.status.textContent = `${definition.label}: ${visible.length} matching ${activeTarget === 'widget' ? 'widget' : 'app'} element${visible.length === 1 ? '' : 's'}`;
  };

  const formatValue = (definition, value) => {
    if (definition.key === 'secondaryContrast' || definition.key === 'mutedContrast') return `+${value}%`;
    const decimals = String(definition.step).includes('.') ? Math.min(2, String(definition.step).split('.')[1].length) : 0;
    return `${Number(value).toFixed(decimals).replace(/\.0+$/, '')}${definition.unit}`;
  };

  const updateSiteScopeMarker = () => {
    const siteState = states.site;
    document.documentElement.setAttribute(TYPOGRAPHY_SCOPE_ATTRIBUTE, siteState.scope);
    document.querySelectorAll(`[${TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE}]`).forEach((region) => region.removeAttribute(TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE));
    if (siteState.scope === 'region' && selectedRegion) selectedRegion.setAttribute(TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE, 'true');
  };

  const updateScopeCopy = () => {
    if (activeTarget === 'widget') {
      ui.typographySelectedScope.innerHTML = 'Target: <strong>Review widget</strong>';
    } else if (state.scope === 'global') {
      ui.typographySelectedScope.innerHTML = 'Scope: <strong>Whole prototype</strong>';
    } else if (selectedRegion) {
      ui.typographySelectedScope.innerHTML = `Scope: <strong>${labelForRegion(selectedRegion)}</strong>`;
    } else {
      ui.typographySelectedScope.innerHTML = 'Scope: <strong>Select a labelled region</strong>';
    }
  };

  const buildRules = (target) => {
    const targetState = states[target];
    const prefix = targetState.scope === 'region'
      ? `html[${TYPOGRAPHY_SCOPE_ATTRIBUTE}="region"] [${TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE}]`
      : `html[${TYPOGRAPHY_SCOPE_ATTRIBUTE}="global"]`;
    const rules = [];
    definitions.forEach((definition) => {
      if (!targetState.touched[definition.key]) return;
      if (target === 'site' && targetState.scope === 'region' && !selectedRegion) return;
      const selectors = targetPreviewSelectors(target, prefix, definition.selectors);
      const rawValue = targetState.values[definition.key];
      const value = definition.colorBase ? mixTowardWhite(definition.colorBase, rawValue) : `${rawValue}${definition.unit}`;
      rules.push(`${selectors} { ${definition.property}: ${value} !important; }`);
    });
    return rules.join('\n\n');
  };

  const persistStates = () => {
    safeTypographyStorageSet(states.site);
    safeWidgetTypographyStorageSet(states.widget);
  };

  const renderTarget = (target, { persist = true } = {}) => {
    annotate();
    updateSiteScopeMarker();
    const style = target === 'widget' ? widgetPreviewStyle : sitePreviewStyle;
    style.textContent = buildRules(target);
    if (persist) persistStates();
  };

  const rows = new Map();
  definitions.forEach((definition) => {
    const row = document.createElement('div');
    row.className = 'design-review-slider-row';
    row.innerHTML = `
      <div class="design-review-slider-label"><strong>${definition.label}</strong><small>${definition.detail}</small></div>
      <input type="range" min="${definition.min}" max="${definition.max}" step="${definition.step}" value="${state.values[definition.key]}" aria-label="${definition.label}" />
      <div style="display:flex;align-items:center;gap:3px"><output class="design-review-slider-value">${formatValue(definition, state.values[definition.key])}</output><button class="design-review-slider-reset" type="button" title="Reset ${definition.label}" aria-label="Reset ${definition.label}">↺</button></div>`;
    ui.typographySliderList.append(row);

    const input = row.querySelector('input');
    const output = row.querySelector('output');
    const reset = row.querySelector('button');

    row.addEventListener('pointermove', () => highlightDefinition(definition, { source: 'pointer' }));
    row.addEventListener('pointerleave', clearTypographyHoverMatches);
    input.addEventListener('focus', () => {
      highlightDefinition(definition, { source: 'focus' });
      keyboardHighlightArmed = false;
    });
    input.addEventListener('blur', clearTypographyHoverMatches);

    input.addEventListener('input', () => {
      state.values[definition.key] = Number(input.value);
      state.touched[definition.key] = true;
      output.textContent = formatValue(definition, state.values[definition.key]);
      renderTarget(activeTarget);
      ui.status.textContent = `${definition.label} ${activeTarget === 'widget' ? 'widget' : 'site'} preview: ${output.textContent}`;
    });

    reset.addEventListener('click', () => {
      state.values[definition.key] = definition.original;
      state.touched[definition.key] = false;
      input.value = String(definition.original);
      output.textContent = formatValue(definition, definition.original);
      renderTarget(activeTarget);
      ui.status.textContent = `${definition.label} reset for ${activeTarget === 'widget' ? 'widget' : 'site'}`;
    });

    rows.set(definition.key, { input, output, row });
  });

  const syncControls = () => {
    ui.typographyScopeInputs.forEach((input) => { input.checked = input.value === state.scope; });
    definitions.forEach((definition) => {
      const controls = rows.get(definition.key);
      controls.input.value = String(state.values[definition.key]);
      controls.output.textContent = formatValue(definition, state.values[definition.key]);
    });
    updateScopeCopy();
  };

  ui.typographyScopeInputs.forEach((input) => {
    input.checked = input.value === state.scope;
    input.addEventListener('change', () => {
      if (!input.checked) return;
      state.scope = input.value;
      renderTarget(activeTarget);
      updateScopeCopy();
      ui.status.textContent = activeTarget === 'widget'
        ? 'Typography edits target the review widget'
        : state.scope === 'global' ? 'Typography preview applies to the whole prototype' : (selectedRegion ? `Typography preview scoped to ${labelForRegion(selectedRegion)}` : 'Select a labelled region for scoped preview');
    });
  });

  ui.typographyResetAll.addEventListener('click', () => {
    definitions.forEach((definition) => {
      state.values[definition.key] = definition.original;
      state.touched[definition.key] = false;
    });
    syncControls();
    renderTarget(activeTarget);
    ui.status.textContent = `All ${activeTarget === 'widget' ? 'widget' : 'site'} typography changes reset`;
  });

  ui.typographySummary.addEventListener('click', () => {
    const changed = definitions.filter((definition) => state.touched[definition.key]);
    const scopeLabel = activeTarget === 'widget' ? 'Review widget' : state.scope === 'global' ? 'Whole prototype' : (selectedRegion ? labelForRegion(selectedRegion) : 'Selected region not chosen');
    const lines = ['[TYPOGRAPHY PREVIEW]', `Target: ${scopeLabel}`];
    if (!changed.length) lines.push('No active preview changes.');
    changed.forEach((definition) => lines.push(`${definition.label}: ${formatValue(definition, definition.original)} -> ${formatValue(definition, state.values[definition.key])}`));
    const prefix = ui.editor.value && !ui.editor.value.endsWith('\n\n') ? (ui.editor.value.endsWith('\n') ? '\n' : '\n\n') : '';
    ui.editor.value += `${prefix}${lines.join('\n')}\n`;
    ui.editor.dispatchEvent(new Event('input', { bubbles: true }));
    ui.editor.focus();
    ui.editor.setSelectionRange(ui.editor.value.length, ui.editor.value.length);
    ui.status.textContent = 'Typography preview summary added';
  });

  document.addEventListener('pointermove', (event) => {
    const movement = resolveTypographyLocationPointerMove(lastPointerPosition, event);
    lastPointerPosition = movement.position;
    pointerHighlightArmed = movement.moved;
    if (!event.target.closest?.('.design-review-slider-row')) clearTypographyHoverMatches();
  }, { passive: true, capture: true });
  document.addEventListener('pointerdown', (event) => {
    lastPointerPosition = { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 };
    pointerHighlightArmed = false;
    keyboardHighlightArmed = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') keyboardHighlightArmed = true;
  });

  clearTypographyHoverMatches();
  annotate();
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && !node.closest?.('.design-review-panel')) annotate(node);
    }));
  });
  observer.observe(document.body, { childList: true, subtree: true });
  renderTarget('site', { persist: false });
  renderTarget('widget', { persist: false });
  syncControls();

  return {
    setSelectedRegion(region) {
      selectedRegion = region;
      renderTarget('site', { persist: false });
      updateScopeCopy();
      if (activeTarget === 'site' && state.scope === 'region') {
        ui.status.textContent = region ? `Typography preview scoped to ${labelForRegion(region)}` : 'Select a labelled region for scoped preview';
      }
    },
    refreshPreview() {
      renderTarget('site', { persist: false });
      renderTarget('widget', { persist: false });
    },
    setHighlightActive(active) {
      highlightEnabled = Boolean(active);
      clearTypographyHoverMatches();
      pointerHighlightArmed = false;
      keyboardHighlightArmed = false;
      lastPointerPosition = null;
    },
    setTarget(target) {
      activeTarget = target === 'widget' ? 'widget' : 'site';
      state = states[activeTarget];
      clearTypographyHoverMatches();
      pointerHighlightArmed = false;
      keyboardHighlightArmed = false;
      lastPointerPosition = null;
      syncControls();
    }
  };
}
