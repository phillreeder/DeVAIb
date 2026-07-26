import { themes, sites } from '../generated/config-bundle.js';

let runtimeSiteId = null;

const categoryMetadata = {
  balanced: { label: 'Balanced', hint: 'tonal' },
  pastel: { label: 'Pastel', hint: 'soft' },
  hard: { label: 'Hard Colour', hint: 'semantic' },
  stark: { label: 'Stark Accent', hint: 'high contrast' }
};
const meaningMetadata = {
  text: { label: 'Text' },
  backgrounds: { label: 'Backgrounds' },
  'action-surfaces': { label: 'Action surfaces' },
  'action-text': { label: 'Action text' }
};

const titleCase = (value) => String(value || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
const scriptSiteId = () => {
  const script = document.currentScript || [...document.scripts].reverse().find((entry) => /devaib(?:\.min)?\.js(?:\?|$)/.test(entry.src));
  return script?.dataset.devaibSite || null;
};
const matches = (site) => {
  const match = site.match || {};
  if (match.fallback) return false;
  if (match.hostname && !location.hostname.includes(match.hostname)) return false;
  if (match.pathIncludes && !location.pathname.includes(match.pathIncludes)) return false;
  if (match.pathPrefix && !location.pathname.startsWith(match.pathPrefix)) return false;
  if (match.bodyClass && !document.body?.classList.contains(match.bodyClass)) return false;
  return Boolean(match.hostname || match.pathIncludes || match.pathPrefix || match.bodyClass);
};
const byId = new Map(sites.map((site) => [site.id, site]));
const resolveChain = (site) => site?.extends ? [...resolveChain(byId.get(site.extends)), site] : site ? [site] : [];
const activeSite = () => {
  const explicit = runtimeSiteId || document.documentElement.dataset.devaibSite || document.body?.dataset.devaibSite || scriptSiteId();
  if (explicit && byId.has(explicit)) return byId.get(explicit);
  return sites.find(matches) || byId.get('default') || sites[0];
};

export function configureDevAIb(options = {}) {
  if (options.siteId) runtimeSiteId = options.siteId;
}

export function getConfiguredThemes() {
  return themes.map((theme) => ({ ...theme, values: { ...theme.values }, actions: { ...(theme.actions || {}) } }));
}

export function resolveActiveSiteConfig({ rootColor }) {
  const chain = resolveChain(activeSite());
  const rawValues = Object.assign({}, ...chain.map((site) => site.values || {}));
  const swatchMap = new Map();
  chain.forEach((site) => (site.swatches || []).forEach((swatch) => swatchMap.set(swatch.key, swatch)));
  const values = {};
  Object.entries(rawValues).forEach(([key, definition]) => {
    values[key] = typeof definition === 'string' ? definition : rootColor(definition.cssVariable, definition.fallback);
  });
  const swatches = [...swatchMap.values()].map((swatch) => ({
    group: swatch.group,
    meaning: swatch.meaning,
    key: swatch.key,
    label: swatch.name,
    detail: swatch.detail || '',
    original: values[swatch.key],
    property: swatch.property,
    selectors: swatch.selector,
    background: swatch.property === 'background'
  }));
  return { id: activeSite()?.id || 'default', values, swatches };
}

export function buildMeaningOptions(definitions) {
  const order = ['text', 'backgrounds', 'action-surfaces', 'action-text'];
  const counts = new Map();
  definitions.forEach((definition) => counts.set(definition.meaning, (counts.get(definition.meaning) || 0) + 1));
  const options = [{ value: 'all', label: 'All meanings', hint: `${definitions.length} controls` }];
  [...order, ...[...counts.keys()].filter((key) => !order.includes(key))].forEach((value) => {
    const count = counts.get(value) || 0;
    if (count) options.push({ value, label: meaningMetadata[value]?.label || titleCase(value), hint: `${count} controls` });
  });
  return options;
}

export function getThemeCatalogueMetadata(palettes) {
  const modeLabels = { dark: 'Dark Mode', light: 'Light Mode' };
  const categoryOrder = [];
  palettes.forEach((palette) => { if (!categoryOrder.includes(palette.category)) categoryOrder.push(palette.category); });
  const categoryLabels = Object.fromEntries(categoryOrder.map((category) => [category, categoryMetadata[category]?.label || titleCase(category)]));
  const options = [{ value: 'all', label: 'All palettes', hint: `${palettes.length} themes` }];
  ['dark', 'light'].forEach((mode) => {
    const modeCount = palettes.filter((palette) => palette.mode === mode).length;
    if (!modeCount) return;
    options.push({ value: `${mode}:all`, label: `All ${modeLabels[mode]}`, hint: `${modeCount} themes` });
    categoryOrder.forEach((category) => {
      const count = palettes.filter((palette) => palette.mode === mode && palette.category === category).length;
      if (count) options.push({ value: `${mode}:${category}`, label: `${modeLabels[mode]} - ${categoryLabels[category]}`, hint: categoryMetadata[category]?.hint || `${count} themes` });
    });
  });
  return { modeLabels, categoryLabels, categoryOrder, catalogueOptions: options };
}

export function inspectDevAIbConfiguration() {
  return { siteId: activeSite()?.id || 'default', themes: themes.length, sites: sites.map((site) => site.id) };
}
