import { version } from '../version.js';

export function createUi() {
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'design-review-launcher';
  launcher.setAttribute('aria-label', 'Open design review tool');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.title = 'Open design review tool';
  launcher.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 17.4V20h2.6L17.8 8.8l-2.6-2.6L4 17.4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="m13.9 7.5 2.6 2.6M14.8 3.8l1.4-1.4 5.4 5.4-1.4 1.4M3 4h7M3 8h5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`;

  const panel = document.createElement('section');
  panel.className = 'design-review-panel';
  panel.setAttribute('aria-label', 'Design review tool');
  panel.innerHTML = `
    <header class="design-review-header">
      <div class="design-review-heading"><strong class="design-review-product-title">DevAIb <span>v${version}</span></strong><small>Prototype overlay - not product UI</small></div>
      <button class="design-review-close" type="button" aria-label="Close design review tool">×</button>
    </header>
    <div class="design-review-toolbar">
      <label class="design-review-toggle"><input type="checkbox" data-design-review-toggle /> <span>Show section delimiters</span></label>
      <button class="design-review-button" type="button" data-design-review-copy>Copy</button>
      <button class="design-review-button" type="button" data-design-review-clear>Clear</button>
    </div>
    <section class="design-review-modifiers" data-design-review-modifiers hidden>
      <div class="design-review-profile-bar" data-design-review-profile-bar>
        <label class="design-review-profile-field">
          <span>Profile</span>
          <select class="design-review-profile-select" aria-label="Saved design profile" data-design-review-profile-select></select>
          <i class="design-review-profile-dirty" aria-label="Profile has unsaved changes" title="Unsaved profile changes" data-design-review-profile-dirty></i>
        </label>
        <button class="design-review-profile-save" type="button" data-design-review-profile-save>Save</button>
        <button class="design-review-profile-more" type="button" aria-label="Profile actions" aria-expanded="false" data-design-review-profile-more>⋯</button>
        <label class="design-review-widget-preview-option" title="Choose whether design controls edit the site or the review widget"><input type="checkbox" data-design-review-widget-preview /> Widget</label>
        <div class="design-review-profile-menu" data-design-review-profile-menu hidden>
          <button type="button" data-design-review-profile-save-as>Save as…</button>
          <button type="button" data-design-review-profile-rename>Rename</button>
          <button type="button" data-design-review-profile-duplicate>Duplicate</button>
          <button type="button" data-design-review-profile-delete class="is-danger">Delete</button>
          <button type="button" data-design-review-profile-reset>Reset to original</button>
        </div>
      </div>
      <div class="design-review-modifier-tabs" role="tablist" aria-label="Design modifiers">
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="true" data-design-review-modifier-tab="typography">Typography</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="color">Colour</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="shape" data-design-review-style-tab>Shape</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="borders" data-design-review-style-tab>Borders</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="effects" data-design-review-style-tab>Effects</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="components" data-design-review-style-tab>Components</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="surfaces" data-design-review-style-tab>Surfaces</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="density" data-design-review-style-tab>Density</button>
        <button class="design-review-modifier-tab" type="button" role="tab" aria-selected="false" data-design-review-modifier-tab="motion" data-design-review-style-tab>Motion</button>
      </div>
      <div class="design-review-modifier-panel design-review-typography-body" role="tabpanel" data-design-review-modifier-panel="typography">
        <div class="design-review-scope-row">
          <label class="design-review-scope-option"><input type="radio" name="design-review-typography-scope" value="global" checked /> Whole prototype</label>
          <label class="design-review-scope-option"><input type="radio" name="design-review-typography-scope" value="region" /> Selected region</label>
        </div>
        <div class="design-review-selected-scope" data-design-review-selected-scope>Scope: <strong>Whole prototype</strong></div>
        <div class="design-review-slider-list" data-design-review-slider-list></div>
        <div class="design-review-typography-actions">
          <button class="design-review-button" type="button" data-design-review-typography-summary>Add summary</button>
          <button class="design-review-button" type="button" data-design-review-typography-reset-all>Reset all</button>
        </div>
      </div>
      <div class="design-review-modifier-panel" role="tabpanel" data-design-review-modifier-panel="color" hidden>
        <div class="design-review-scope-row">
          <label class="design-review-scope-option"><input type="radio" name="design-review-color-scope" value="global" checked /> Whole prototype</label>
          <label class="design-review-scope-option"><input type="radio" name="design-review-color-scope" value="region" /> Selected region</label>
        </div>
        <div class="design-review-selected-scope" data-design-review-color-selected-scope>Scope: <strong>Whole prototype</strong></div>
        <div class="design-review-color-examples" data-design-review-palette-shell>
          <strong>Palette catalogue</strong>
          <button class="design-review-palette-summary" type="button" aria-expanded="false" data-design-review-palette-toggle>
            <span class="design-review-palette-summary-swatches" data-design-review-palette-summary-swatches aria-hidden="true"></span>
            <span class="design-review-palette-summary-copy">
              <small>Selected palette</small>
              <strong data-design-review-selected-palette>Current</strong>
              <em data-design-review-selected-category>All palettes</em>
            </span>
            <span class="design-review-palette-summary-chevron" aria-hidden="true">⌄</span>
          </button>
          <div class="design-review-palette-browser" data-design-review-palette-browser hidden>
            <div class="design-review-palette-browser-head">
              <strong>Browse palettes</strong>
              <button class="design-review-palette-collapse" type="button" aria-label="Return to colour controls" title="Return to colour controls" data-design-review-palette-collapse>← Back to colours</button>
            </div>
            <div class="design-review-category-picker" data-design-review-category-picker>
              <button class="design-review-category-trigger" type="button" aria-expanded="false" data-design-review-category-trigger>
                <span><small>Category</small><strong data-design-review-category-label>All palettes</strong></span>
                <b aria-hidden="true">⌄</b>
              </button>
              <div class="design-review-category-menu" role="listbox" aria-label="Palette category" data-design-review-category-menu hidden></div>
            </div>
            <div class="design-review-palette-grid" data-design-review-palette-grid></div>
          </div>
        </div>
        <div class="design-review-color-editor-shell" data-design-review-color-editor-shell>
          <button class="design-review-color-editor-summary" type="button" aria-expanded="false" data-design-review-color-editor-toggle>
            <span class="design-review-color-editor-summary-icon" aria-hidden="true">◈</span>
            <span class="design-review-color-editor-summary-copy">
              <small>Editable colours</small>
              <strong>Open colour editor</strong>
              <em data-design-review-selected-meaning>All meanings</em>
            </span>
            <span class="design-review-color-editor-summary-chevron" aria-hidden="true">›</span>
          </button>
          <div class="design-review-color-editor-browser" data-design-review-color-editor-browser hidden>
            <div class="design-review-color-editor-browser-head">
              <strong>Edit colours</strong>
              <button class="design-review-palette-collapse" type="button" aria-label="Return to colour controls" title="Return to colour controls" data-design-review-color-editor-collapse>← Back to colours</button>
            </div>
            <div class="design-review-category-picker" data-design-review-meaning-picker>
              <button class="design-review-category-trigger" type="button" aria-expanded="false" data-design-review-meaning-trigger>
                <span><small>Meaning</small><strong data-design-review-meaning-label>All meanings</strong></span>
                <b aria-hidden="true">⌄</b>
              </button>
              <div class="design-review-category-menu" role="listbox" aria-label="Colour meaning" data-design-review-meaning-menu hidden></div>
            </div>
            <div class="design-review-color-list" data-design-review-color-list></div>
          </div>
        </div>
        <div class="design-review-color-actions">
          <button class="design-review-button" type="button" data-design-review-color-summary>Add summary</button>
          <button class="design-review-button" type="button" data-design-review-color-reset-all>Reset all</button>
        </div>
      </div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="shape" data-design-review-style-panel="shape" hidden></div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="borders" data-design-review-style-panel="borders" hidden></div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="effects" data-design-review-style-panel="effects" hidden></div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="components" data-design-review-style-panel="components" hidden></div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="surfaces" data-design-review-style-panel="surfaces" hidden></div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="density" data-design-review-style-panel="density" hidden></div>
      <div class="design-review-modifier-panel design-review-style-panel" role="tabpanel" data-design-review-modifier-panel="motion" data-design-review-style-panel="motion" hidden></div>
    </section>
    <p class="design-review-help">Turn on delimiters, then click any labelled region. The tool inserts a <strong>[SECTION NAME]</strong> tag and keeps repeated notes grouped beneath the same section.</p>
    <textarea class="design-review-editor" data-design-review-editor spellcheck="true" placeholder="Write feedback here, or turn on section delimiters and click a region..."></textarea>
    <footer class="design-review-status"><span data-design-review-status>Ready</span><span><strong data-design-review-count>0</strong> characters</span></footer>`;

  document.body.append(launcher, panel);

  return {
    launcher,
    panel,
    header: panel.querySelector('.design-review-header'),
    close: panel.querySelector('.design-review-close'),
    toggle: panel.querySelector('[data-design-review-toggle]'),
    copy: panel.querySelector('[data-design-review-copy]'),
    clear: panel.querySelector('[data-design-review-clear]'),
    editor: panel.querySelector('[data-design-review-editor]'),
    status: panel.querySelector('[data-design-review-status]'),
    count: panel.querySelector('[data-design-review-count]'),
    modifiers: panel.querySelector('[data-design-review-modifiers]'),
    profileBar: panel.querySelector('[data-design-review-profile-bar]'),
    profileSelect: panel.querySelector('[data-design-review-profile-select]'),
    profileDirty: panel.querySelector('[data-design-review-profile-dirty]'),
    profileSave: panel.querySelector('[data-design-review-profile-save]'),
    profileMore: panel.querySelector('[data-design-review-profile-more]'),
    profileMenu: panel.querySelector('[data-design-review-profile-menu]'),
    profileSaveAs: panel.querySelector('[data-design-review-profile-save-as]'),
    profileRename: panel.querySelector('[data-design-review-profile-rename]'),
    profileDuplicate: panel.querySelector('[data-design-review-profile-duplicate]'),
    profileDelete: panel.querySelector('[data-design-review-profile-delete]'),
    profileReset: panel.querySelector('[data-design-review-profile-reset]'),
    widgetPreview: panel.querySelector('[data-design-review-widget-preview]'),
    modifierTabs: [...panel.querySelectorAll('[data-design-review-modifier-tab]')],
    modifierPanels: [...panel.querySelectorAll('[data-design-review-modifier-panel]')],
    typographySliderList: panel.querySelector('[data-design-review-slider-list]'),
    typographyScopeInputs: [...panel.querySelectorAll('input[name=\"design-review-typography-scope\"]')],
    typographySelectedScope: panel.querySelector('[data-design-review-selected-scope]'),
    typographySummary: panel.querySelector('[data-design-review-typography-summary]'),
    typographyResetAll: panel.querySelector('[data-design-review-typography-reset-all]'),
    colorPanel: panel.querySelector('[data-design-review-modifier-panel="color"]'),
    colorList: panel.querySelector('[data-design-review-color-list]'),
    colorEditorShell: panel.querySelector('[data-design-review-color-editor-shell]'),
    colorEditorToggle: panel.querySelector('[data-design-review-color-editor-toggle]'),
    colorEditorBrowser: panel.querySelector('[data-design-review-color-editor-browser]'),
    colorEditorCollapse: panel.querySelector('[data-design-review-color-editor-collapse]'),
    selectedMeaning: panel.querySelector('[data-design-review-selected-meaning]'),
    meaningPicker: panel.querySelector('[data-design-review-meaning-picker]'),
    meaningTrigger: panel.querySelector('[data-design-review-meaning-trigger]'),
    meaningLabel: panel.querySelector('[data-design-review-meaning-label]'),
    meaningMenu: panel.querySelector('[data-design-review-meaning-menu]'),
    colorScopeInputs: [...panel.querySelectorAll('input[name=\"design-review-color-scope\"]')],
    colorSelectedScope: panel.querySelector('[data-design-review-color-selected-scope]'),
    paletteShell: panel.querySelector('[data-design-review-palette-shell]'),
    paletteToggle: panel.querySelector('[data-design-review-palette-toggle]'),
    paletteBrowser: panel.querySelector('[data-design-review-palette-browser]'),
    paletteCollapse: panel.querySelector('[data-design-review-palette-collapse]'),
    paletteSummarySwatches: panel.querySelector('[data-design-review-palette-summary-swatches]'),
    selectedPalette: panel.querySelector('[data-design-review-selected-palette]'),
    selectedCategory: panel.querySelector('[data-design-review-selected-category]'),
    categoryPicker: panel.querySelector('[data-design-review-category-picker]'),
    categoryTrigger: panel.querySelector('[data-design-review-category-trigger]'),
    categoryLabel: panel.querySelector('[data-design-review-category-label]'),
    categoryMenu: panel.querySelector('[data-design-review-category-menu]'),
    paletteGrid: panel.querySelector('[data-design-review-palette-grid]'),
    colorSummary: panel.querySelector('[data-design-review-color-summary]'),
    colorResetAll: panel.querySelector('[data-design-review-color-reset-all]'),
    stylePanels: [...panel.querySelectorAll('[data-design-review-style-panel]')]
  };
}
