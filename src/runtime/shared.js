
export const REGION_SELECTOR = '[data-design-region]';
export const ROOT_ACTIVE_CLASS = 'design-review-regions-visible';
export const SELECTED_CLASS = 'design-review-region-selected';
export const STORAGE_KEY = `devaib:design-review:${window.location.pathname}`;
export const LEGACY_STORAGE_KEY = `architect-ui:design-review:${window.location.pathname}`;
export const TYPOGRAPHY_STORAGE_KEY = `${STORAGE_KEY}:typography`;
export const COLOR_STORAGE_KEY = `${STORAGE_KEY}:color`;
export const MODIFIER_TAB_STORAGE_KEY = `${STORAGE_KEY}:modifier-tab`;
export const STYLE_STORAGE_KEY = `${STORAGE_KEY}:style-suite`;
export const WIDGET_TYPOGRAPHY_STORAGE_KEY = `${STORAGE_KEY}:widget-typography`;
export const WIDGET_COLOR_STORAGE_KEY = `${STORAGE_KEY}:widget-color`;
export const WIDGET_STYLE_STORAGE_KEY = `${STORAGE_KEY}:widget-style-suite`;
export const PROFILE_STORAGE_KEY = `${STORAGE_KEY}:profiles`;
export const WIDGET_PREVIEW_STORAGE_KEY = `${STORAGE_KEY}:widget-preview`;
export const WIDGET_COLOR_RETAINED_STORAGE_KEY = `${STORAGE_KEY}:widget-color-retained`;
export const WIDGET_COLOR_SNAPSHOT_STORAGE_KEY = `${STORAGE_KEY}:widget-color-snapshot`;
export const PANEL_REOPEN_SESSION_KEY = `${STORAGE_KEY}:reopen-panel`;
export const WIDGET_PREVIEW_ATTRIBUTE = 'data-design-review-widget-preview';
export const WIDGET_COLOR_RETAINED_ATTRIBUTE = 'data-design-review-widget-color-retained';
export const TYPOGRAPHY_SCOPE_ATTRIBUTE = 'data-design-review-typography-scope';
export const TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE = 'data-design-review-font-scope-active';
export const TYPOGRAPHY_HOVER_ATTRIBUTE = 'data-design-review-typography-hover-match';
export const COLOR_SCOPE_ATTRIBUTE = 'data-design-review-color-scope';
export const COLOR_SCOPE_ACTIVE_ATTRIBUTE = 'data-design-review-color-scope-active';
export const COLOR_HOVER_ATTRIBUTE = 'data-design-review-color-hover-match';
export const STYLE_SCOPE_ATTRIBUTE = 'data-design-review-style-scope';
export const STYLE_SCOPE_ACTIVE_ATTRIBUTE = 'data-design-review-style-scope-active';
export const STYLE_HOVER_ATTRIBUTE = 'data-design-review-style-hover-match';
export const COMMON_TEXT_SELECTOR = 'small, p, span, strong, em, label, button, input, textarea, select, option, dt, dd, code, kbd, li, th, td, h1, h2, h3, h4, [data-font-token], [data-color-token], .eyebrow, .breadcrumbs, .statusbar, .canvas-footer, [class$=\"-title\"], [class$=\"-label\"], [class$=\"-meta\"], [class$=\"-hint\"], [class$=\"-note\"]';
export const ICON_LIKE_SELECTOR = '[class*=\"icon\"], [class*=\"symbol\"], [class*=\"chevron\"], [class*=\"arrow\"], .brand-mark';
export let typographyController = null;
export let colorController = null;
export let styleController = null;
export const setTypographyController = (value) => { typographyController = value; };
export const setColorController = (value) => { colorController = value; };
export const setStyleController = (value) => { styleController = value; };

export const normalizeLabel = (value) => String(value || '').trim();
export const tagForLabel = (label) => `[${normalizeLabel(label).toUpperCase()}]`;
export const isVisible = (element) => Boolean(element && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');

export const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const safeStorageGet = () => {
  try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
};
export const safeStorageSet = (value) => {
  try { window.localStorage.setItem(STORAGE_KEY, value); } catch { /* File previews may deny storage. */ }
};
export const notifyDesignReviewStateChanged = () => document.dispatchEvent(new CustomEvent('design-review-state-changed'));
export const widgetPreviewEnabled = () => document.documentElement.getAttribute(WIDGET_PREVIEW_ATTRIBUTE) === 'true';
export const activePreviewTarget = () => widgetPreviewEnabled() ? 'widget' : 'site';

export function locationElementBelongsToTarget(target, element) {
  if (!element?.closest) return false;
  return target === 'widget'
    ? Boolean(element.closest('.design-review-panel'))
    : !element.closest('.design-review-panel, .design-review-launcher');
}


export function migrateLegacyStorage() {
  const suffixes = ['', ':typography', ':color', ':modifier-tab', ':style-suite', ':widget-typography', ':widget-color', ':widget-style-suite', ':profiles', ':widget-preview', ':widget-color-retained', ':widget-color-snapshot'];
  try {
    suffixes.forEach((suffix) => {
      const currentKey = `${STORAGE_KEY}${suffix}`;
      const legacyKey = `${LEGACY_STORAGE_KEY}${suffix}`;
      if (window.localStorage.getItem(currentKey) === null) {
        const legacyValue = window.localStorage.getItem(legacyKey);
        if (legacyValue !== null) window.localStorage.setItem(currentKey, legacyValue);
      }
    });
  } catch { /* Storage may be denied in file previews. */ }
}


export function safeTypographyStorageGet() {
  try { return JSON.parse(window.localStorage.getItem(TYPOGRAPHY_STORAGE_KEY) || 'null'); } catch { return null; }
}

export function safeTypographyStorageSet(value) {
  try { window.localStorage.setItem(TYPOGRAPHY_STORAGE_KEY, JSON.stringify(value)); } catch { /* File previews may deny storage. */ }
  notifyDesignReviewStateChanged();
}

export function safeWidgetTypographyStorageGet() {
  try { return JSON.parse(window.localStorage.getItem(WIDGET_TYPOGRAPHY_STORAGE_KEY) || 'null'); } catch { return null; }
}

export function safeWidgetTypographyStorageSet(value) {
  try { window.localStorage.setItem(WIDGET_TYPOGRAPHY_STORAGE_KEY, JSON.stringify(value)); } catch { /* File previews may deny storage. */ }
  notifyDesignReviewStateChanged();
}

export function safeColorStorageGet() {
  try { return JSON.parse(window.localStorage.getItem(COLOR_STORAGE_KEY) || 'null'); } catch { return null; }
}

export function safeColorStorageSet(value) {
  try { window.localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(value)); } catch { /* File previews may deny storage. */ }
  notifyDesignReviewStateChanged();
}

