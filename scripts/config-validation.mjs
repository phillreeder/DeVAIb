const HEX_COLOUR = /^#[0-9a-f]{6}$/i;
const SUPPORTED_SWATCH_PROPERTIES = new Set([
  'color',
  'background',
  'background-color',
  'border-color',
  'outline-color',
  'fill',
  'stroke'
]);

const fail = (message) => {
  throw new Error(`DevAIb configuration error: ${message}`);
};

const requireObject = (value, label) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${label} must be an object`);
};

const requireString = (value, label) => {
  if (typeof value !== 'string' || !value.trim()) fail(`${label} must be a non-empty string`);
};

const requireHexColour = (value, label) => {
  requireString(value, label);
  if (!HEX_COLOUR.test(value)) fail(`${label} must be a six-digit hexadecimal colour`);
};

const validateThemeValueSet = (file, values) => {
  requireObject(values, `${file} values`);
  for (const key of [
    'primary', 'secondary', 'muted', 'accent', 'questionHeader',
    'pageBackground', 'panelBackground', 'surfaceBackground', 'elevatedBackground',
    'controlBackground', 'inputBackground', 'activeBackground', 'canvasBackground'
  ]) {
    requireHexColour(values[key], `${file} values.${key}`);
  }
  for (const [key, value] of Object.entries(values)) requireHexColour(value, `${file} values.${key}`);
};

export function validateThemeFiles(themeFiles) {
  const ids = new Set();
  for (const { file, value } of themeFiles) {
    requireObject(value, file);
    requireString(value.id, `${file} id`);
    requireString(value.name, `${file} name`);
    requireString(value.category, `${file} category`);
    if (!['dark', 'light'].includes(value.mode)) fail(`${file} mode must be dark or light`);
    if (ids.has(value.id)) fail(`duplicate theme id ${value.id}`);
    ids.add(value.id);
    if (value.order !== undefined && (!Number.isInteger(value.order) || value.order < 0)) fail(`${file} order must be a non-negative integer`);
    validateThemeValueSet(file, value.values);
    if (value.actions !== undefined) {
      requireObject(value.actions, `${file} actions`);
      for (const [key, colour] of Object.entries(value.actions)) requireHexColour(colour, `${file} actions.${key}`);
    }
  }
}

const validateSiteValue = (value, label) => {
  if (typeof value === 'string') {
    requireHexColour(value, label);
    return;
  }
  requireObject(value, label);
  requireString(value.cssVariable, `${label}.cssVariable`);
  if (!value.cssVariable.startsWith('--')) fail(`${label}.cssVariable must start with --`);
  requireHexColour(value.fallback, `${label}.fallback`);
};

const validateMatch = (match, file) => {
  if (match === undefined) return;
  requireObject(match, `${file} match`);
  const allowed = new Set(['fallback', 'hostname', 'pathIncludes', 'pathPrefix', 'bodyClass']);
  for (const key of Object.keys(match)) if (!allowed.has(key)) fail(`${file} match.${key} is unsupported`);
  if (match.fallback !== undefined && typeof match.fallback !== 'boolean') fail(`${file} match.fallback must be boolean`);
  for (const key of ['hostname', 'pathIncludes', 'pathPrefix', 'bodyClass']) {
    if (match[key] !== undefined) requireString(match[key], `${file} match.${key}`);
  }
};

export function validateSiteFiles(siteFiles) {
  const byId = new Map();
  for (const { file, value } of siteFiles) {
    requireObject(value, file);
    requireString(value.id, `${file} id`);
    requireString(value.name, `${file} name`);
    if (byId.has(value.id)) fail(`duplicate site id ${value.id}`);
    byId.set(value.id, { file, value });
    validateMatch(value.match, file);
    requireObject(value.values, `${file} values`);
    for (const [key, definition] of Object.entries(value.values)) validateSiteValue(definition, `${file} values.${key}`);
    if (!Array.isArray(value.swatches)) fail(`${file} swatches must be an array`);

    const localKeys = new Set();
    for (const swatch of value.swatches) {
      requireObject(swatch, `${file} swatch`);
      for (const key of ['group', 'meaning', 'key', 'name', 'property', 'selector']) requireString(swatch[key], `${file} swatch.${key}`);
      if (!SUPPORTED_SWATCH_PROPERTIES.has(swatch.property)) fail(`${file} swatch ${swatch.key} uses unsupported property ${swatch.property}`);
      if (localKeys.has(swatch.key)) fail(`${file} contains duplicate swatch key ${swatch.key}`);
      localKeys.add(swatch.key);
    }
  }

  const fallbackSites = [...byId.values()].filter(({ value }) => value.match?.fallback === true);
  if (fallbackSites.length !== 1) fail(`exactly one fallback site is required; found ${fallbackSites.length}`);
  if (!byId.has('default')) fail('a default site configuration is required');

  const resolved = new Map();
  const resolve = (id, chain = []) => {
    if (resolved.has(id)) return resolved.get(id);
    const entry = byId.get(id);
    if (!entry) fail(`unknown site ${id}`);
    if (chain.includes(id)) fail(`site inheritance cycle: ${[...chain, id].join(' -> ')}`);
    const parent = entry.value.extends ? resolve(entry.value.extends, [...chain, id]) : { values: {}, swatches: new Map() };
    const values = { ...parent.values, ...entry.value.values };
    const swatches = new Map(parent.swatches);
    for (const swatch of entry.value.swatches) swatches.set(swatch.key, swatch);
    for (const [key] of swatches) if (!(key in values)) fail(`${entry.file} resolves swatch ${key} without a configured value`);
    const result = { values, swatches };
    resolved.set(id, result);
    return result;
  };

  for (const id of byId.keys()) resolve(id);
}

export function validateConfiguration(themeFiles, siteFiles) {
  validateThemeFiles(themeFiles);
  validateSiteFiles(siteFiles);
}
