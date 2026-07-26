import {
  COLOR_STORAGE_KEY, MODIFIER_TAB_STORAGE_KEY, PANEL_REOPEN_SESSION_KEY, PROFILE_STORAGE_KEY,
  STYLE_STORAGE_KEY, TYPOGRAPHY_STORAGE_KEY, WIDGET_COLOR_RETAINED_ATTRIBUTE,
  WIDGET_COLOR_RETAINED_STORAGE_KEY, WIDGET_COLOR_SNAPSHOT_STORAGE_KEY, WIDGET_COLOR_STORAGE_KEY,
  WIDGET_PREVIEW_ATTRIBUTE, WIDGET_PREVIEW_STORAGE_KEY, WIDGET_STYLE_STORAGE_KEY,
  WIDGET_TYPOGRAPHY_STORAGE_KEY, colorController, notifyDesignReviewStateChanged, styleController,
  typographyController, widgetPreviewEnabled
} from '../runtime/shared.js';

export function tokenizeWidget(ui) {
  const mark = (element, attributes = {}) => {
    if (!element) return;
    element.setAttribute('data-design-review-widget-tokenized', 'true');
    Object.entries(attributes).forEach(([name, value]) => {
      if (value !== null && value !== undefined) element.setAttribute(name, String(value));
    });
  };

  mark(ui.panel, { 'data-bg-token': 'panel', 'data-review-component-token': 'panels' });
  mark(ui.header, { 'data-bg-token': 'elevated', 'data-review-component-token': 'panels' });
  mark(ui.panel.querySelector('.design-review-toolbar'), { 'data-bg-token': 'surface', 'data-review-component-token': 'navigation' });
  mark(ui.modifiers, { 'data-bg-token': 'panel', 'data-review-component-token': 'panels' });
  mark(ui.panel.querySelector('.design-review-modifier-tabs'), { 'data-bg-token': 'elevated', 'data-review-component-token': 'navigation' });
  mark(ui.panel.querySelector('.design-review-help'), { 'data-bg-token': 'surface', 'data-review-component-token': 'cards', 'data-color-token': 'secondary', 'data-font-token': 'small', 'data-review-line-height-token': 'body' });
  mark(ui.editor, { 'data-bg-token': 'input', 'data-review-component-token': 'inputs', 'data-color-token': 'primary', 'data-font-token': 'base', 'data-review-line-height-token': 'body' });
  mark(ui.panel.querySelector('.design-review-status'), { 'data-bg-token': 'surface', 'data-review-component-token': 'navigation', 'data-color-token': 'secondary', 'data-font-token': 'small' });

  ui.modifierPanels.forEach((element) => mark(element, { 'data-bg-token': 'surface', 'data-review-component-token': 'cards' }));
  ui.panel.querySelectorAll('.design-review-palette-browser, .design-review-color-editor-browser, .design-review-profile-menu').forEach((element) => mark(element, { 'data-bg-token': 'elevated', 'data-review-component-token': 'cards' }));
  ui.panel.querySelectorAll('.design-review-style-control, .design-review-slider-row, .design-review-color-row').forEach((element) => mark(element, { 'data-bg-token': 'surface', 'data-review-component-token': 'cards' }));

  ui.panel.querySelectorAll('button').forEach((element) => {
    const selected = element.getAttribute('aria-selected') === 'true' || element.getAttribute('aria-pressed') === 'true' || element.getAttribute('aria-expanded') === 'true';
    element.removeAttribute('data-review-state-selected');
    mark(element, {
      'data-bg-token': selected ? 'active' : 'control',
      'data-action-bg-token': selected ? 'primary' : 'secondary',
      'data-action-text-token': 'light',
      'data-review-component-token': element.getAttribute('role') === 'tab' ? 'buttons tabs' : 'buttons',
      ...(selected ? { 'data-review-state-selected': 'true' } : {})
    });
  });

  ui.panel.querySelectorAll('input, select, textarea').forEach((element) => mark(element, {
    'data-bg-token': 'input',
    'data-review-component-token': 'inputs',
    'data-color-token': 'primary',
    'data-font-token': element === ui.editor ? 'base' : 'small'
  }));

  ui.panel.querySelectorAll('strong, output').forEach((element) => mark(element, { 'data-color-token': 'primary', 'data-font-token': 'small' }));
  ui.panel.querySelectorAll('small, em, .design-review-style-actions-copy, .design-review-selected-scope').forEach((element) => mark(element, { 'data-color-token': 'muted', 'data-font-token': 'small', 'data-review-line-height-token': 'body' }));
  ui.panel.querySelectorAll('label, span').forEach((element) => {
    if (!element.hasAttribute('data-color-token')) mark(element, { 'data-color-token': 'secondary', 'data-font-token': 'small' });
  });
}

