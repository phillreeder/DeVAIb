import {
  STYLE_HOVER_ATTRIBUTE, STYLE_SCOPE_ACTIVE_ATTRIBUTE, STYLE_SCOPE_ATTRIBUTE, STYLE_STORAGE_KEY,
  WIDGET_STYLE_STORAGE_KEY, normalizeCssColor, notifyDesignReviewStateChanged, parseRgb, rgbToHex,
  targetPreviewSelectors
} from '../runtime/shared.js';
import { labelForRegion } from './regions.js';

export function resolveStyleLocationPointerMove(previous, event = {}) {
  const position = { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 };
  const movedByDelta = (Number(event.movementX) || 0) !== 0 || (Number(event.movementY) || 0) !== 0;
  const movedByPosition = Boolean(previous) && (previous.x !== position.x || previous.y !== position.y);
  return { position, moved: movedByDelta || movedByPosition };
}

export function setupStyleSuite(ui) {
  const host = document.body;
  if (host.dataset.designReviewStyle !== 'enabled') {
    return { setSelectedRegion() {}, refreshPreview() {}, setTarget() {}, setHighlightActive() {} };
  }

  ui.modifiers.hidden = false;
  let selectedRegion = null;
  const sitePreviewStyle = document.querySelector('style[data-design-review-style-preview-styles]') || document.createElement('style');
  if (!sitePreviewStyle.isConnected) {
    sitePreviewStyle.dataset.designReviewStylePreviewStyles = 'true';
    document.head.append(sitePreviewStyle);
  }
  const widgetPreviewStyle = document.querySelector('style[data-design-review-widget-style-preview-styles]') || document.createElement('style');
  if (!widgetPreviewStyle.isConnected) {
    widgetPreviewStyle.dataset.designReviewWidgetStylePreviewStyles = 'true';
    document.head.append(widgetPreviewStyle);
  }

  const safeGet = (key) => {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch { return null; }
  };
  const safeSet = (key, value) => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* File previews may deny storage. */ }
    notifyDesignReviewStateChanged();
  };
  const range = (key, label, group, original, min, max, step, unit, hint, targets = ['all']) => ({ key, label, group, original, type: 'range', min, max, step, unit, hint, targets });
  const color = (key, label, group, original, hint, targets = ['all']) => ({ key, label, group, original, type: 'color', hint, targets });
  const select = (key, label, group, original, options, hint, targets = ['all']) => ({ key, label, group, original, type: 'select', options, hint, targets });
  const toggle = (key, label, group, original, hint, targets = ['all']) => ({ key, label, group, original, type: 'toggle', hint, targets });

  const tabConfigs = {
    shape: {
      label: 'Shape',
      filterLabel: 'Meaning',
      filters: [
        ['all', 'All shapes'], ['surfaces', 'Panels and cards'], ['controls', 'Controls and inputs'], ['indicators', 'Tags and pills'], ['diagrams', 'Diagram elements']
      ],
      definitions: [
        range('panelRadius', 'Panel radius', 'Surfaces', 10, 0, 32, 1, 'px', 'Outer workspace and inspector panels', ['panels']),
        range('cardRadius', 'Card radius', 'Surfaces', 8, 0, 28, 1, 'px', 'Cards and resource surfaces', ['cards', 'resource-cards']),
        range('controlRadius', 'Control radius', 'Controls', 6, 0, 24, 1, 'px', 'Buttons, tabs and navigation controls', ['buttons', 'tabs', 'navigation']),
        range('inputRadius', 'Input radius', 'Controls', 6, 0, 24, 1, 'px', 'Inputs, text areas and selectors', ['inputs']),
        range('pillRadius', 'Pill roundness', 'Indicators', 18, 0, 36, 0.5, 'px', 'Gradual tag, pill and status rounding', ['tags', 'pills', 'status']),
        toggle('pillCapsule', 'Capsule shape', 'Indicators', false, 'Use a full capsule radius independently of the roundness slider', ['tags', 'pills', 'status']),
        range('diagramRadius', 'Diagram-node radius', 'Diagrams', 6, 0, 28, 1, 'px', 'Diagram and flow nodes', ['diagram']),
        range('outlineOffset', 'Outline offset', 'Interaction', 2, -4, 10, 1, 'px', 'Focus and selection outline distance', ['all'])
      ],
      matches(definition, filter) {
        if (filter === 'all') return true;
        if (filter === 'surfaces') return definition.group === 'Surfaces';
        if (filter === 'controls') return definition.group === 'Controls' || definition.group === 'Interaction';
        if (filter === 'indicators') return definition.group === 'Indicators';
        if (filter === 'diagrams') return definition.group === 'Diagrams';
        return true;
      }
    },
    borders: {
      label: 'Borders',
      filterLabel: 'Meaning',
      filters: [
        ['all', 'All borders'], ['structure', 'Structure'], ['interaction', 'Interaction'], ['semantic', 'Semantic'], ['highlight', 'Inner highlight']
      ],
      definitions: [
        range('borderWidth', 'Default border width', 'Structure', 1, 0, 5, 0.5, 'px', 'Standard component border width'),
        range('dividerWidth', 'Divider thickness', 'Structure', 1, 0, 5, 0.5, 'px', 'Panel, table and section dividers', ['panels', 'tables']),
        range('strongBorderWidth', 'Strong border width', 'Interaction', 2, 0, 6, 0.5, 'px', 'Selected and active elements'),
        range('focusRingWidth', 'Focus-ring width', 'Interaction', 2, 0, 8, 0.5, 'px', 'Keyboard focus ring thickness'),
        select('borderStyle', 'Border style', 'Structure', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'], ['double', 'Double']], 'Shared border line style'),
        range('borderOpacity', 'Border opacity', 'Structure', 68, 0, 100, 1, '%', 'Opacity applied to standard borders'),
        color('subtleBorderColor', 'Subtle border', 'Structure', '#536171', 'Quiet surface and divider colour'),
        color('defaultBorderColor', 'Default border', 'Structure', '#704983', 'Normal component border colour'),
        color('strongBorderColor', 'Strong border', 'Interaction', '#e5a5ff', 'Hover and active border colour'),
        color('activeBorderColor', 'Active border', 'Interaction', '#65d4c4', 'Pressed and active control border'),
        color('selectedBorderColor', 'Selected border', 'Interaction', '#ffd479', 'Selected item border colour'),
        color('focusBorderColor', 'Focus border', 'Interaction', '#8db8ff', 'Keyboard focus border colour'),
        color('warningBorderColor', 'Warning border', 'Semantic', '#f4b942', 'Warning component border colour', ['status']),
        color('dangerBorderColor', 'Danger border', 'Semantic', '#ff6b7d', 'Danger component border colour', ['status']),
        range('innerHighlightOpacity', 'Inner highlight', 'Highlight', 12, 0, 45, 1, '%', 'Subtle light edge inside bordered elements')
      ],
      matches(definition, filter) {
        return filter === 'all' || definition.group.toLowerCase() === filter;
      }
    },
    effects: {
      label: 'Effects',
      filterLabel: 'Purpose',
      filters: [
        ['all', 'All effects'], ['elevation', 'Elevation'], ['focus', 'Focus'], ['selected', 'Selected'], ['primary', 'Primary action'], ['information', 'Information'], ['success', 'Success'], ['warning', 'Warning'], ['danger', 'Danger'], ['canvas', 'Canvas']
      ],
      definitions: [
        color('shadowColor', 'Shadow colour', 'Elevation', '#000000', 'Base elevation shadow colour'),
        range('shadowOpacity', 'Shadow opacity', 'Elevation', 32, 0, 80, 1, '%', 'Strength of component elevation'),
        range('shadowBlur', 'Shadow blur', 'Elevation', 16, 0, 60, 1, 'px', 'Softness of elevation shadows'),
        range('shadowSpread', 'Shadow spread', 'Elevation', 0, -8, 20, 1, 'px', 'Expansion of elevation shadows'),
        range('shadowOffsetY', 'Shadow vertical offset', 'Elevation', 6, -12, 24, 1, 'px', 'Vertical displacement of shadows'),
        range('insetShadowOpacity', 'Inset shadow', 'Elevation', 8, 0, 45, 1, '%', 'Interior depth on surfaces'),
        color('focusGlowColor', 'Focus glow colour', 'Focus', '#8db8ff', 'Keyboard focus glow'),
        range('focusGlowIntensity', 'Focus glow intensity', 'Focus', 28, 0, 100, 1, '%', 'Opacity of focus glow'),
        range('focusGlowSpread', 'Focus glow spread', 'Focus', 5, 0, 30, 1, 'px', 'Reach of focus glow'),
        color('selectedGlowColor', 'Selected glow colour', 'Selected', '#ffd479', 'Selected-element glow'),
        range('selectedGlowIntensity', 'Selected glow intensity', 'Selected', 22, 0, 100, 1, '%', 'Opacity of selected glow'),
        range('selectedGlowSpread', 'Selected glow spread', 'Selected', 5, 0, 30, 1, 'px', 'Reach of selected glow'),
        color('primaryGlowColor', 'Primary glow colour', 'Primary', '#65d4c4', 'Primary action glow', ['buttons', 'tabs']),
        range('primaryGlowIntensity', 'Primary glow intensity', 'Primary', 18, 0, 100, 1, '%', 'Primary action glow opacity', ['buttons', 'tabs']),
        color('infoGlowColor', 'Information glow', 'Information', '#55b8ff', 'Information status glow', ['status']),
        range('infoGlowIntensity', 'Information intensity', 'Information', 18, 0, 100, 1, '%', 'Information glow opacity', ['status']),
        color('successGlowColor', 'Success glow', 'Success', '#4fd09b', 'Success status glow', ['status']),
        range('successGlowIntensity', 'Success intensity', 'Success', 18, 0, 100, 1, '%', 'Success glow opacity', ['status']),
        color('warningGlowColor', 'Warning glow', 'Warning', '#f4b942', 'Warning status glow', ['status']),
        range('warningGlowIntensity', 'Warning intensity', 'Warning', 20, 0, 100, 1, '%', 'Warning glow opacity', ['status']),
        color('dangerGlowColor', 'Danger glow', 'Danger', '#ff5369', 'Danger status glow', ['status']),
        range('dangerGlowIntensity', 'Danger intensity', 'Danger', 24, 0, 100, 1, '%', 'Danger glow opacity', ['status']),
        color('canvasGlowColor', 'Canvas glow colour', 'Canvas', '#7aa2f7', 'Diagram canvas ambient glow', ['diagram']),
        range('canvasGlowIntensity', 'Canvas glow intensity', 'Canvas', 12, 0, 100, 1, '%', 'Diagram canvas glow opacity', ['diagram']),
        range('canvasGlowSpread', 'Canvas glow spread', 'Canvas', 12, 0, 50, 1, 'px', 'Diagram canvas glow reach', ['diagram'])
      ],
      matches(definition, filter) {
        return filter === 'all' || definition.group.toLowerCase() === filter;
      }
    },
    surfaces: {
      label: 'Surfaces',
      filterLabel: 'Meaning',
      filters: [
        ['all', 'All surfaces'], ['base', 'Base surfaces'], ['elevated', 'Elevated'], ['overlay', 'Overlays'], ['glass', 'Glass'], ['canvas', 'Canvas'], ['gradient', 'Gradient']
      ],
      definitions: [
        color('surfaceTintColor', 'Surface tint', 'Base', '#65d4c4', 'Tint layered over surfaces', ['panels', 'cards', 'resource-cards']),
        range('surfaceTintOpacity', 'Surface tint strength', 'Base', 0, 0, 35, 1, '%', 'Tint intensity without replacing palette colours', ['panels', 'cards', 'resource-cards']),
        range('surfaceSaturation', 'Surface saturation', 'Base', 100, 40, 180, 1, '%', 'Surface colour saturation', ['panels', 'cards', 'resource-cards']),
        range('elevatedContrast', 'Elevated contrast', 'Elevated', 6, -20, 30, 1, '%', 'Additional lightness for elevated surfaces', ['cards', 'resource-cards']),
        range('overlayOpacity', 'Overlay opacity', 'Overlay', 88, 20, 100, 1, '%', 'Opacity of overlay-like panels', ['panels']),
        range('backdropBlur', 'Backdrop blur', 'Glass', 0, 0, 40, 1, 'px', 'Blur behind translucent surfaces', ['panels', 'cards']),
        range('frostedOpacity', 'Frosted glass', 'Glass', 0, 0, 60, 1, '%', 'Frosted white layer strength', ['panels', 'cards']),
        range('canvasTexture', 'Canvas texture', 'Canvas', 0, 0, 40, 1, '%', 'Subtle grid texture on diagram canvases', ['diagram']),
        range('surfaceInsetHighlight', 'Inset highlight', 'Base', 8, 0, 35, 1, '%', 'Light edge inside surfaces', ['panels', 'cards']),
        range('gradientAngle', 'Gradient direction', 'Gradient', 145, 0, 360, 1, '°', 'Direction of the surface gradient', ['panels', 'cards']),
        range('gradientIntensity', 'Gradient intensity', 'Gradient', 0, 0, 40, 1, '%', 'Strength of the constrained surface gradient', ['panels', 'cards'])
      ],
      matches(definition, filter) {
        return filter === 'all' || definition.group.toLowerCase() === filter;
      }
    },
    density: {
      label: 'Density',
      filterLabel: 'Meaning',
      filters: [['all', 'All density'], ['controls', 'Controls'], ['layout', 'Layout'], ['content', 'Content']],
      definitions: [
        range('controlHeight', 'Control height', 'Controls', 30, 22, 52, 1, 'px', 'Buttons, tabs and navigation controls', ['buttons', 'tabs', 'navigation']),
        range('inputHeight', 'Input height', 'Controls', 32, 22, 58, 1, 'px', 'Inputs and selectors', ['inputs']),
        range('controlPaddingX', 'Horizontal control padding', 'Controls', 10, 2, 28, 1, 'px', 'Horizontal spacing inside controls', ['buttons', 'tabs', 'navigation', 'inputs']),
        range('controlPaddingY', 'Vertical control padding', 'Controls', 6, 0, 18, 1, 'px', 'Vertical spacing inside controls', ['buttons', 'tabs', 'navigation', 'inputs']),
        range('rowGap', 'Row gap', 'Layout', 8, 0, 24, 1, 'px', 'Spacing between rows and list items', ['navigation', 'tables']),
        range('panelPadding', 'Panel padding', 'Layout', 12, 0, 32, 1, 'px', 'Interior spacing of panels', ['panels']),
        range('cardPadding', 'Card padding', 'Content', 10, 0, 30, 1, 'px', 'Interior spacing of cards', ['cards', 'resource-cards']),
        range('cardGap', 'Card spacing', 'Content', 8, 0, 28, 1, 'px', 'Spacing between card contents', ['cards', 'resource-cards']),
        range('iconGap', 'Icon gap', 'Content', 7, 0, 20, 1, 'px', 'Spacing between icon and label', ['buttons', 'tabs', 'navigation'])
      ],
      matches(definition, filter) {
        return filter === 'all' || definition.group.toLowerCase() === filter;
      }
    },
    motion: {
      label: 'Motion',
      filterLabel: 'Meaning',
      filters: [['all', 'All motion'], ['interaction', 'Interaction'], ['focus', 'Focus'], ['panels', 'Panels'], ['accessibility', 'Accessibility']],
      definitions: [
        range('transitionDuration', 'Transition duration', 'Interaction', 160, 0, 800, 10, 'ms', 'Shared state-transition duration'),
        range('hoverLift', 'Hover lift', 'Interaction', 1, -6, 12, 0.5, 'px', 'Vertical lift on hover'),
        range('hoverScale', 'Hover scale', 'Interaction', 100, 90, 112, 0.5, '%', 'Scale applied on hover'),
        range('pressDepth', 'Press depth', 'Interaction', 1, -4, 8, 0.5, 'px', 'Downward movement while pressed'),
        toggle('focusPulse', 'Focus pulse', 'Focus', false, 'Animate focus glow gently'),
        range('glowFadeDuration', 'Glow fade duration', 'Focus', 220, 0, 1200, 10, 'ms', 'Glow transition duration'),
        select('panelMotion', 'Panel opening motion', 'Panels', 'fade', [['none', 'None'], ['fade', 'Fade'], ['slide', 'Slide'], ['scale', 'Scale']], 'Motion used when panel-like surfaces appear', ['panels']),
        range('panelMotionDistance', 'Panel motion distance', 'Panels', 8, 0, 40, 1, 'px', 'Travel distance for panel motion', ['panels']),
        toggle('reducedMotion', 'Reduced-motion preview', 'Accessibility', false, 'Disable all preview motion immediately')
      ],
      matches(definition, filter) {
        return filter === 'all' || definition.group.toLowerCase() === filter;
      }
    }
  };

  const componentOptions = [
    ['buttons', 'Buttons'], ['tags', 'Tags'], ['pills', 'Pills'], ['inputs', 'Inputs'], ['tabs', 'Tabs'], ['navigation', 'Navigation rows'],
    ['cards', 'Cards'], ['panels', 'Panels'], ['status', 'Status indicators'], ['tables', 'Tables'], ['resource-cards', 'Resource cards'], ['diagram', 'Diagram nodes']
  ];
  const componentStates = [['default', 'Default'], ['hover', 'Hover'], ['active', 'Active'], ['selected', 'Selected'], ['focused', 'Focused'], ['disabled', 'Disabled']];
  const componentControlDefinitions = [
    range('componentOpacity', 'Component opacity', 'Appearance', 100, 20, 100, 1, '%', 'Opacity for the selected component state'),
    range('componentRadius', 'Radius', 'Shape', 6, 0, 48, 0.5, 'px', 'State-specific component roundness with a controlled range'),
    range('componentBorderWidth', 'Border width', 'Shape', 1, 0, 8, 0.5, 'px', 'State-specific border thickness'),
    range('componentPaddingX', 'Horizontal padding', 'Spacing', 10, 0, 32, 1, 'px', 'State-specific horizontal spacing'),
    range('componentPaddingY', 'Vertical padding', 'Spacing', 6, 0, 22, 1, 'px', 'State-specific vertical spacing'),
    range('componentShadowBlur', 'Shadow blur', 'Depth', 0, 0, 45, 1, 'px', 'State-specific shadow softness'),
    range('componentGlowIntensity', 'Glow intensity', 'Depth', 0, 0, 100, 1, '%', 'State-specific accent glow'),
    range('componentLift', 'Lift', 'Motion', 0, -8, 12, 0.5, 'px', 'State-specific vertical offset'),
    range('componentScale', 'Scale', 'Motion', 100, 85, 115, 0.5, '%', 'State-specific scale')
  ];
  const componentControlMap = {
    buttons: new Set(componentControlDefinitions.map((item) => item.key)),
    tags: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentGlowIntensity']),
    pills: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentGlowIntensity']),
    inputs: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentShadowBlur', 'componentGlowIntensity']),
    tabs: new Set(componentControlDefinitions.map((item) => item.key)),
    navigation: new Set(componentControlDefinitions.map((item) => item.key)),
    cards: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentShadowBlur', 'componentGlowIntensity', 'componentLift', 'componentScale']),
    panels: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentShadowBlur', 'componentGlowIntensity']),
    status: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentGlowIntensity']),
    tables: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY']),
    'resource-cards': new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentShadowBlur', 'componentGlowIntensity', 'componentLift', 'componentScale']),
    diagram: new Set(['componentOpacity', 'componentRadius', 'componentBorderWidth', 'componentPaddingX', 'componentPaddingY', 'componentShadowBlur', 'componentGlowIntensity', 'componentLift', 'componentScale'])
  };

  const allDefinitions = Object.values(tabConfigs).flatMap((config) => config.definitions);
  const defaults = Object.fromEntries(allDefinitions.map((definition) => [definition.key, definition.original]));
  const createState = (stored = {}) => {
    const next = {
      scope: stored.scope === 'region' ? 'region' : 'global',
      filters: { shape: 'all', borders: 'all', effects: 'all', surfaces: 'all', density: 'all', motion: 'all', ...(stored.filters || {}) },
      values: { ...defaults, ...(stored.values || {}) },
      touched: { ...(stored.touched || {}) },
      component: componentOptions.some(([value]) => value === stored.component) ? stored.component : 'buttons',
      componentState: componentStates.some(([value]) => value === stored.componentState) ? stored.componentState : 'default',
      componentValues: structuredClone(stored.componentValues || {}),
      componentTouched: structuredClone(stored.componentTouched || {})
    };
    if (Number(next.values.pillRadius) > 36) {
      next.values.pillRadius = 18;
      next.values.pillCapsule = true;
      next.touched.pillCapsule = Boolean(next.touched.pillRadius);
    }
    return next;
  };

  const states = {
    site: createState(safeGet(STYLE_STORAGE_KEY) || {}),
    widget: createState(safeGet(WIDGET_STYLE_STORAGE_KEY) || {})
  };
  let activeTarget = 'site';
  let state = states.site;
  let highlightEnabled = false;
  let pointerHighlightArmed = false;
  let keyboardHighlightArmed = false;
  let lastPointerPosition = null;

  const defaultComponentValues = (component, componentState) => {
    const baseRadius = ['tags', 'pills', 'status'].includes(component) ? 18 : ['cards', 'resource-cards'].includes(component) ? 8 : component === 'panels' ? 10 : 6;
    const stateDefaults = {
      default: { componentOpacity: 100, componentRadius: baseRadius, componentBorderWidth: 1, componentPaddingX: 10, componentPaddingY: 6, componentShadowBlur: 0, componentGlowIntensity: 0, componentLift: 0, componentScale: 100 },
      hover: { componentOpacity: 100, componentRadius: baseRadius, componentBorderWidth: 1, componentPaddingX: 10, componentPaddingY: 6, componentShadowBlur: 8, componentGlowIntensity: 8, componentLift: 1, componentScale: 100 },
      active: { componentOpacity: 100, componentRadius: baseRadius, componentBorderWidth: 1, componentPaddingX: 10, componentPaddingY: 6, componentShadowBlur: 2, componentGlowIntensity: 4, componentLift: 1, componentScale: 98 },
      selected: { componentOpacity: 100, componentRadius: baseRadius, componentBorderWidth: 2, componentPaddingX: 10, componentPaddingY: 6, componentShadowBlur: 8, componentGlowIntensity: 20, componentLift: 0, componentScale: 100 },
      focused: { componentOpacity: 100, componentRadius: baseRadius, componentBorderWidth: 2, componentPaddingX: 10, componentPaddingY: 6, componentShadowBlur: 6, componentGlowIntensity: 26, componentLift: 0, componentScale: 100 },
      disabled: { componentOpacity: 48, componentRadius: baseRadius, componentBorderWidth: 1, componentPaddingX: 10, componentPaddingY: 6, componentShadowBlur: 0, componentGlowIntensity: 0, componentLift: 0, componentScale: 100 }
    };
    return { ...stateDefaults[componentState] };
  };

  const ensureComponentState = (component, componentState) => {
    state.componentValues[component] ||= {};
    state.componentValues[component][componentState] ||= defaultComponentValues(component, componentState);
    const current = state.componentValues[component][componentState];
    if (!Number.isFinite(Number(current.componentRadius)) || Number(current.componentRadius) > 48) {
      current.componentRadius = ['tags', 'pills', 'status'].includes(component) ? 18 : 48;
    }
    state.componentTouched[component] ||= {};
    state.componentTouched[component][componentState] ||= {};
    return current;
  };
  const initializeComponentStates = (targetState) => {
    const previousState = state;
    state = targetState;
    componentOptions.forEach(([component]) => componentStates.forEach(([componentState]) => ensureComponentState(component, componentState)));
    state = previousState;
  };
  initializeComponentStates(states.site);
  initializeComponentStates(states.widget);

  const persist = () => {
    safeSet(STYLE_STORAGE_KEY, states.site);
    safeSet(WIDGET_STYLE_STORAGE_KEY, states.widget);
  };
  const componentSelector = (component) => `[data-review-component-token~="${component}"]`;
  const selectedSelectors = (selector) => [`${selector}[data-review-state-selected="true"]`, `${selector}[aria-selected="true"]`, `${selector}[aria-pressed="true"]`, `${selector}[aria-current]`];
  const stateSelectors = (component, componentState) => {
    const base = componentSelector(component);
    if (componentState === 'hover') return [`${base}:hover`];
    if (componentState === 'active') return [`${base}:active`, `${base}[aria-pressed="true"]`];
    if (componentState === 'selected') return selectedSelectors(base);
    if (componentState === 'focused') return [`${base}:focus-visible`];
    if (componentState === 'disabled') return [`${base}:disabled`, `${base}[aria-disabled="true"]`];
    return [base];
  };
  const targetSelectors = (targets = ['all']) => targets.includes('all')
    ? ['[data-review-component-token]']
    : targets.map(componentSelector);
  const scoped = (prefix, selectors, target) => targetPreviewSelectors(target, prefix, selectors.join(', '));
  const alpha = (hex, percent) => `color-mix(in srgb, ${hex} ${Math.max(0, Math.min(100, Number(percent)))}%, transparent)`;
  const valueText = (definition, value) => definition.type === 'toggle' ? (value ? 'On' : 'Off') : definition.type === 'color' ? String(value).toUpperCase() : `${value}${definition.unit || ''}`;

  const clearHoverMatches = () => document.querySelectorAll(`[${STYLE_HOVER_ATTRIBUTE}]`).forEach((element) => element.removeAttribute(STYLE_HOVER_ATTRIBUTE));
  const highlightTargets = (targets = ['all'], { source = 'pointer' } = {}) => {
    if (!highlightEnabled) return;
    if (source === 'pointer' && !pointerHighlightArmed) return;
    if (source === 'focus' && !keyboardHighlightArmed) return;
    clearHoverMatches();
    const searchRoot = state.scope === 'region' && selectedRegion ? selectedRegion : document;
    targetSelectors(targets).forEach((selector) => {
      if (searchRoot.matches?.(selector) && isVisible(searchRoot)) searchRoot.setAttribute(STYLE_HOVER_ATTRIBUTE, 'true');
      searchRoot.querySelectorAll?.(selector).forEach((element) => { if (isVisible(element)) element.setAttribute(STYLE_HOVER_ATTRIBUTE, 'true'); });
    });
  };

  const classifyElement = (element) => {
    if (!(element instanceof Element) || element.closest('.design-review-panel')) return;
    const tokens = new Set();
    const classes = typeof element.className === 'string' ? element.className.toLowerCase() : '';
    const tagName = element.tagName.toLowerCase();
    if (tagName === 'button' || element.getAttribute('role') === 'button') tokens.add('buttons');
    if (['input', 'textarea', 'select'].includes(tagName)) tokens.add('inputs');
    if (tagName === 'table' || tagName === 'th' || tagName === 'td' || classes.includes('table')) tokens.add('tables');
    if (element.getAttribute('role') === 'tab' || element.hasAttribute('data-tab') || element.hasAttribute('data-inspector-tab') || /(^|\s)tab(\s|$)/.test(classes)) tokens.add('tabs');
    if (/tag|material-kind|priority|eyebrow/.test(classes)) tokens.add('tags');
    if (/pill|chip/.test(classes)) tokens.add('pills');
    if (/status|priority/.test(classes) || ['success', 'info', 'warning', 'danger'].includes(element.dataset.actionBgToken)) tokens.add('status');
    if (/diagram-node|mini-node|inline-node|canvas/.test(classes) || element.dataset.bgToken === 'canvas') tokens.add('diagram');
    if (/resource.*card|mini-resource-card|palette-card/.test(classes) || element.hasAttribute('data-resource')) tokens.add('resource-cards');
    if (/card/.test(classes) || ['surface', 'elevated'].includes(element.dataset.bgToken)) tokens.add('cards');
    if (/panel|inspector|navigator|workbench/.test(classes) || element.dataset.bgToken === 'panel') tokens.add('panels');
    if (/nav|menu|tree-row|project-option|workspace-mode-option|resource-row|context-list-row|filter-button/.test(classes)) tokens.add('navigation');
    if (element.hasAttribute('data-action-bg-token') && !tokens.size) tokens.add('buttons');
    if (!tokens.size) return;
    element.dataset.reviewComponentToken = [...tokens].join(' ');
    const selected = element.getAttribute('aria-selected') === 'true' || element.getAttribute('aria-pressed') === 'true' || element.hasAttribute('aria-current') || /(^|\s)(active|selected|open)(\s|$)/.test(classes);
    if (selected) element.dataset.reviewStateSelected = 'true';
    else delete element.dataset.reviewStateSelected;
  };
  const annotate = (root = document) => {
    const candidates = root === document ? document.querySelectorAll('body *') : [root, ...root.querySelectorAll('*')];
    candidates.forEach(classifyElement);
  };

  const updateScopeMarker = () => {
    const siteState = states.site;
    document.documentElement.setAttribute(STYLE_SCOPE_ATTRIBUTE, siteState.scope);
    document.querySelectorAll(`[${STYLE_SCOPE_ACTIVE_ATTRIBUTE}]`).forEach((element) => element.removeAttribute(STYLE_SCOPE_ACTIVE_ATTRIBUTE));
    if (siteState.scope === 'region' && selectedRegion) selectedRegion.setAttribute(STYLE_SCOPE_ACTIVE_ATTRIBUTE, 'true');
    ui.stylePanels.forEach((panel) => {
      panel.querySelectorAll('input[data-style-scope]').forEach((input) => { input.checked = input.value === state.scope; });
      const label = panel.querySelector('[data-style-scope-label]');
      if (label) label.innerHTML = activeTarget === 'widget'
        ? 'Target: <strong>Review widget</strong>'
        : `Scope: <strong>${state.scope === 'global' ? 'Whole prototype' : selectedRegion ? labelForRegion(selectedRegion) : 'Select a region'}</strong>`;
    });
  };

  const buildPreviewRules = (target) => {
    const previousState = state;
    state = states[target];
    annotate();
    const prefix = state.scope === 'region'
      ? `html[${STYLE_SCOPE_ATTRIBUTE}="region"] [${STYLE_SCOPE_ACTIVE_ATTRIBUTE}]`
      : `html[${STYLE_SCOPE_ATTRIBUTE}="global"]`;
    const rules = [];
    if (target === 'site' && state.scope === 'region' && !selectedRegion) {
      state = previousState;
      return '';
    }
    const all = scoped(prefix, ['[data-review-component-token]'], target);
    rules.push(`@keyframes design-review-focus-pulse { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.12); } }`);
    rules.push(`@keyframes design-review-panel-fade { from { opacity: .35; } to { opacity: 1; } }`);
    rules.push(`@keyframes design-review-panel-slide { from { opacity: .35; transform: translateY(var(--dr-panel-distance, 8px)); } to { opacity: 1; transform: translateY(0); } }`);
    rules.push(`@keyframes design-review-panel-scale { from { opacity: .35; transform: scale(.97); } to { opacity: 1; transform: scale(1); } }`);
    rules.push(`${all} { --dr-shadow-layer: 0 0 0 transparent; --dr-inset-layer: inset 0 0 0 transparent; --dr-glow-layer: 0 0 0 transparent; --dr-component-shadow-layer: 0 0 0 transparent; --dr-component-glow-layer: 0 0 0 transparent; --dr-motion-lift: 0px; --dr-motion-scale: 1; --dr-component-lift: 0px; --dr-component-scale: 1; }`);

    const touched = (key) => Boolean(state.touched[key]);
    const add = (selectors, declaration) => rules.push(`${scoped(prefix, selectors, target)} { ${declaration} }`);

    if (touched('panelRadius')) add([componentSelector('panels')], `border-radius: ${state.values.panelRadius}px !important;`);
    if (touched('cardRadius')) add([componentSelector('cards'), componentSelector('resource-cards')], `border-radius: ${state.values.cardRadius}px !important;`);
    if (touched('controlRadius')) add([componentSelector('buttons'), componentSelector('tabs'), componentSelector('navigation')], `border-radius: ${state.values.controlRadius}px !important;`);
    if (touched('inputRadius')) add([componentSelector('inputs')], `border-radius: ${state.values.inputRadius}px !important;`);
    if (touched('pillRadius') || touched('pillCapsule')) add([componentSelector('tags'), componentSelector('pills'), componentSelector('status')], `border-radius: ${state.values.pillCapsule ? 999 : state.values.pillRadius}px !important;`);
    if (touched('diagramRadius')) add([componentSelector('diagram')], `border-radius: ${state.values.diagramRadius}px !important;`);
    if (touched('outlineOffset')) add(['[data-review-component-token]:focus-visible', ...selectedSelectors('[data-review-component-token]')], `outline-offset: ${state.values.outlineOffset}px !important;`);

    const borderKeys = ['borderWidth', 'borderStyle', 'borderOpacity', 'defaultBorderColor'];
    if (borderKeys.some(touched)) {
      add(['[data-review-component-token]'], `border-width: ${state.values.borderWidth}px !important; border-style: ${state.values.borderStyle} !important; border-color: ${alpha(state.values.defaultBorderColor, state.values.borderOpacity)} !important;`);
    }
    if (touched('subtleBorderColor') || touched('dividerWidth')) add([componentSelector('panels'), componentSelector('tables')], `border-color: ${state.values.subtleBorderColor} !important; border-width: ${state.values.dividerWidth}px !important;`);
    if (touched('strongBorderColor') || touched('strongBorderWidth')) add(['[data-review-component-token]:hover'], `border-color: ${state.values.strongBorderColor} !important; border-width: ${state.values.strongBorderWidth}px !important;`);
    if (touched('activeBorderColor') || touched('strongBorderWidth')) add(['[data-review-component-token]:active', '[data-review-component-token][aria-pressed="true"]'], `border-color: ${state.values.activeBorderColor} !important; border-width: ${state.values.strongBorderWidth}px !important;`);
    if (touched('selectedBorderColor') || touched('strongBorderWidth')) add(selectedSelectors('[data-review-component-token]'), `border-color: ${state.values.selectedBorderColor} !important; border-width: ${state.values.strongBorderWidth}px !important;`);
    if (touched('focusBorderColor') || touched('focusRingWidth')) add(['[data-review-component-token]:focus-visible'], `border-color: ${state.values.focusBorderColor} !important; outline: ${state.values.focusRingWidth}px solid ${alpha(state.values.focusBorderColor, 72)} !important;`);
    if (touched('warningBorderColor')) add(['[data-action-bg-token="warning"]'], `border-color: ${state.values.warningBorderColor} !important;`);
    if (touched('dangerBorderColor')) add(['[data-action-bg-token="danger"]'], `border-color: ${state.values.dangerBorderColor} !important;`);
    if (touched('innerHighlightOpacity')) add(['[data-review-component-token]'], `--dr-inset-layer: inset 0 1px 0 ${alpha('#ffffff', state.values.innerHighlightOpacity)};`);

    if (['shadowColor', 'shadowOpacity', 'shadowBlur', 'shadowSpread', 'shadowOffsetY'].some(touched)) {
      add([componentSelector('panels'), componentSelector('cards'), componentSelector('resource-cards'), componentSelector('diagram')], `--dr-shadow-layer: 0 ${state.values.shadowOffsetY}px ${state.values.shadowBlur}px ${state.values.shadowSpread}px ${alpha(state.values.shadowColor, state.values.shadowOpacity)};`);
    }
    if (touched('insetShadowOpacity')) add([componentSelector('panels'), componentSelector('cards'), componentSelector('resource-cards')], `--dr-inset-layer: inset 0 2px 7px ${alpha('#000000', state.values.insetShadowOpacity)};`);
    if (['focusGlowColor', 'focusGlowIntensity', 'focusGlowSpread'].some(touched)) add(['[data-review-component-token]:focus-visible'], `--dr-glow-layer: 0 0 ${state.values.focusGlowSpread}px ${alpha(state.values.focusGlowColor, state.values.focusGlowIntensity)};`);
    if (['selectedGlowColor', 'selectedGlowIntensity', 'selectedGlowSpread'].some(touched)) add(selectedSelectors('[data-review-component-token]'), `--dr-glow-layer: 0 0 ${state.values.selectedGlowSpread}px ${alpha(state.values.selectedGlowColor, state.values.selectedGlowIntensity)};`);
    if (['primaryGlowColor', 'primaryGlowIntensity'].some(touched)) add(['[data-action-bg-token="primary"]'], `--dr-glow-layer: 0 0 12px ${alpha(state.values.primaryGlowColor, state.values.primaryGlowIntensity)};`);
    if (['infoGlowColor', 'infoGlowIntensity'].some(touched)) add(['[data-action-bg-token="info"]'], `--dr-glow-layer: 0 0 12px ${alpha(state.values.infoGlowColor, state.values.infoGlowIntensity)};`);
    if (['successGlowColor', 'successGlowIntensity'].some(touched)) add(['[data-action-bg-token="success"]'], `--dr-glow-layer: 0 0 12px ${alpha(state.values.successGlowColor, state.values.successGlowIntensity)};`);
    if (['warningGlowColor', 'warningGlowIntensity'].some(touched)) add(['[data-action-bg-token="warning"]'], `--dr-glow-layer: 0 0 12px ${alpha(state.values.warningGlowColor, state.values.warningGlowIntensity)};`);
    if (['dangerGlowColor', 'dangerGlowIntensity'].some(touched)) add(['[data-action-bg-token="danger"]'], `--dr-glow-layer: 0 0 14px ${alpha(state.values.dangerGlowColor, state.values.dangerGlowIntensity)};`);
    if (['canvasGlowColor', 'canvasGlowIntensity', 'canvasGlowSpread'].some(touched)) add(['[data-bg-token="canvas"]', componentSelector('diagram')], `--dr-glow-layer: 0 0 ${state.values.canvasGlowSpread}px ${alpha(state.values.canvasGlowColor, state.values.canvasGlowIntensity)};`);

    if (touched('surfaceTintColor') || touched('surfaceTintOpacity') || touched('gradientAngle') || touched('gradientIntensity') || touched('frostedOpacity')) {
      const tint = alpha(state.values.surfaceTintColor, state.values.surfaceTintOpacity);
      const gradient = alpha(state.values.surfaceTintColor, state.values.gradientIntensity);
      const frost = alpha('#ffffff', state.values.frostedOpacity);
      add([componentSelector('panels'), componentSelector('cards'), componentSelector('resource-cards')], `background-image: linear-gradient(${state.values.gradientAngle}deg, ${gradient}, ${frost}, ${tint}) !important;`);
    }
    if (touched('surfaceSaturation')) add([componentSelector('panels'), componentSelector('cards'), componentSelector('resource-cards')], `filter: saturate(${state.values.surfaceSaturation}%) !important;`);
    if (touched('elevatedContrast')) add(['[data-bg-token="elevated"]', componentSelector('resource-cards')], `background-image: linear-gradient(${state.values.gradientAngle}deg, ${alpha('#ffffff', Math.max(0, state.values.elevatedContrast))}, ${alpha('#000000', Math.max(0, -state.values.elevatedContrast))}) !important;`);
    if (touched('overlayOpacity')) add([componentSelector('panels')], `opacity: ${state.values.overlayOpacity / 100} !important;`);
    if (touched('backdropBlur')) add([componentSelector('panels'), componentSelector('cards')], `backdrop-filter: blur(${state.values.backdropBlur}px) !important;`);
    if (touched('canvasTexture')) add(['[data-bg-token="canvas"]'], `background-image: linear-gradient(${alpha(state.values.canvasGlowColor, state.values.canvasTexture)} 1px, transparent 1px), linear-gradient(90deg, ${alpha(state.values.canvasGlowColor, state.values.canvasTexture)} 1px, transparent 1px) !important; background-size: 18px 18px !important;`);
    if (touched('surfaceInsetHighlight')) add([componentSelector('panels'), componentSelector('cards'), componentSelector('resource-cards')], `--dr-inset-layer: inset 0 1px 0 ${alpha('#ffffff', state.values.surfaceInsetHighlight)};`);

    if (touched('controlHeight')) add([componentSelector('buttons'), componentSelector('tabs'), componentSelector('navigation')], `min-height: ${state.values.controlHeight}px !important;`);
    if (touched('inputHeight')) add([componentSelector('inputs')], `min-height: ${state.values.inputHeight}px !important;`);
    if (touched('controlPaddingX') || touched('controlPaddingY')) add([componentSelector('buttons'), componentSelector('tabs'), componentSelector('navigation'), componentSelector('inputs')], `padding-inline: ${state.values.controlPaddingX}px !important; padding-block: ${state.values.controlPaddingY}px !important;`);
    if (touched('rowGap')) add([componentSelector('navigation'), componentSelector('tables')], `gap: ${state.values.rowGap}px !important;`);
    if (touched('panelPadding')) add([componentSelector('panels')], `padding: ${state.values.panelPadding}px !important;`);
    if (touched('cardPadding')) add([componentSelector('cards'), componentSelector('resource-cards')], `padding: ${state.values.cardPadding}px !important;`);
    if (touched('cardGap')) add([componentSelector('cards'), componentSelector('resource-cards')], `gap: ${state.values.cardGap}px !important;`);
    if (touched('iconGap')) add([componentSelector('buttons'), componentSelector('tabs'), componentSelector('navigation')], `column-gap: ${state.values.iconGap}px !important;`);

    componentOptions.forEach(([component]) => componentStates.forEach(([componentState]) => {
      const current = ensureComponentState(component, componentState);
      const touchedMap = state.componentTouched[component][componentState];
      const declarations = [];
      if (touchedMap.componentOpacity) declarations.push(`opacity: ${current.componentOpacity / 100} !important`);
      if (touchedMap.componentRadius) declarations.push(`border-radius: ${current.componentRadius}px !important`);
      if (touchedMap.componentBorderWidth) declarations.push(`border-width: ${current.componentBorderWidth}px !important`);
      if (touchedMap.componentPaddingX) declarations.push(`padding-inline: ${current.componentPaddingX}px !important`);
      if (touchedMap.componentPaddingY) declarations.push(`padding-block: ${current.componentPaddingY}px !important`);
      if (touchedMap.componentShadowBlur) declarations.push(`--dr-component-shadow-layer: 0 4px ${current.componentShadowBlur}px ${alpha('#000000', 32)}`);
      if (touchedMap.componentGlowIntensity) declarations.push(`--dr-component-glow-layer: 0 0 12px ${alpha(state.values.primaryGlowColor, current.componentGlowIntensity)}`);
      if (touchedMap.componentLift) declarations.push(`--dr-component-lift: ${current.componentLift}px`);
      if (touchedMap.componentScale) declarations.push(`--dr-component-scale: ${current.componentScale / 100}`);
      if (declarations.length) add(stateSelectors(component, componentState), `${declarations.join('; ')};`);
    }));

    if (touched('transitionDuration') || touched('glowFadeDuration')) add(['[data-review-component-token]'], `transition-duration: ${state.values.transitionDuration}ms, ${state.values.glowFadeDuration}ms !important; transition-property: transform, box-shadow, border-color, background-color, opacity, filter !important;`);
    if (touched('hoverLift') || touched('hoverScale')) add(['[data-review-component-token]:hover'], `--dr-motion-lift: ${-Number(state.values.hoverLift)}px; --dr-motion-scale: ${state.values.hoverScale / 100};`);
    if (touched('pressDepth')) add(['[data-review-component-token]:active'], `--dr-motion-lift: ${Number(state.values.pressDepth)}px;`);
    if (touched('focusPulse') && state.values.focusPulse) add(['[data-review-component-token]:focus-visible'], `animation: design-review-focus-pulse ${Math.max(450, state.values.glowFadeDuration * 4)}ms ease-in-out infinite !important;`);
    if (touched('panelMotion') || touched('panelMotionDistance')) {
      const animationName = state.values.panelMotion === 'slide' ? 'design-review-panel-slide' : state.values.panelMotion === 'scale' ? 'design-review-panel-scale' : state.values.panelMotion === 'fade' ? 'design-review-panel-fade' : 'none';
      add([componentSelector('panels')], `--dr-panel-distance: ${state.values.panelMotionDistance}px; animation: ${animationName} ${Math.max(1, state.values.transitionDuration)}ms ease both !important;`);
    }
    if (touched('reducedMotion') && state.values.reducedMotion) add(['[data-review-component-token]'], `animation: none !important; transition: none !important; transform: none !important;`);

    rules.push(`${all} { box-shadow: var(--dr-inset-layer), var(--dr-shadow-layer), var(--dr-component-shadow-layer), var(--dr-glow-layer), var(--dr-component-glow-layer) !important; transform: translateY(calc(var(--dr-motion-lift) + var(--dr-component-lift))) scale(calc(var(--dr-motion-scale) * var(--dr-component-scale))) !important; }`);
    const cssText = rules.join('\n\n');
    state = previousState;
    return cssText;
  };

  const renderTarget = (target, { persistState = true } = {}) => {
    (target === 'widget' ? widgetPreviewStyle : sitePreviewStyle).textContent = buildPreviewRules(target);
    updateScopeMarker();
    if (persistState) persist();
  };

  const updatePreview = ({ persistState = true } = {}) => renderTarget(activeTarget, { persistState });

  const renderControl = (definition, panelState, onChange, onReset, targets = definition.targets) => {
    const row = document.createElement('div');
    row.className = 'design-review-style-control';
    row.dataset.styleControlKey = definition.key;
    row.dataset.styleControlGroup = definition.group;
    row.innerHTML = `<div class="design-review-style-control-copy"><strong>${definition.label}</strong><small>${definition.hint || ''}</small></div>`;
    const value = panelState[definition.key];
    let input;
    if (definition.type === 'range') {
      input = document.createElement('input');
      input.type = 'range'; input.min = definition.min; input.max = definition.max; input.step = definition.step; input.value = value;
      row.append(input);
    } else if (definition.type === 'color') {
      const wrap = document.createElement('div');
      wrap.className = 'design-review-style-color-inputs';
      input = document.createElement('input'); input.type = 'color'; input.value = value;
      const dropper = document.createElement('button');
      dropper.type = 'button'; dropper.className = 'design-review-style-eyedropper'; dropper.textContent = '⌾'; dropper.title = 'Pick a colour from the screen'; dropper.setAttribute('aria-label', `Pick ${definition.label} from the screen`);
      if (!('EyeDropper' in window)) { dropper.disabled = true; dropper.title = 'EyeDropper API is not available in this browser'; }
      dropper.addEventListener('click', async () => {
        try {
          const result = await new window.EyeDropper().open();
          input.value = rgbToHex(result.sRGBHex);
          onChange(input.value);
        } catch (error) {
          if (error?.name !== 'AbortError') ui.status.textContent = `Could not sample ${definition.label}`;
        }
      });
      wrap.append(input, dropper); row.append(wrap);
    } else if (definition.type === 'select') {
      input = document.createElement('select');
      definition.options.forEach(([optionValue, optionLabel]) => input.add(new Option(optionLabel, optionValue)));
      input.value = value; row.append(input);
    } else {
      input = document.createElement('input'); input.type = 'checkbox'; input.checked = Boolean(value); row.append(input);
    }
    const output = document.createElement('output'); output.className = 'design-review-style-value'; output.textContent = valueText(definition, value);
    const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'design-review-style-reset'; reset.textContent = '↺'; reset.title = `Reset ${definition.label}`;
    row.append(output, reset);
    const commit = () => {
      const next = definition.type === 'toggle' ? input.checked : definition.type === 'range' ? Number(input.value) : input.value;
      output.textContent = valueText(definition, next);
      onChange(next);
    };
    input.addEventListener('input', commit);
    input.addEventListener('change', commit);
    reset.addEventListener('click', () => {
      const next = onReset();
      if (definition.type === 'toggle') input.checked = Boolean(next);
      else input.value = next;
      output.textContent = valueText(definition, next);
    });
    const resolvedTargets = () => typeof targets === 'function' ? targets() : targets;
    row.addEventListener('pointermove', () => highlightTargets(resolvedTargets(), { source: 'pointer' }));
    row.addEventListener('pointerleave', clearHoverMatches);
    row.addEventListener('focusin', () => {
      highlightTargets(resolvedTargets(), { source: 'focus' });
      keyboardHighlightArmed = false;
    });
    row.addEventListener('focusout', clearHoverMatches);
    return { row, input, output };
  };

  const addScope = (panel, tabName) => {
    const row = document.createElement('div');
    row.className = 'design-review-scope-row';
    row.innerHTML = `<label class="design-review-scope-option"><input type="radio" data-style-scope name="design-review-${tabName}-scope" value="global" /> Whole prototype</label><label class="design-review-scope-option"><input type="radio" data-style-scope name="design-review-${tabName}-scope" value="region" /> Selected region</label>`;
    row.querySelectorAll('input').forEach((input) => input.addEventListener('change', () => {
      if (!input.checked) return;
      state.scope = input.value;
      clearHoverMatches();
      updatePreview();
      ui.status.textContent = state.scope === 'global' ? 'Style preview applies to the whole prototype' : selectedRegion ? `Style preview scoped to ${labelForRegion(selectedRegion)}` : 'Select a labelled region for scoped preview';
    }));
    panel.append(row);
  };

  const renderStandardPanel = (tabName, config) => {
    const panel = ui.stylePanels.find((entry) => entry.dataset.designReviewStylePanel === tabName);
    if (!panel) return;
    panel.innerHTML = '';
    addScope(panel, tabName);
    const filterRow = document.createElement('div'); filterRow.className = 'design-review-style-filter-row';
    const filterLabel = document.createElement('label'); filterLabel.className = 'design-review-style-filter';
    filterLabel.innerHTML = `<span>${config.filterLabel}</span>`;
    const filter = document.createElement('select'); filter.className = 'design-review-style-select';
    config.filters.forEach(([value, label]) => filter.add(new Option(label, value)));
    filter.value = state.filters[tabName] || 'all'; filterLabel.append(filter); filterRow.append(filterLabel); panel.append(filterRow);
    const list = document.createElement('div'); list.className = 'design-review-style-control-list'; panel.append(list);
    const rows = new Map(); const headers = new Map();
    let previousGroup = null;
    config.definitions.forEach((definition) => {
      if (definition.group !== previousGroup) {
        const header = document.createElement('div'); header.className = 'design-review-style-group'; header.textContent = definition.group; list.append(header); headers.set(definition.group, header); previousGroup = definition.group;
      }
      const control = renderControl(definition, state.values, (next) => {
        state.values[definition.key] = next;
        state.touched[definition.key] = true;
        if (definition.key === 'pillRadius') {
          state.values.pillCapsule = false;
          state.touched.pillCapsule = true;
          const capsule = rows.get('pillCapsule');
          if (capsule) {
            capsule.input.checked = false;
            capsule.output.textContent = 'Off';
          }
        }
        updatePreview();
        ui.status.textContent = `${definition.label}: ${valueText(definition, next)}`;
      }, () => {
        state.values[definition.key] = definition.original; state.touched[definition.key] = false; updatePreview(); ui.status.textContent = `${definition.label} reset`; return definition.original;
      });
      list.append(control.row); rows.set(definition.key, control);
    });
    const applyFilter = () => {
      state.filters[tabName] = filter.value;
      config.definitions.forEach((definition) => { rows.get(definition.key).row.hidden = !config.matches(definition, filter.value); });
      headers.forEach((header, group) => { header.hidden = !config.definitions.some((definition) => definition.group === group && config.matches(definition, filter.value)); });
      persist();
    };
    filter.addEventListener('change', () => { applyFilter(); ui.status.textContent = `${config.label} meaning: ${filter.options[filter.selectedIndex].text}`; });
    applyFilter();
    const actions = document.createElement('div'); actions.className = 'design-review-style-actions';
    actions.innerHTML = `<span class="design-review-style-actions-copy" data-style-scope-label></span><span class="design-review-style-actions-buttons"><button class="design-review-button" type="button" data-style-summary>Add summary</button><button class="design-review-button" type="button" data-style-reset>Reset tab</button></span>`;
    panel.append(actions);
    actions.querySelector('[data-style-reset]').addEventListener('click', () => {
      config.definitions.forEach((definition) => { state.values[definition.key] = definition.original; state.touched[definition.key] = false; const control = rows.get(definition.key); if (definition.type === 'toggle') control.input.checked = Boolean(definition.original); else control.input.value = definition.original; control.output.textContent = valueText(definition, definition.original); });
      updatePreview(); ui.status.textContent = `${config.label} preview reset`;
    });
    actions.querySelector('[data-style-summary]').addEventListener('click', () => appendSummary(tabName, config.label, config.definitions));
  };

  const appendSummary = (tabName, label, definitions) => {
    const lines = [`[${label.toUpperCase()} PREVIEW]`, `Scope: ${state.scope === 'global' ? 'Whole prototype' : selectedRegion ? labelForRegion(selectedRegion) : 'Selected region not chosen'}`];
    const changed = definitions.filter((definition) => state.touched[definition.key]);
    if (!changed.length) lines.push('No active preview changes.');
    changed.forEach((definition) => lines.push(`${definition.label}: ${definition.original} -> ${valueText(definition, state.values[definition.key])}`));
    const prefix = ui.editor.value && !ui.editor.value.endsWith('\n\n') ? (ui.editor.value.endsWith('\n') ? '\n' : '\n\n') : '';
    ui.editor.value += `${prefix}${lines.join('\n')}\n`;
    ui.editor.dispatchEvent(new Event('input', { bubbles: true }));
    ui.status.textContent = `${label} preview summary added`;
  };

  const renderComponentsPanel = () => {
    const panel = ui.stylePanels.find((entry) => entry.dataset.designReviewStylePanel === 'components');
    if (!panel) return;
    panel.innerHTML = ''; addScope(panel, 'components');
    const filters = document.createElement('div'); filters.className = 'design-review-style-filter-row'; filters.style.setProperty('--design-review-filter-columns', '2');
    const componentLabel = document.createElement('label'); componentLabel.className = 'design-review-style-filter'; componentLabel.innerHTML = '<span>Component</span>';
    const componentSelect = document.createElement('select'); componentSelect.className = 'design-review-style-select'; componentOptions.forEach(([value, label]) => componentSelect.add(new Option(label, value))); componentSelect.value = state.component; componentLabel.append(componentSelect);
    const stateLabel = document.createElement('label'); stateLabel.className = 'design-review-style-filter'; stateLabel.innerHTML = '<span>State</span>';
    const stateSelect = document.createElement('select'); stateSelect.className = 'design-review-style-select'; componentStates.forEach(([value, label]) => stateSelect.add(new Option(label, value))); stateSelect.value = state.componentState; stateLabel.append(stateSelect);
    filters.append(componentLabel, stateLabel); panel.append(filters);
    const list = document.createElement('div'); list.className = 'design-review-style-control-list'; panel.append(list);
    const rows = new Map(); let previousGroup = null;
    componentControlDefinitions.forEach((definition) => {
      if (definition.group !== previousGroup) { const header = document.createElement('div'); header.className = 'design-review-style-group'; header.dataset.styleComponentGroup = definition.group; header.textContent = definition.group; list.append(header); previousGroup = definition.group; }
      const currentValues = ensureComponentState(state.component, state.componentState);
      const control = renderControl(definition, currentValues, (next) => {
        const current = ensureComponentState(state.component, state.componentState); current[definition.key] = next; state.componentTouched[state.component][state.componentState][definition.key] = true; updatePreview(); ui.status.textContent = `${componentSelect.options[componentSelect.selectedIndex].text} ${stateSelect.options[stateSelect.selectedIndex].text.toLowerCase()} ${definition.label.toLowerCase()}: ${valueText(definition, next)}`;
      }, () => {
        const original = defaultComponentValues(state.component, state.componentState)[definition.key]; const current = ensureComponentState(state.component, state.componentState); current[definition.key] = original; state.componentTouched[state.component][state.componentState][definition.key] = false; updatePreview(); return original;
      }, () => [state.component]);
      list.append(control.row); rows.set(definition.key, control);
    });
    const refresh = () => {
      state.component = componentSelect.value; state.componentState = stateSelect.value;
      const values = ensureComponentState(state.component, state.componentState); const allowed = componentControlMap[state.component];
      componentControlDefinitions.forEach((definition) => { const control = rows.get(definition.key); control.row.hidden = !allowed.has(definition.key); if (definition.type === 'toggle') control.input.checked = Boolean(values[definition.key]); else control.input.value = values[definition.key]; control.output.textContent = valueText(definition, values[definition.key]); });
      list.querySelectorAll('[data-style-component-group]').forEach((header) => { header.hidden = !componentControlDefinitions.some((definition) => definition.group === header.dataset.styleComponentGroup && allowed.has(definition.key)); });
      persist(); highlightTargets([state.component]); setTimeout(clearHoverMatches, 650);
    };
    componentSelect.addEventListener('change', refresh); stateSelect.addEventListener('change', refresh); refresh();
    const actions = document.createElement('div'); actions.className = 'design-review-style-actions'; actions.innerHTML = `<span class="design-review-style-actions-copy" data-style-scope-label></span><span class="design-review-style-actions-buttons"><button class="design-review-button" type="button" data-component-summary>Add summary</button><button class="design-review-button" type="button" data-component-reset>Reset state</button></span>`; panel.append(actions);
    actions.querySelector('[data-component-reset]').addEventListener('click', () => { state.componentValues[state.component][state.componentState] = defaultComponentValues(state.component, state.componentState); state.componentTouched[state.component][state.componentState] = {}; refresh(); updatePreview(); ui.status.textContent = 'Component state preview reset'; });
    actions.querySelector('[data-component-summary]').addEventListener('click', () => {
      const values = ensureComponentState(state.component, state.componentState); const touchedMap = state.componentTouched[state.component][state.componentState]; const lines = ['[COMPONENT PREVIEW]', `Component: ${componentSelect.options[componentSelect.selectedIndex].text}`, `State: ${stateSelect.options[stateSelect.selectedIndex].text}`];
      const changed = componentControlDefinitions.filter((definition) => touchedMap[definition.key]); if (!changed.length) lines.push('No active preview changes.'); changed.forEach((definition) => lines.push(`${definition.label}: ${valueText(definition, values[definition.key])}`));
      const prefix = ui.editor.value && !ui.editor.value.endsWith('\n\n') ? (ui.editor.value.endsWith('\n') ? '\n' : '\n\n') : ''; ui.editor.value += `${prefix}${lines.join('\n')}\n`; ui.editor.dispatchEvent(new Event('input', { bubbles: true })); ui.status.textContent = 'Component preview summary added';
    });
  };

  const renderDensityPresets = () => {
    const panel = ui.stylePanels.find((entry) => entry.dataset.designReviewStylePanel === 'density');
    const filterRow = panel?.querySelector('.design-review-style-filter-row');
    if (!filterRow) return;
    panel.style.gridTemplateRows = 'auto auto auto minmax(0, 1fr) auto';
    const presets = document.createElement('div'); presets.className = 'design-review-density-presets';
    const valuesByPreset = {
      compact: { controlHeight: 26, inputHeight: 28, controlPaddingX: 7, controlPaddingY: 3, rowGap: 5, panelPadding: 8, cardPadding: 7, cardGap: 5, iconGap: 5 },
      comfortable: { controlHeight: 30, inputHeight: 32, controlPaddingX: 10, controlPaddingY: 6, rowGap: 8, panelPadding: 12, cardPadding: 10, cardGap: 8, iconGap: 7 },
      spacious: { controlHeight: 38, inputHeight: 40, controlPaddingX: 15, controlPaddingY: 9, rowGap: 13, panelPadding: 18, cardPadding: 16, cardGap: 13, iconGap: 10 }
    };
    Object.entries(valuesByPreset).forEach(([name, values]) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'design-review-density-preset'; button.textContent = name[0].toUpperCase() + name.slice(1); button.addEventListener('click', () => { Object.entries(values).forEach(([key, value]) => { state.values[key] = value; state.touched[key] = true; const control = panel.querySelector(`[data-style-control-key="${key}"]`); if (control) { control.querySelector('input[type="range"]').value = value; control.querySelector('output').textContent = `${value}px`; } }); presets.querySelectorAll('button').forEach((entry) => entry.setAttribute('aria-pressed', String(entry === button))); updatePreview(); ui.status.textContent = `${button.textContent} density applied live`; }); presets.append(button); });
    panel.insertBefore(presets, panel.querySelector('.design-review-style-control-list'));
  };

  const renderAllPanels = () => {
    Object.entries(tabConfigs).forEach(([tabName, config]) => renderStandardPanel(tabName, config));
    renderComponentsPanel();
    renderDensityPresets();
    updateScopeMarker();
  };

  document.addEventListener('pointermove', (event) => {
    const movement = resolveStyleLocationPointerMove(lastPointerPosition, event);
    lastPointerPosition = movement.position;
    pointerHighlightArmed = movement.moved;
    if (!event.target.closest?.('.design-review-style-control')) clearHoverMatches();
  }, { passive: true, capture: true });
  document.addEventListener('pointerdown', (event) => {
    lastPointerPosition = { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 };
    pointerHighlightArmed = false;
    keyboardHighlightArmed = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') keyboardHighlightArmed = true;
  });

  clearHoverMatches();
  renderAllPanels();

  annotate();
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList') mutation.addedNodes.forEach((node) => { if (node.nodeType === Node.ELEMENT_NODE && !node.closest?.('.design-review-panel')) annotate(node); });
      else if (mutation.target instanceof Element && !mutation.target.closest('.design-review-panel')) classifyElement(mutation.target);
    });
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-selected', 'aria-pressed', 'aria-current', 'disabled', 'data-bg-token', 'data-action-bg-token'] });
  renderTarget('site', { persistState: false });
  renderTarget('widget', { persistState: false });

  return {
    setSelectedRegion(region) {
      selectedRegion = region;
      clearHoverMatches();
      renderTarget('site', { persistState: false });
      updateScopeMarker();
      if (activeTarget === 'site' && state.scope === 'region') ui.status.textContent = region ? `Style preview scoped to ${labelForRegion(region)}` : 'Select a labelled region for scoped preview';
    },
    refreshPreview() {
      renderTarget('site', { persistState: false });
      renderTarget('widget', { persistState: false });
    },
    setHighlightActive() {
      highlightEnabled = false;
      clearHoverMatches();
      pointerHighlightArmed = false;
      keyboardHighlightArmed = false;
      lastPointerPosition = null;
    },
    setTarget(target) {
      activeTarget = target === 'widget' ? 'widget' : 'site';
      state = states[activeTarget];
      clearHoverMatches();
      pointerHighlightArmed = false;
      keyboardHighlightArmed = false;
      lastPointerPosition = null;
      renderAllPanels();
    }
  };
}

