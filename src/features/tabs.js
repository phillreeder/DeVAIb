import {
  MODIFIER_TAB_STORAGE_KEY, colorController, notifyDesignReviewStateChanged, styleController, typographyController
} from '../runtime/shared.js';
import { tokenizeWidget } from './profiles.js';

export function setupModifierTabs(ui) {
  if (!ui.modifiers) return { activate() {}, getActive: () => 'typography' };
  const storedTab = (() => {
    try { return window.localStorage.getItem(MODIFIER_TAB_STORAGE_KEY); } catch { return null; }
  })();

  const availableTabs = ui.modifierTabs.filter((tab) => getComputedStyle(tab).display !== 'none');
  const validNames = new Set(availableTabs.map((tab) => tab.dataset.designReviewModifierTab));
  const activate = (name, { focus = false } = {}) => {
    const next = validNames.has(name) ? name : 'typography';
    ui.modifierTabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.designReviewModifierTab === next)));
    ui.modifierPanels.forEach((panel) => { panel.hidden = panel.dataset.designReviewModifierPanel !== next; });
    typographyController?.setHighlightActive?.(next === 'typography');
    colorController?.setHighlightActive?.(next === 'color');
    styleController?.setHighlightActive?.(false);
    try { window.localStorage.setItem(MODIFIER_TAB_STORAGE_KEY, next); } catch { /* File previews may deny storage. */ }
    tokenizeWidget(ui);
    notifyDesignReviewStateChanged();
    if (focus) availableTabs.find((tab) => tab.dataset.designReviewModifierTab === next)?.focus();
  };

  availableTabs.forEach((tab) => tab.addEventListener('click', () => activate(tab.dataset.designReviewModifierTab)));
  ui.modifiers.querySelector('.design-review-modifier-tabs')?.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    const current = Math.max(0, availableTabs.indexOf(document.activeElement));
    const columns = 3;
    let next = current;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = availableTabs.length - 1;
    else if (event.key === 'ArrowLeft') next = Math.max(0, current - 1);
    else if (event.key === 'ArrowRight') next = Math.min(availableTabs.length - 1, current + 1);
    else if (event.key === 'ArrowUp') next = Math.max(0, current - columns);
    else if (event.key === 'ArrowDown') next = Math.min(availableTabs.length - 1, current + columns);
    event.preventDefault();
    activate(availableTabs[next].dataset.designReviewModifierTab, { focus: true });
  });
  activate(storedTab);
  return {
    activate,
    getActive: () => availableTabs.find((tab) => tab.getAttribute('aria-selected') === 'true')?.dataset.designReviewModifierTab || 'typography'
  };
}