export function setWidgetPreviewEnabled(ui, enabled) {
  const active = Boolean(enabled);
  document.documentElement.setAttribute(WIDGET_PREVIEW_ATTRIBUTE, String(active));
  ui.widgetPreview.checked = active;
  const target = active ? 'widget' : 'site';
  typographyController?.setTarget?.(target);
  colorController?.setTarget?.(target);
  styleController?.setTarget?.(target);
}

export function setupProfiles(ui) {
  const readJson = (key) => {
    try { return JSON.parse(window.localStorage.getItem(key) || 'null'); } catch { return null; }
  };
  const writeJson = (key, value) => {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch { /* File previews may deny storage. */ }
  };
  const readRegistry = () => {
    const value = readJson(PROFILE_STORAGE_KEY);
    return {
      version: 1,
      activeProfileId: typeof value?.activeProfileId === 'string' ? value.activeProfileId : null,
      profiles: Array.isArray(value?.profiles) ? value.profiles.filter((profile) => profile && typeof profile.id === 'string' && typeof profile.name === 'string') : []
    };
  };
  let registry = readRegistry();

  const captureSnapshot = () => ({
    version: 1,
    typography: readJson(TYPOGRAPHY_STORAGE_KEY),
    color: readJson(COLOR_STORAGE_KEY),
    style: readJson(STYLE_STORAGE_KEY),
    widgetTypography: readJson(WIDGET_TYPOGRAPHY_STORAGE_KEY),
    widgetColor: readJson(WIDGET_COLOR_STORAGE_KEY),
    widgetStyle: readJson(WIDGET_STYLE_STORAGE_KEY),
    modifierTab: (() => { try { return window.localStorage.getItem(MODIFIER_TAB_STORAGE_KEY) || 'typography'; } catch { return 'typography'; } })(),
    widgetPreview: widgetPreviewEnabled()
  });

  const normalize = (value) => {
    if (Array.isArray(value)) return value.map(normalize);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, normalize(value[key])]));
  };
  const fingerprint = (value) => JSON.stringify(normalize(value));
  const activeProfile = () => registry.profiles.find((profile) => profile.id === registry.activeProfileId) || null;
  const makeId = () => `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const cleanName = (value) => String(value || '').trim().replace(/\s+/g, ' ').slice(0, 54);
  const persistRegistry = () => writeJson(PROFILE_STORAGE_KEY, registry);

  const writeSnapshot = (snapshot) => {
    [
      [TYPOGRAPHY_STORAGE_KEY, snapshot?.typography],
      [COLOR_STORAGE_KEY, snapshot?.color],
      [STYLE_STORAGE_KEY, snapshot?.style],
      [WIDGET_TYPOGRAPHY_STORAGE_KEY, snapshot?.widgetTypography],
      [WIDGET_COLOR_STORAGE_KEY, snapshot?.widgetColor],
      [WIDGET_STYLE_STORAGE_KEY, snapshot?.widgetStyle]
    ].forEach(([key, value]) => {
      try {
        if (value === null || value === undefined) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, JSON.stringify(value));
      } catch { /* File previews may deny storage. */ }
    });
    try {
      window.localStorage.setItem(MODIFIER_TAB_STORAGE_KEY, snapshot?.modifierTab || 'typography');
      window.localStorage.setItem(WIDGET_PREVIEW_STORAGE_KEY, snapshot?.widgetPreview ? 'true' : 'false');
      window.localStorage.removeItem(WIDGET_COLOR_RETAINED_STORAGE_KEY);
      window.localStorage.removeItem(WIDGET_COLOR_SNAPSHOT_STORAGE_KEY);
      window.sessionStorage.setItem(PANEL_REOPEN_SESSION_KEY, 'true');
    } catch { /* File previews may deny storage. */ }
  };

  const applyAndReload = (snapshot, profileId, status) => {
    registry.activeProfileId = profileId;
    persistRegistry();
    writeSnapshot(snapshot);
    ui.status.textContent = status;
    window.location.reload();
  };

  const refreshOptions = () => {
    const previous = registry.activeProfileId;
    ui.profileSelect.innerHTML = '';
    ui.profileSelect.add(new Option('Current workspace', '__workspace__'));
    ui.profileSelect.add(new Option('Built-in - Original', '__original__'));
    registry.profiles
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((profile) => ui.profileSelect.add(new Option(profile.name, profile.id)));
    ui.profileSelect.value = previous && registry.profiles.some((profile) => profile.id === previous) ? previous : '__workspace__';
    const managed = Boolean(activeProfile());
    ui.profileRename.disabled = !managed;
    ui.profileDuplicate.disabled = !managed;
    ui.profileDelete.disabled = !managed;
    ui.profileSave.textContent = managed ? 'Update' : 'Save';
  };

  const refreshDirty = () => {
    const profile = activeProfile();
    const dirty = Boolean(profile && fingerprint(profile.snapshot) !== fingerprint(captureSnapshot()));
    ui.profileDirty.classList.toggle('is-dirty', dirty);
    ui.profileDirty.title = dirty ? 'Unsaved changes from the selected profile' : (profile ? 'Profile matches saved state' : 'Workspace is not linked to a saved profile');
    ui.profileDirty.setAttribute('aria-label', ui.profileDirty.title);
  };

  const closeMenu = () => {
    ui.profileMenu.hidden = true;
    ui.profileMore.setAttribute('aria-expanded', 'false');
  };
  const openMenu = () => {
    ui.profileMenu.hidden = false;
    ui.profileMore.setAttribute('aria-expanded', 'true');
    ui.profileMenu.querySelector('button:not(:disabled)')?.focus();
  };

  const createProfile = (requestedName, snapshot = captureSnapshot(), activate = true) => {
    const name = cleanName(requestedName);
    if (!name) return null;
    if (registry.profiles.some((profile) => profile.name.toLowerCase() === name.toLowerCase())) {
      ui.status.textContent = `A profile named ${name} already exists`;
      return null;
    }
    const now = new Date().toISOString();
    const profile = { id: makeId(), name, createdAt: now, updatedAt: now, snapshot };
    registry.profiles.push(profile);
    if (activate) registry.activeProfileId = profile.id;
    persistRegistry();
    refreshOptions();
    refreshDirty();
    ui.status.textContent = `Profile saved: ${name}`;
    return profile;
  };

  ui.profileSelect.addEventListener('change', () => {
    const value = ui.profileSelect.value;
    if (value === '__workspace__') {
      registry.activeProfileId = null;
      persistRegistry();
      refreshOptions();
      refreshDirty();
      ui.status.textContent = 'Using the current unsaved workspace';
      return;
    }
    if (value === '__original__') {
      if (!window.confirm('Reset all design preview controls to their original values?')) {
        refreshOptions();
        return;
      }
      applyAndReload({ version: 2, typography: null, color: null, style: null, widgetTypography: null, widgetColor: null, widgetStyle: null, modifierTab: 'typography', widgetPreview: false }, null, 'Resetting to original preview values');
      return;
    }
    const profile = registry.profiles.find((entry) => entry.id === value);
    if (profile) applyAndReload(profile.snapshot, profile.id, `Applying profile: ${profile.name}`);
  });

  ui.profileSave.addEventListener('click', () => {
    const profile = activeProfile();
    if (!profile) {
      const name = window.prompt('Profile name', 'New design profile');
      if (name !== null) createProfile(name);
      return;
    }
    profile.snapshot = captureSnapshot();
    profile.updatedAt = new Date().toISOString();
    persistRegistry();
    refreshDirty();
    ui.status.textContent = `Profile updated: ${profile.name}`;
  });

  ui.profileSaveAs.addEventListener('click', () => {
    closeMenu();
    const name = window.prompt('Save profile as', activeProfile() ? `${activeProfile().name} copy` : 'New design profile');
    if (name !== null) createProfile(name);
  });
  ui.profileRename.addEventListener('click', () => {
    const profile = activeProfile();
    closeMenu();
    if (!profile) return;
    const name = cleanName(window.prompt('Rename profile', profile.name));
    if (!name || name === profile.name) return;
    if (registry.profiles.some((entry) => entry.id !== profile.id && entry.name.toLowerCase() === name.toLowerCase())) {
      ui.status.textContent = `A profile named ${name} already exists`;
      return;
    }
    profile.name = name;
    profile.updatedAt = new Date().toISOString();
    persistRegistry();
    refreshOptions();
    refreshDirty();
    ui.status.textContent = `Profile renamed: ${name}`;
  });
  ui.profileDuplicate.addEventListener('click', () => {
    const profile = activeProfile();
    closeMenu();
    if (!profile) return;
    const name = window.prompt('Duplicate profile as', `${profile.name} copy`);
    if (name !== null) createProfile(name, structuredClone(profile.snapshot));
  });
  ui.profileDelete.addEventListener('click', () => {
    const profile = activeProfile();
    closeMenu();
    if (!profile || !window.confirm(`Delete profile "${profile.name}"?`)) return;
    registry.profiles = registry.profiles.filter((entry) => entry.id !== profile.id);
    registry.activeProfileId = null;
    persistRegistry();
    refreshOptions();
    refreshDirty();
    ui.status.textContent = `Profile deleted: ${profile.name}`;
  });
  ui.profileReset.addEventListener('click', () => {
    closeMenu();
    if (!window.confirm('Reset all design preview controls to their original values?')) return;
    applyAndReload({ version: 2, typography: null, color: null, style: null, widgetTypography: null, widgetColor: null, widgetStyle: null, modifierTab: 'typography', widgetPreview: false }, null, 'Resetting to original preview values');
  });

  ui.profileMore.addEventListener('click', () => ui.profileMenu.hidden ? openMenu() : closeMenu());
  document.addEventListener('pointerdown', (event) => { if (!ui.profileBar.contains(event.target)) closeMenu(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !ui.profileMenu.hidden) closeMenu(); });
  document.addEventListener('design-review-state-changed', refreshDirty);

  ui.widgetPreview.checked = (() => { try { return window.localStorage.getItem(WIDGET_PREVIEW_STORAGE_KEY) === 'true'; } catch { return false; } })();
  document.documentElement.removeAttribute(WIDGET_COLOR_RETAINED_ATTRIBUTE);
  try {
    window.localStorage.removeItem(WIDGET_COLOR_RETAINED_STORAGE_KEY);
    window.localStorage.removeItem(WIDGET_COLOR_SNAPSHOT_STORAGE_KEY);
  } catch { /* File previews may deny storage. */ }
  setWidgetPreviewEnabled(ui, ui.widgetPreview.checked);
  ui.widgetPreview.addEventListener('change', () => {
    try { window.localStorage.setItem(WIDGET_PREVIEW_STORAGE_KEY, String(ui.widgetPreview.checked)); } catch { /* File previews may deny storage. */ }
    setWidgetPreviewEnabled(ui, ui.widgetPreview.checked);
    notifyDesignReviewStateChanged();
    ui.status.textContent = ui.widgetPreview.checked
      ? 'Editing review widget styles; site preview unchanged'
      : 'Editing site styles; review widget preview unchanged';
  });


  refreshOptions();
  refreshDirty();
}

