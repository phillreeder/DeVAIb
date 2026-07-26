import {
  buildMeaningOptions, getConfiguredThemes, getThemeCatalogueMetadata, resolveActiveSiteConfig
} from '../config/registry.js';
import {
  COLOR_HOVER_ATTRIBUTE, COLOR_SCOPE_ACTIVE_ATTRIBUTE, COLOR_SCOPE_ATTRIBUTE,
  locationElementBelongsToTarget, mixHex, normalizeCssColor, parseRgb, rgbToHex, safeColorStorageGet, safeColorStorageSet,
  safeWidgetColorStorageGet, safeWidgetColorStorageSet, targetPreviewSelectors
} from '../runtime/shared.js';
import { labelForRegion } from './regions.js';

export function resolveColorLocationPointerMove(previous, event = {}) {
  const position = { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 };
  const movedByDelta = (Number(event.movementX) || 0) !== 0 || (Number(event.movementY) || 0) !== 0;
  const movedByPosition = Boolean(previous) && (previous.x !== position.x || previous.y !== position.y);
  return { position, moved: movedByDelta || movedByPosition };
}

export function setupColor(ui) {
  const host = document.body;
  if (host.dataset.designReviewColor !== 'enabled') {
    return { setSelectedRegion() {}, refreshPreview() {}, setTarget() {}, setHighlightActive() {} };
  }

  ui.modifiers.hidden = false;
  const rootStyles = getComputedStyle(document.documentElement);
  const rootColor = (property, fallback) => rgbToHex(rootStyles.getPropertyValue(property).trim() || fallback);
  const { values: config, swatches: definitions } = resolveActiveSiteConfig({ rootStyles, rootColor });

  const actionValuesFor = (mode, category, values) => {
    const darkMode = mode === 'dark';
    const semantic = {
      success: '#26a269',
      info: '#209dc2',
      warning: '#d99722',
      danger: '#d9485f'
    };
    const blend = (color, strength) => mixHex(values.surfaceBackground, color, strength);
    const tonalSecondary = mixHex(values.surfaceBackground, values.secondary, darkMode ? 0.46 : 0.72);
    const balancedStrength = darkMode ? 0.62 : 0.84;
    const balanced = {
      actionPrimaryBackground: blend(values.accent, darkMode ? 0.68 : 0.88),
      actionSecondaryBackground: tonalSecondary,
      actionSuccessBackground: blend(semantic.success, balancedStrength),
      actionInfoBackground: blend(semantic.info, balancedStrength),
      actionWarningBackground: blend(semantic.warning, darkMode ? 0.70 : 0.88),
      actionDangerBackground: blend(semantic.danger, balancedStrength),
      actionTextLight: darkMode ? values.primary : '#ffffff',
      actionTextDark: darkMode ? '#10161d' : values.primary
    };
    if (category === 'pastel') {
      const pastelStrength = darkMode ? 0.42 : 0.30;
      return {
        actionPrimaryBackground: blend(values.accent, pastelStrength),
        actionSecondaryBackground: mixHex(values.surfaceBackground, values.secondary, darkMode ? 0.34 : 0.22),
        actionSuccessBackground: blend('#79c99e', pastelStrength),
        actionInfoBackground: blend('#7bc8df', pastelStrength),
        actionWarningBackground: blend('#e6c36a', pastelStrength),
        actionDangerBackground: blend('#e58fa2', pastelStrength),
        actionTextLight: darkMode ? values.primary : values.primary,
        actionTextDark: darkMode ? values.primary : values.primary
      };
    }
    if (category === 'hard') return {
      actionPrimaryBackground: values.accent,
      actionSecondaryBackground: darkMode ? '#5f6b78' : '#6c757d',
      actionSuccessBackground: '#198754',
      actionInfoBackground: '#0aa2c0',
      actionWarningBackground: '#ffc107',
      actionDangerBackground: '#dc3545',
      actionTextLight: '#ffffff',
      actionTextDark: '#212529'
    };
    if (category === 'stark') return {
      actionPrimaryBackground: values.accent,
      actionSecondaryBackground: darkMode ? mixHex(values.surfaceBackground, '#737f8c', 0.58) : '#374151',
      actionSuccessBackground: darkMode ? '#00a86b' : '#008f5a',
      actionInfoBackground: darkMode ? '#00b8d9' : '#007ea3',
      actionWarningBackground: '#ff9f0a',
      actionDangerBackground: values.accent.toLowerCase() === '#d90429' ? values.accent : '#d90429',
      actionTextLight: '#ffffff',
      actionTextDark: '#20170a'
    };
    return balanced;
  };

  const palette = (name, mode, category, values, actionOverrides = {}) => ({
    name,
    mode,
    category,
    values: { ...values, ...actionValuesFor(mode, category, values), ...actionOverrides }
  });
  const palettes = getConfiguredThemes().map((theme) => palette(theme.name, theme.mode, theme.category, theme.values, theme.actions || {}));

  const { modeLabels, categoryLabels, categoryOrder, catalogueOptions } = getThemeCatalogueMetadata(palettes);
  const catalogueLabelFor = (value) => catalogueOptions.find((option) => option.value === value)?.label || 'All palettes';
  const meaningOptions = buildMeaningOptions(definitions);
  const meaningLabelFor = (value) => meaningOptions.find((option) => option.value === value)?.label || 'All meanings';
  const createState = (stored) => {
    const next = {
      scope: stored?.scope === 'region' ? 'region' : 'global',
      values: {},
      touched: {},
      activePalette: typeof stored?.activePalette === 'string' ? stored.activePalette : null,
      catalogueFilter: typeof stored?.catalogueFilter === 'string' ? stored.catalogueFilter : 'all',
      meaningFilter: typeof stored?.meaningFilter === 'string' ? stored.meaningFilter : 'all'
    };
    definitions.forEach((definition) => {
      const storedValue = String(stored?.values?.[definition.key] || '').trim();
      next.values[definition.key] = /^#[0-9a-f]{6}$/i.test(storedValue) ? storedValue.toLowerCase() : definition.original;
      next.touched[definition.key] = Boolean(stored?.touched?.[definition.key]);
    });
    return next;
  };

  const states = {
    site: createState(safeColorStorageGet()),
    widget: createState(safeWidgetColorStorageGet())
  };
  let activeTarget = 'site';
  let state = states.site;
  let selectedRegion = null;
  let highlightEnabled = false;
  let pointerHighlightArmed = false;
  let keyboardHighlightArmed = false;
  let lastPointerPosition = null;

  const sitePreviewStyle = document.querySelector('style[data-design-review-color-preview-styles]') || document.createElement('style');
  if (!sitePreviewStyle.isConnected) {
    sitePreviewStyle.dataset.designReviewColorPreviewStyles = 'true';
    document.head.append(sitePreviewStyle);
  }
  const widgetPreviewStyle = document.querySelector('style[data-design-review-widget-color-styles]') || document.createElement('style');
  if (!widgetPreviewStyle.isConnected) {
    widgetPreviewStyle.dataset.designReviewWidgetColorStyles = 'true';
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
      if (element.hasAttribute('data-color-token') || element.hasAttribute('data-review-color-token')) return;

      if (element.matches('[data-design-region="question-header"] h1, [data-design-region="question-header"] h2')) {
        element.dataset.reviewColorToken = 'question-header';
        return;
      }

      const color = rgbToHex(getComputedStyle(element).color);
      if (color === config.primary) element.dataset.reviewColorToken = 'primary';
      else if (color === config.secondary) element.dataset.reviewColorToken = 'secondary';
      else if (color === config.muted) element.dataset.reviewColorToken = 'muted';
      else if (color === config.accent) element.dataset.reviewColorToken = 'accent';
    });
  };

  const clearColorHoverMatches = () => {
    document.querySelectorAll(`[${COLOR_HOVER_ATTRIBUTE}]`).forEach((element) => element.removeAttribute(COLOR_HOVER_ATTRIBUTE));
  };

  const highlightDefinition = (definition, { source = 'pointer' } = {}) => {
    if (!highlightEnabled) return;
    if (source === 'pointer' && !pointerHighlightArmed) return;
    if (source === 'focus' && !keyboardHighlightArmed) return;
    clearColorHoverMatches();
    if (activeTarget === 'site') annotate();
    const scopeRoot = activeTarget === 'widget'
      ? ui.panel
      : state.scope === 'region' && selectedRegion ? selectedRegion : document;
    const matches = [];
    if (scopeRoot.nodeType === Node.ELEMENT_NODE && scopeRoot.matches?.(definition.selectors)) matches.push(scopeRoot);
    scopeRoot.querySelectorAll?.(definition.selectors).forEach((element) => matches.push(element));
    const visible = [...new Set(matches)].filter((element) => locationElementBelongsToTarget(activeTarget, element) && isVisible(element));
    visible.forEach((element) => element.setAttribute(COLOR_HOVER_ATTRIBUTE, 'true'));
    ui.status.textContent = `${definition.label}: ${visible.length} matching UI element${visible.length === 1 ? '' : 's'}`;
  };

  const updateScopeMarker = () => {
    const siteState = states.site;
    document.documentElement.setAttribute(COLOR_SCOPE_ATTRIBUTE, siteState.scope);
    document.querySelectorAll(`[${COLOR_SCOPE_ACTIVE_ATTRIBUTE}]`).forEach((region) => region.removeAttribute(COLOR_SCOPE_ACTIVE_ATTRIBUTE));
    if (siteState.scope === 'region' && selectedRegion) selectedRegion.setAttribute(COLOR_SCOPE_ACTIVE_ATTRIBUTE, 'true');

    if (activeTarget === 'widget') ui.colorSelectedScope.innerHTML = 'Target: <strong>Review widget</strong>';
    else if (state.scope === 'global') ui.colorSelectedScope.innerHTML = 'Scope: <strong>Whole prototype</strong>';
    else if (selectedRegion) ui.colorSelectedScope.innerHTML = `Scope: <strong>${labelForRegion(selectedRegion)}</strong>`;
    else ui.colorSelectedScope.innerHTML = 'Scope: <strong>Select a labelled region</strong>';
  };

  const paletteButtons = new Map();
  const summarySwatchKeys = ['pageBackground', 'panelBackground', 'surfaceBackground', 'accent', 'actionPrimaryBackground', 'actionDangerBackground'];
  const updatePaletteSummary = () => {
    ui.selectedPalette.textContent = state.activePalette || 'Custom preview';
    const categoryLabel = catalogueLabelFor(state.catalogueFilter);
    ui.selectedCategory.textContent = categoryLabel;
    ui.categoryLabel.textContent = categoryLabel;
    const meaningLabel = meaningLabelFor(state.meaningFilter);
    ui.selectedMeaning.textContent = meaningLabel;
    ui.meaningLabel.textContent = meaningLabel;
    ui.paletteSummarySwatches.innerHTML = summarySwatchKeys
      .map((key) => `<span style="background:${state.values[key]}" title="${definitions.find((definition) => definition.key === key)?.label || key}"></span>`)
      .join('');
  };
  const updatePaletteSelection = () => {
    paletteButtons.forEach((button, name) => button.setAttribute('aria-pressed', String(name === state.activePalette)));
    updatePaletteSummary();
  };

  const buildColorRules = (target, targetState, selectorFor) => {
    const rules = [];
    definitions.forEach((definition) => {
      if (!targetState.touched[definition.key]) return;
      if (target === 'site' && targetState.scope === 'region' && !selectedRegion) return;
      const selectors = selectorFor(definition);
      if (!selectors) return;
      if (definition.group === 'Action elements' && definition.background) {
        const panelColor = targetState.values.panelBackground;
        rules.push(`${selectors} { background: ${targetState.values[definition.key]} !important; border-color: color-mix(in srgb, ${targetState.values[definition.key]} 68%, ${panelColor}) !important; box-shadow: inset 0 1px 0 color-mix(in srgb, #ffffff 12%, transparent) !important; }`);
        return;
      }
      const declaration = definition.background
        ? `background: ${targetState.values[definition.key]} !important;`
        : `${definition.property}: ${targetState.values[definition.key]} !important;`;
      rules.push(`${selectors} { ${declaration} }`);
    });
    return rules.join('\n\n');
  };

  const persistStates = () => {
    safeColorStorageSet(states.site);
    safeWidgetColorStorageSet(states.widget);
  };

  const renderTarget = (target, { persist = true } = {}) => {
    annotate();
    updateScopeMarker();
    const targetState = states[target];
    const prefix = targetState.scope === 'region'
      ? `html[${COLOR_SCOPE_ATTRIBUTE}="region"] [${COLOR_SCOPE_ACTIVE_ATTRIBUTE}]`
      : `html[${COLOR_SCOPE_ATTRIBUTE}="global"]`;
    const cssText = buildColorRules(target, targetState, (definition) => targetPreviewSelectors(target, prefix, definition.selectors));
    (target === 'widget' ? widgetPreviewStyle : sitePreviewStyle).textContent = cssText;
    if (target === activeTarget) updatePaletteSelection();
    if (persist) persistStates();
  };

  const updatePreview = ({ persist = true } = {}) => renderTarget(activeTarget, { persist });

  const rows = new Map();
  const groupHeaders = new Map();
  let currentGroup = null;

  const matchesMeaning = (definition) => {
    if (state.meaningFilter === 'all') return true;
      return definition.meaning === state.meaningFilter;
    };

  const applyMeaningFilter = () => {
    definitions.forEach((definition) => {
      const entry = rows.get(definition.key);
      if (entry) entry.row.hidden = !matchesMeaning(definition);
    });
    groupHeaders.forEach((header, group) => {
      header.hidden = !definitions.some((definition) => definition.group === group && matchesMeaning(definition));
    });
    updatePaletteSummary();
  };

  const applyDefinitionValue = (definition, rawValue, sourceLabel) => {
    const value = String(rawValue || '').trim().toLowerCase();
    if (!/^#[0-9a-f]{6}$/.test(value)) return;
    const entry = rows.get(definition.key);
    state.values[definition.key] = value;
    state.touched[definition.key] = true;
    state.activePalette = null;
    if (entry) {
      entry.input.value = value;
      entry.output.textContent = value;
    }
    updatePreview({ persist: true });
    ui.status.textContent = `${definition.label} ${sourceLabel}: ${value}`;
  };

  definitions.forEach((definition) => {
    if (definition.group !== currentGroup) {
      currentGroup = definition.group;
      const group = document.createElement('div');
      group.className = 'design-review-color-group';
      group.textContent = currentGroup;
      ui.colorList.append(group);
      groupHeaders.set(currentGroup, group);
    }
    const row = document.createElement('div');
    row.className = 'design-review-color-row';
    row.dataset.designReviewColorKey = definition.key;
    row.innerHTML = `
      <div class="design-review-slider-label"><strong>${definition.label}</strong><small>${definition.detail}</small></div>
      <input type="color" value="${state.values[definition.key]}" aria-label="${definition.label}" />
      <output class="design-review-color-value">${state.values[definition.key]}</output>
      <button class="design-review-color-eyedropper" type="button" title="Pick ${definition.label} from the page" aria-label="Pick ${definition.label} from the page">⌖</button>
      <button class="design-review-slider-reset" type="button" title="Reset ${definition.label}" aria-label="Reset ${definition.label}">↺</button>`;
    ui.colorList.append(row);
    const input = row.querySelector('input');
    const output = row.querySelector('output');
    const eyedropper = row.querySelector('.design-review-color-eyedropper');
    const reset = row.querySelector('.design-review-slider-reset');

    row.addEventListener('pointermove', () => highlightDefinition(definition, { source: 'pointer' }));
    row.addEventListener('pointerleave', clearColorHoverMatches);
    input.addEventListener('focus', () => {
      highlightDefinition(definition, { source: 'focus' });
      keyboardHighlightArmed = false;
    });
    input.addEventListener('blur', clearColorHoverMatches);

    input.addEventListener('input', () => applyDefinitionValue(definition, input.value, 'live preview'));
    input.addEventListener('change', () => applyDefinitionValue(definition, input.value, 'selected'));

    if (!('EyeDropper' in window)) {
      eyedropper.disabled = true;
      eyedropper.title = 'EyeDropper API is not available in this browser';
    } else {
      eyedropper.addEventListener('click', async () => {
        try {
          ui.status.textContent = `Pick ${definition.label} from the page`;
          const result = await new window.EyeDropper().open();
          applyDefinitionValue(definition, result.sRGBHex, 'picked');
        } catch (error) {
          if (error?.name !== 'AbortError') ui.status.textContent = `${definition.label} eyedropper unavailable`;
        }
      });
    }

    reset.addEventListener('click', () => {
      state.values[definition.key] = definition.original;
      state.touched[definition.key] = false;
      state.activePalette = null;
      input.value = definition.original;
      output.textContent = definition.original;
      updatePreview();
      ui.status.textContent = `${definition.label} reset`;
    });
    rows.set(definition.key, { input, output, row, eyedropper });
  });

  const applyPalette = (selectedPalette) => {
    definitions.forEach((definition) => {
      state.values[definition.key] = selectedPalette.values[definition.key] || state.values[definition.key] || definition.original;
      state.touched[definition.key] = true;
      rows.get(definition.key).input.value = state.values[definition.key];
      rows.get(definition.key).output.textContent = state.values[definition.key];
    });
    state.activePalette = selectedPalette.name;
    updatePreview();
    ui.status.textContent = `${selectedPalette.name} palette applied and all color pickers populated`;
  };

  const matchingPalettes = () => {
    if (state.catalogueFilter === 'all') return palettes;
    const [filterMode, filterCategory] = state.catalogueFilter.split(':');
    return palettes.filter((entry) => entry.mode === filterMode && (filterCategory === 'all' || entry.category === filterCategory));
  };

  const swatchKeys = ['pageBackground', 'panelBackground', 'surfaceBackground', 'primary', 'accent', 'actionPrimaryBackground', 'actionSuccessBackground', 'actionWarningBackground', 'actionDangerBackground', 'questionHeader'];
  const renderPaletteCatalogue = () => {
    clearColorHoverMatches();
    paletteButtons.clear();
    ui.paletteGrid.innerHTML = '';
    const visiblePalettes = matchingPalettes();
    const section = document.createElement('section');
    section.className = 'design-review-palette-section';
    section.innerHTML = `<h4>${catalogueLabelFor(state.catalogueFilter)} - ${visiblePalettes.length} palettes</h4><div class="design-review-palette-options" tabindex="0" aria-label="${catalogueLabelFor(state.catalogueFilter)} palettes"></div>`;
    const options = section.querySelector('.design-review-palette-options');

    visiblePalettes.forEach((selectedPalette) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'design-review-palette-option';
      button.title = `Apply ${selectedPalette.name} palette`;
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = `${swatchKeys.map((key) => `<span data-design-review-palette-swatch="${key}" style="background:${selectedPalette.values[key]}" title="${definitions.find((definition) => definition.key === key)?.label || key}"></span>`).join('')}<small>${selectedPalette.name}</small>`;
      button.addEventListener('click', () => applyPalette(selectedPalette));
      button.querySelectorAll('[data-design-review-palette-swatch]').forEach((swatch) => {
        const definition = definitions.find((entry) => entry.key === swatch.dataset.designReviewPaletteSwatch);
        if (!definition) return;
        swatch.addEventListener('pointermove', (event) => {
          event.stopPropagation();
          highlightDefinition(definition, { source: 'pointer' });
        });
        swatch.addEventListener('pointerleave', clearColorHoverMatches);
      });
      options.append(button);
      paletteButtons.set(selectedPalette.name, button);
    });
    ui.paletteGrid.append(section);
    updatePaletteSelection();
  };

  const validCatalogueValues = new Set(catalogueOptions.map((option) => option.value));
  if (!validCatalogueValues.has(state.catalogueFilter)) state.catalogueFilter = 'all';
  const validMeaningValues = new Set(meaningOptions.map((option) => option.value));
  if (!validMeaningValues.has(state.meaningFilter)) state.meaningFilter = 'all';
  ui.colorPanel.dataset.colorWorkspace = 'none';

  const closeCategoryMenu = ({ restoreFocus = false } = {}) => {
    ui.categoryMenu.hidden = true;
    ui.categoryTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) ui.categoryTrigger.focus();
  };
  const openCategoryMenu = () => {
    ui.categoryMenu.hidden = false;
    ui.categoryTrigger.setAttribute('aria-expanded', 'true');
    const selected = ui.categoryMenu.querySelector('[aria-selected="true"]');
    if (selected) {
      ui.categoryMenu.scrollTop = Math.max(0, selected.offsetTop - 60);
      selected.focus();
    }
  };
  const closeMeaningMenu = ({ restoreFocus = false } = {}) => {
    ui.meaningMenu.hidden = true;
    ui.meaningTrigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) ui.meaningTrigger.focus();
  };
  const openMeaningMenu = () => {
    ui.meaningMenu.hidden = false;
    ui.meaningTrigger.setAttribute('aria-expanded', 'true');
    const selected = ui.meaningMenu.querySelector('[aria-selected="true"]');
    if (selected) {
      ui.meaningMenu.scrollTop = Math.max(0, selected.offsetTop - 60);
      selected.focus();
    }
  };

  const setColorWorkspace = (workspace) => {
    const mode = workspace === 'palette' || workspace === 'editor' ? workspace : 'none';
    ui.paletteBrowser.hidden = mode !== 'palette';
    ui.colorEditorBrowser.hidden = mode !== 'editor';
    ui.paletteToggle.setAttribute('aria-expanded', String(mode === 'palette'));
    ui.colorEditorToggle.setAttribute('aria-expanded', String(mode === 'editor'));
    ui.colorPanel.dataset.colorWorkspace = mode;
    closeCategoryMenu();
    closeMeaningMenu();
    if (mode === 'palette') {
      ui.paletteGrid.querySelector('.design-review-palette-options')?.focus?.();
      ui.status.textContent = `Palette browser open: ${catalogueLabelFor(state.catalogueFilter)}`;
    } else if (mode === 'editor') {
      applyMeaningFilter();
      ui.colorList.querySelector('.design-review-color-row:not([hidden]) input')?.focus?.();
      ui.status.textContent = `Colour editor open: ${meaningLabelFor(state.meaningFilter)}`;
    } else {
      ui.status.textContent = `Colour controls restored: ${state.activePalette || 'Custom preview'}`;
    }
  };

  catalogueOptions.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'design-review-category-option';
    button.setAttribute('role', 'option');
    button.dataset.catalogueValue = option.value;
    button.innerHTML = `<span class="design-review-category-option-dot" aria-hidden="true"></span><span>${option.label}</span><small>${option.hint}</small>`;
    button.addEventListener('click', () => {
      state.catalogueFilter = option.value;
      ui.categoryMenu.querySelectorAll('[data-catalogue-value]').forEach((entry) => entry.setAttribute('aria-selected', String(entry.dataset.catalogueValue === state.catalogueFilter)));
      closeCategoryMenu({ restoreFocus: true });
      renderPaletteCatalogue();
      persistStates();
      ui.status.textContent = `Palette catalogue: ${option.label}`;
    });
    ui.categoryMenu.append(button);
  });
  ui.categoryMenu.querySelectorAll('[data-catalogue-value]').forEach((entry) => entry.setAttribute('aria-selected', String(entry.dataset.catalogueValue === state.catalogueFilter)));

  meaningOptions.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'design-review-category-option';
    button.setAttribute('role', 'option');
    button.dataset.meaningValue = option.value;
    button.innerHTML = `<span class="design-review-category-option-dot" aria-hidden="true"></span><span>${option.label}</span><small>${option.hint}</small>`;
    button.addEventListener('click', () => {
      state.meaningFilter = option.value;
      ui.meaningMenu.querySelectorAll('[data-meaning-value]').forEach((entry) => entry.setAttribute('aria-selected', String(entry.dataset.meaningValue === state.meaningFilter)));
      closeMeaningMenu({ restoreFocus: true });
      applyMeaningFilter();
      persistStates();
      ui.status.textContent = `Colour meaning: ${option.label}`;
    });
    ui.meaningMenu.append(button);
  });
  ui.meaningMenu.querySelectorAll('[data-meaning-value]').forEach((entry) => entry.setAttribute('aria-selected', String(entry.dataset.meaningValue === state.meaningFilter)));

  ui.paletteToggle.addEventListener('click', () => setColorWorkspace(ui.paletteBrowser.hidden ? 'palette' : 'none'));
  ui.paletteCollapse.addEventListener('click', () => setColorWorkspace('none'));
  ui.colorEditorToggle.addEventListener('click', () => setColorWorkspace(ui.colorEditorBrowser.hidden ? 'editor' : 'none'));
  ui.colorEditorCollapse.addEventListener('click', () => setColorWorkspace('none'));

  ui.categoryTrigger.addEventListener('click', () => {
    if (ui.categoryMenu.hidden) openCategoryMenu();
    else closeCategoryMenu();
  });
  ui.categoryTrigger.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    openCategoryMenu();
  });
  ui.categoryMenu.addEventListener('keydown', (event) => {
    const options = [...ui.categoryMenu.querySelectorAll('[data-catalogue-value]')];
    const current = Math.max(0, options.indexOf(document.activeElement));
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCategoryMenu({ restoreFocus: true });
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0
      : event.key === 'End' ? options.length - 1
        : event.key === 'ArrowDown' ? Math.min(options.length - 1, current + 1)
          : Math.max(0, current - 1);
    options[next]?.focus();
  });

  ui.meaningTrigger.addEventListener('click', () => {
    if (ui.meaningMenu.hidden) openMeaningMenu();
    else closeMeaningMenu();
  });
  ui.meaningTrigger.addEventListener('keydown', (event) => {
    if (!['ArrowDown', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    openMeaningMenu();
  });
  ui.meaningMenu.addEventListener('keydown', (event) => {
    const options = [...ui.meaningMenu.querySelectorAll('[data-meaning-value]')];
    const current = Math.max(0, options.indexOf(document.activeElement));
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMeaningMenu({ restoreFocus: true });
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0
      : event.key === 'End' ? options.length - 1
        : event.key === 'ArrowDown' ? Math.min(options.length - 1, current + 1)
          : Math.max(0, current - 1);
    options[next]?.focus();
  });

  document.addEventListener('pointermove', (event) => {
    const movement = resolveColorLocationPointerMove(lastPointerPosition, event);
    lastPointerPosition = movement.position;
    pointerHighlightArmed = movement.moved;
    if (!event.target.closest?.('.design-review-color-row, [data-design-review-palette-swatch]')) clearColorHoverMatches();
  }, { passive: true, capture: true });

  document.addEventListener('pointerdown', (event) => {
    lastPointerPosition = { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 };
    pointerHighlightArmed = false;
    keyboardHighlightArmed = false;
    if (!ui.categoryPicker.contains(event.target)) closeCategoryMenu();
    if (!ui.meaningPicker.contains(event.target)) closeMeaningMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') keyboardHighlightArmed = true;
    if (event.key !== 'Escape') return;
    if (!ui.categoryMenu.hidden) closeCategoryMenu();
    else if (!ui.meaningMenu.hidden) closeMeaningMenu();
    else if (ui.colorPanel.dataset.colorWorkspace !== 'none') setColorWorkspace('none');
  });

  const syncControls = () => {
    ui.colorScopeInputs.forEach((input) => { input.checked = input.value === state.scope; });
    definitions.forEach((definition) => {
      const entry = rows.get(definition.key);
      if (!entry) return;
      entry.input.value = state.values[definition.key];
      entry.output.textContent = state.values[definition.key];
    });
    ui.categoryMenu.querySelectorAll('[data-catalogue-value]').forEach((entry) => entry.setAttribute('aria-selected', String(entry.dataset.catalogueValue === state.catalogueFilter)));
    ui.meaningMenu.querySelectorAll('[data-meaning-value]').forEach((entry) => entry.setAttribute('aria-selected', String(entry.dataset.meaningValue === state.meaningFilter)));
    renderPaletteCatalogue();
    applyMeaningFilter();
    updatePaletteSelection();
    updateScopeMarker();
  };

  applyMeaningFilter();

  ui.colorScopeInputs.forEach((input) => {
    input.checked = input.value === state.scope;
    input.addEventListener('change', () => {
      if (!input.checked) return;
      state.scope = input.value;
      clearColorHoverMatches();
      updatePreview();
      ui.status.textContent = activeTarget === 'widget' ? 'Colour edits target the review widget' : state.scope === 'global' ? 'Color preview applies to the whole prototype' : (selectedRegion ? `Color preview scoped to ${labelForRegion(selectedRegion)}` : 'Select a labelled region for scoped preview');
    });
  });

  ui.colorResetAll.addEventListener('click', () => {
    definitions.forEach((definition) => {
      state.values[definition.key] = definition.original;
      state.touched[definition.key] = false;
      rows.get(definition.key).input.value = definition.original;
      rows.get(definition.key).output.textContent = definition.original;
    });
    state.activePalette = null;
    clearColorHoverMatches();
    updatePreview();
    ui.status.textContent = 'All color preview changes reset';
  });

  ui.colorSummary.addEventListener('click', () => {
    const changed = definitions.filter((definition) => state.touched[definition.key]);
    const scopeLabel = activeTarget === 'widget' ? 'Review widget' : state.scope === 'global' ? 'Whole prototype' : (selectedRegion ? labelForRegion(selectedRegion) : 'Selected region not chosen');
    const lines = ['[COLOR PREVIEW]', `Target: ${scopeLabel}`,  `Catalogue: ${catalogueLabelFor(state.catalogueFilter)}`];
    if (state.activePalette) lines.push(`Palette: ${state.activePalette}`);
    if (!changed.length) lines.push('No active preview changes.');
    changed.forEach((definition) => lines.push(`${definition.label}: ${definition.original} -> ${state.values[definition.key]}`));
    const prefix = ui.editor.value && !ui.editor.value.endsWith('\n\n') ? (ui.editor.value.endsWith('\n') ? '\n' : '\n\n') : '';
    ui.editor.value += `${prefix}${lines.join('\n')}\n`;
    ui.editor.dispatchEvent(new Event('input', { bubbles: true }));
    ui.editor.focus();
    ui.editor.setSelectionRange(ui.editor.value.length, ui.editor.value.length);
    ui.status.textContent = 'Color preview summary added';
  });

  annotate();
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && !node.closest?.('.design-review-panel')) annotate(node);
    }));
  });
  observer.observe(document.body, { childList: true, subtree: true });
  renderPaletteCatalogue();
  renderTarget('site', { persist: false });
  renderTarget('widget', { persist: false });
  syncControls();

  return {
    setSelectedRegion(region) {
      selectedRegion = region;
      clearColorHoverMatches();
      renderTarget('site', { persist: false });
      updateScopeMarker();
      if (activeTarget === 'site' && state.scope === 'region') {
        ui.status.textContent = region ? `Color preview scoped to ${labelForRegion(region)}` : 'Select a labelled region for scoped preview';
      }
    },
    refreshPreview() {
      renderTarget('site', { persist: false });
      renderTarget('widget', { persist: false });
    },
    setHighlightActive(active) {
      highlightEnabled = Boolean(active);
      clearColorHoverMatches();
      pointerHighlightArmed = false;
      keyboardHighlightArmed = false;
      lastPointerPosition = null;
    },
    setTarget(target) {
      activeTarget = target === 'widget' ? 'widget' : 'site';
      state = states[activeTarget];
      clearColorHoverMatches();
      pointerHighlightArmed = false;
      keyboardHighlightArmed = false;
      lastPointerPosition = null;
      syncControls();
    }
  };
}