export function safeWidgetColorStorageGet() {
  try { return JSON.parse(window.localStorage.getItem(WIDGET_COLOR_STORAGE_KEY) || 'null'); } catch { return null; }
}

export function safeWidgetColorStorageSet(value) {
  try { window.localStorage.setItem(WIDGET_COLOR_STORAGE_KEY, JSON.stringify(value)); } catch { /* File previews may deny storage. */ }
  notifyDesignReviewStateChanged();
}

export function rgbToHex(value) {
  const [r, g, b] = parseRgb(normalizeCssColor(value));
  return `#${[r, g, b].map((channel) => Math.max(0, Math.min(255, channel)).toString(16).padStart(2, '0')).join('')}`;
}

export function mixHex(from, to, amount = 0.5) {
  const fromRgb = parseRgb(normalizeCssColor(from));
  const toRgb = parseRgb(normalizeCssColor(to));
  const ratio = Math.max(0, Math.min(1, amount));
  const mixed = fromRgb.map((channel, index) => Math.round(channel + ((toRgb[index] - channel) * ratio)));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

export function normalizeCssColor(value) {
  if (!value) return '';
  const probe = document.createElement('span');
  probe.style.color = value;
  probe.style.position = 'fixed';
  probe.style.visibility = 'hidden';
  document.body.append(probe);
  const normalized = getComputedStyle(probe).color;
  probe.remove();
  return normalized;
}

export function parseRgb(value) {
  const match = String(value || '').match(/rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)/i);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [255, 255, 255];
}

export function mixTowardWhite(value, percent) {
  const [r, g, b] = parseRgb(normalizeCssColor(value));
  const ratio = Math.max(0, Math.min(100, percent)) / 100;
  const channel = (component) => Math.round(component + ((255 - component) * ratio));
  return `rgb(${channel(r)}, ${channel(g)}, ${channel(b)})`;
}

export function ownTextContent(element) {
  if (element.matches('input, textarea, select, option')) return true;
  return [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
}

export function near(value, target) {
  return Number.isFinite(value) && Math.abs(value - target) <= 0.2;
}

export function scopedSelectors(prefix, selectors) {
  return selectors.split(',').map((selector) => selector.trim()).filter(Boolean).flatMap((selector) => {
    if (prefix.includes(`[${TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE}]`) || prefix.includes(`[${COLOR_SCOPE_ACTIVE_ATTRIBUTE}]`)) {
      return [`${prefix}${selector}`, `${prefix} ${selector}`];
    }
    return [`${prefix} ${selector}`];
  }).join(',\n');
}


export function siteScopedSelectors(prefix, selectors) {
  const excludeWidget = ':not(.design-review-panel):not(.design-review-panel *)';
  return selectors.split(',').map((selector) => selector.trim()).filter(Boolean).flatMap((selector) => {
    const target = `${selector}${excludeWidget}`;
    if (prefix.includes(`[${TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE}]`) || prefix.includes(`[${COLOR_SCOPE_ACTIVE_ATTRIBUTE}]`) || prefix.includes(`[${STYLE_SCOPE_ACTIVE_ATTRIBUTE}]`)) {
      return [`${prefix}${target}`, `${prefix} ${target}`];
    }
    return [`${prefix} ${target}`];
  }).join(',\n');
}

export function widgetPanelSelectors(selectors) {
  const widgetPrefix = '.design-review-panel';
  return selectors.split(',').map((selector) => selector.trim()).filter(Boolean).flatMap((selector) => [
    `${widgetPrefix}${selector}`,
    `${widgetPrefix} ${selector}`
  ]).join(',\n');
}

export function targetPreviewSelectors(target, prefix, selectors) {
  return target === 'widget'
    ? widgetPanelSelectors(selectors)
    : siteScopedSelectors(prefix, selectors);
}
