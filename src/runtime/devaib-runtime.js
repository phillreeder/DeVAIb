import { injectStyles } from '../ui/styles.js';
import { createUi } from '../ui/template.js';
import { setupProfiles } from '../features/profiles.js';
import { clearRegionSelection, copyText, findRegionByTag, insertRegionTag, labelForRegion, selectRegion, selectedTag } from '../features/regions.js';
import { setupTypography } from '../features/typography.js';
import { setupModifierTabs } from '../features/tabs.js';
import { setupColor } from '../features/color.js';
import { setupStyleSuite } from '../features/style-suite.js';
import {
  PANEL_REOPEN_SESSION_KEY, REGION_SELECTOR, ROOT_ACTIVE_CLASS, isVisible, migrateLegacyStorage,
  safeStorageGet, safeStorageSet, setColorController, setStyleController, setTypographyController
} from './shared.js';

function enableDragging(ui) {
  let drag = null;

  ui.header.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button, input, textarea')) return;
    const rect = ui.panel.getBoundingClientRect();
    drag = { pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    ui.header.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  ui.header.addEventListener('pointermove', (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const width = ui.panel.offsetWidth;
    const height = ui.panel.offsetHeight;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, event.clientX - drag.offsetX));
    const top = Math.max(8, Math.min(window.innerHeight - height - 8, event.clientY - drag.offsetY));
    Object.assign(ui.panel.style, { left: `${left}px`, top: `${top}px`, right: 'auto', bottom: 'auto' });
  });

  ui.header.addEventListener('pointerup', (event) => {
    if (drag?.pointerId === event.pointerId) ui.header.releasePointerCapture(event.pointerId);
    drag = null;
  });
}

function init() {
  if (document.querySelector('[data-design-review-mounted]')) return;
  document.documentElement.dataset.designReviewMounted = 'true';
  injectStyles();
  const ui = createUi();
  setTypographyController(setupTypography(ui));
  setColorController(setupColor(ui));
  setStyleController(setupStyleSuite(ui));
  setupModifierTabs(ui);
  setupProfiles(ui);

  const savedText = safeStorageGet();
  if (savedText) ui.editor.value = savedText;

  const updateCount = () => {
    ui.count.textContent = String(ui.editor.value.length);
    safeStorageSet(ui.editor.value);
  };
  updateCount();

  const setOpen = (open) => {
    ui.panel.classList.toggle('is-open', open);
    ui.launcher.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => ui.editor.focus(), 0);
  };

  ui.launcher.addEventListener('click', () => setOpen(!ui.panel.classList.contains('is-open')));
  ui.close.addEventListener('click', () => setOpen(false));
  try {
    if (window.sessionStorage.getItem(PANEL_REOPEN_SESSION_KEY) === 'true') {
      window.sessionStorage.removeItem(PANEL_REOPEN_SESSION_KEY);
      setOpen(true);
    }
  } catch { /* File previews may deny session storage. */ }

  ui.toggle.addEventListener('change', () => {
    document.documentElement.classList.toggle(ROOT_ACTIVE_CLASS, ui.toggle.checked);
    ui.status.textContent = ui.toggle.checked ? 'Click a labelled region to add its tag' : 'Section delimiters hidden';
  });

  document.addEventListener('click', (event) => {
    if (!ui.toggle.checked || ui.panel.contains(event.target) || ui.launcher.contains(event.target)) return;
    const region = event.target.closest(REGION_SELECTOR);
    if (!region || !isVisible(region)) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const label = labelForRegion(region);
    const tag = insertRegionTag(ui.editor, label);
    selectRegion(region);
    ui.status.textContent = `${tag} added`;
  }, true);

  const syncSelectionToRegion = () => {
    const tag = selectedTag(ui.editor);
    if (!tag) return;
    const region = findRegionByTag(tag);
    if (!region) {
      ui.status.textContent = `${tag} has no visible matching region`;
      return;
    }
    selectRegion(region, true);
    ui.status.textContent = `${tag} highlighted`;
  };

  ['select', 'mouseup', 'keyup', 'click'].forEach((eventName) => ui.editor.addEventListener(eventName, syncSelectionToRegion));
  ui.editor.addEventListener('input', updateCount);

  ui.copy.addEventListener('click', () => copyText(ui.editor, ui.status));
  ui.clear.addEventListener('click', () => {
    ui.editor.value = '';
    updateCount();
    clearRegionSelection();
    ui.status.textContent = 'Design feedback cleared';
    ui.editor.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && ui.panel.classList.contains('is-open')) setOpen(false);
  });

  enableDragging(ui);
}

export function mountDevAIb() {
  migrateLegacyStorage();
  init();
  return document.querySelector('.design-review-panel');
}

export function isDevAIbMounted() {
  return document.documentElement.dataset.designReviewMounted === 'true';
}
