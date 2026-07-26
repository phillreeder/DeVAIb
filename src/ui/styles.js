export function injectStyles() {
  const style = document.createElement('style');
  style.dataset.designReviewStyles = 'true';
  style.textContent = `
    :root {
      --design-review-accent: #e5a5ff;
      --design-review-accent-strong: #f1c7ff;
      --design-review-bg: #17101f;
      --design-review-bg-soft: #21162b;
      --design-review-line: #704983;
      --design-review-text: #f5eaff;
      --design-review-muted: #b9a4c4;
      --design-review-selected: #ffd479;
    }

    .design-review-launcher,
    .design-review-panel {
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    .design-review-launcher {
      position: fixed;
      right: 16px;
      bottom: 42px;
      z-index: 2147483600;
      width: 42px;
      height: 42px;
      display: grid;
      place-items: center;
      border: 1px solid var(--design-review-line);
      border-radius: 10px;
      background: linear-gradient(145deg, #26172f, #15101c);
      color: var(--design-review-accent-strong);
      box-shadow: 0 14px 32px rgba(0,0,0,.48);
      cursor: pointer;
    }

    .design-review-launcher:hover {
      border-color: var(--design-review-accent);
      transform: translateY(-1px);
    }

    .design-review-launcher svg { width: 22px; height: 22px; }

    .design-review-panel {
      position: fixed;
      right: 16px;
      bottom: 94px;
      z-index: 2147483601;
      width: min(390px, calc(100vw - 32px));
      height: min(430px, calc(100vh - 126px));
      display: none;
      grid-template-rows: auto auto auto minmax(120px, 1fr) auto;
      overflow: hidden;
      border: 1px solid var(--design-review-line);
      border-radius: 12px;
      background: var(--design-review-bg);
      color: var(--design-review-text);
      box-shadow: 0 24px 70px rgba(0,0,0,.62);
    }

    .design-review-panel.is-open { display: grid; }

    body[data-design-review-typography="enabled"] .design-review-panel,
    body[data-design-review-color="enabled"] .design-review-panel {
      height: min(700px, calc(100vh - 126px));
      grid-template-rows: auto auto auto auto minmax(120px, 1fr) auto;
    }

    .design-review-header {
      min-height: 48px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px 8px 12px;
      border-bottom: 1px solid rgba(229,165,255,.18);
      background: #1d1326;
      cursor: move;
      user-select: none;
    }

    .design-review-heading { min-width: 0; flex: 1; }
    .design-review-product-title {
      display: block;
      font-family: Rockwell, "Roboto Slab", "DejaVu Serif", Georgia, serif;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: .015em;
    }
    .design-review-product-title span {
      margin-left: 3px;
      color: var(--design-review-muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      font-size: 9px;
      font-weight: 600;
      letter-spacing: .02em;
    }
    .design-review-heading small { display: block; margin-top: 2px; color: var(--design-review-muted); font-size: 9px; text-transform: uppercase; letter-spacing: .11em; }

    .design-review-close {
      width: 28px;
      height: 28px;
      border: 1px solid transparent;
      border-radius: 6px;
      background: transparent;
      color: var(--design-review-muted);
      cursor: pointer;
    }
    .design-review-close:hover { border-color: var(--design-review-line); color: var(--design-review-text); background: var(--design-review-bg-soft); }

    .design-review-toolbar {
      min-height: 42px;
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 7px 9px;
      border-bottom: 1px solid rgba(229,165,255,.13);
      background: #191020;
    }

    .design-review-toggle {
      min-width: 0;
      flex: 1;
      display: flex;
      align-items: center;
      gap: 7px;
      color: var(--design-review-text);
      font-size: 10px;
      cursor: pointer;
    }
    .design-review-toggle input { accent-color: var(--design-review-accent); }

    .design-review-button {
      min-height: 28px;
      padding: 0 9px;
      border: 1px solid var(--design-review-line);
      border-radius: 6px;
      background: var(--design-review-bg-soft);
      color: var(--design-review-text);
      font-size: 10px;
      cursor: pointer;
    }
    .design-review-button:hover { border-color: var(--design-review-accent); }

    .design-review-help {
      margin: 0;
      padding: 8px 11px;
      border-bottom: 1px solid rgba(229,165,255,.12);
      color: var(--design-review-muted);
      font-size: 9px;
      line-height: 1.45;
    }

    .design-review-editor {
      width: 100%;
      min-height: 0;
      resize: none;
      padding: 11px 12px;
      border: 0;
      outline: 0;
      background: #110b16;
      color: var(--design-review-text);
      font: 11px/1.55 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      tab-size: 2;
    }
    .design-review-editor::placeholder { color: #74647e; }

    .design-review-status {
      min-height: 29px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      border-top: 1px solid rgba(229,165,255,.12);
      color: var(--design-review-muted);
      background: #191020;
      font-size: 9px;
    }
    .design-review-status strong { color: var(--design-review-accent-strong); font-weight: 600; }

    html.${ROOT_ACTIVE_CLASS} ${REGION_SELECTOR} {
      position: relative !important;
      outline: 1px solid rgba(229,165,255,.72) !important;
      outline-offset: -2px;
      cursor: crosshair !important;
    }

    html.${ROOT_ACTIVE_CLASS} ${REGION_SELECTOR}[data-design-level="subsection"] {
      outline-color: rgba(101,212,196,.74) !important;
    }

    html.${ROOT_ACTIVE_CLASS} ${REGION_SELECTOR}::after,
    ${REGION_SELECTOR}.${SELECTED_CLASS}::after {
      content: attr(data-design-label);
      position: absolute;
      top: 0;
      left: 7px;
      z-index: 2147483500;
      max-width: calc(100% - 14px);
      padding: 2px 6px;
      overflow: hidden;
      border: 1px solid rgba(229,165,255,.76);
      border-top: 0;
      border-radius: 0 0 5px 5px;
      background: #2a1735;
      color: #f2d9ff;
      font: 700 8px/1.4 Inter, ui-sans-serif, system-ui, sans-serif;
      letter-spacing: .07em;
      text-overflow: ellipsis;
      text-transform: uppercase;
      white-space: nowrap;
      pointer-events: none;
    }

    html.${ROOT_ACTIVE_CLASS} ${REGION_SELECTOR}[data-design-level="subsection"]::after {
      border-color: rgba(101,212,196,.76);
      background: #11302f;
      color: #bdf5ec;
    }

    ${REGION_SELECTOR}.${SELECTED_CLASS} {
      position: relative !important;
      outline: 2px solid var(--design-review-selected) !important;
      outline-offset: -2px;
      box-shadow: inset 0 0 0 1px rgba(255,212,121,.28), 0 0 0 2px rgba(255,212,121,.10) !important;
    }

    ${REGION_SELECTOR}.${SELECTED_CLASS}::after {
      border-color: var(--design-review-selected);
      background: #3a2a10;
      color: #ffe6aa;
    }


    .design-review-modifiers {
      border-bottom: 1px solid rgba(229,165,255,.12);
      background: #15101b;
    }

    .design-review-modifiers[hidden] { display: none !important; }

    .design-review-profile-bar {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto auto auto;
      align-items: center;
      gap: 6px;
      padding: 7px 8px;
      border-bottom: 1px solid rgba(229,165,255,.12);
      background: #18101f;
    }

    .design-review-profile-field {
      min-width: 0;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: 6px;
    }

    .design-review-profile-field > span {
      color: var(--design-review-muted);
      font-size: 7px;
      font-weight: 800;
      letter-spacing: .08em;
      text-transform: uppercase;
    }

    .design-review-profile-select {
      min-width: 0;
      width: 100%;
      height: 28px;
      padding: 3px 24px 3px 7px;
      border: 1px solid var(--design-review-line);
      border-radius: 7px;
      outline: 0;
      background: var(--design-review-bg-soft);
      color: var(--design-review-accent-strong);
      font-size: 8px;
      font-weight: 700;
    }

    .design-review-profile-dirty {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: transparent;
      box-shadow: 0 0 0 1px rgba(229,165,255,.24);
    }
    .design-review-profile-dirty.is-dirty { background: var(--design-review-selected); box-shadow: 0 0 8px rgba(255,212,121,.55); }

    .design-review-profile-save,
    .design-review-profile-more {
      height: 28px;
      min-width: 34px;
      padding: 0 8px;
      border: 1px solid var(--design-review-line);
      border-radius: 7px;
      background: rgba(255,255,255,.018);
      color: var(--design-review-text);
      font-size: 8px;
      font-weight: 750;
      cursor: pointer;
    }
    .design-review-profile-more { min-width: 28px; padding: 0; font-size: 14px; line-height: 1; }
    .design-review-profile-save:hover,
    .design-review-profile-more:hover,
    .design-review-profile-more[aria-expanded="true"] { border-color: var(--design-review-accent); color: var(--design-review-accent-strong); background: rgba(229,165,255,.07); }

    .design-review-widget-preview-option {
      min-height: 28px;
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 0 7px;
      border: 1px solid rgba(229,165,255,.18);
      border-radius: 7px;
      color: var(--design-review-muted);
      background: rgba(255,255,255,.014);
      font-size: 7px;
      font-weight: 700;
      white-space: nowrap;
      cursor: pointer;
    }
    .design-review-widget-preview-option:has(input:checked) { border-color: var(--design-review-accent); color: var(--design-review-text); background: rgba(229,165,255,.075); }
    .design-review-widget-preview-option input { accent-color: var(--design-review-accent); }

    .design-review-profile-menu {
      position: absolute;
      top: 42px;
      right: 48px;
      z-index: 8;
      width: 148px;
      display: grid;
      gap: 3px;
      padding: 5px;
      border: 1px solid var(--design-review-line);
      border-radius: 8px;
      background: var(--design-review-bg-soft);
      box-shadow: 0 16px 36px rgba(0,0,0,.52);
    }
    .design-review-profile-menu[hidden] { display: none !important; }
    .design-review-profile-menu button {
      min-height: 28px;
      padding: 5px 7px;
      border: 0;
      border-radius: 5px;
      background: transparent;
      color: var(--design-review-muted);
      text-align: left;
      font-size: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    .design-review-profile-menu button:hover:not(:disabled) { background: rgba(229,165,255,.08); color: var(--design-review-text); }
    .design-review-profile-menu button:disabled { opacity: .38; cursor: not-allowed; }
    .design-review-profile-menu .is-danger { color: #ff9bac; }

    .design-review-modifier-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-bottom: 1px solid rgba(229,165,255,.12);
      background: #130d19;
    }

    .design-review-modifier-tab {
      min-height: 36px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--design-review-muted);
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
    }

    .design-review-modifier-tab:hover { color: var(--design-review-text); background: rgba(255,255,255,.025); }
    .design-review-modifier-tab[aria-selected="true"] { color: var(--design-review-accent-strong); border-bottom-color: var(--design-review-accent); background: rgba(229,165,255,.055); }

    .design-review-modifier-panel { max-height: 374px; overflow: auto; padding: 10px; }
    .design-review-modifier-panel[hidden] { display: none !important; }

    .design-review-typography-body { min-width: 0; }

    .design-review-scope-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      margin-bottom: 8px;
    }

    .design-review-scope-option {
      min-height: 30px;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px 7px;
      border: 1px solid rgba(229,165,255,.18);
      border-radius: 6px;
      color: var(--design-review-muted);
      background: rgba(255,255,255,.018);
      font-size: 9px;
      cursor: pointer;
    }
    .design-review-scope-option:has(input:checked) { border-color: var(--design-review-accent); color: var(--design-review-text); background: rgba(229,165,255,.08); }
    .design-review-scope-option input { accent-color: var(--design-review-accent); }

    .design-review-selected-scope {
      min-height: 24px;
      margin: -2px 0 8px;
      color: var(--design-review-muted);
      font-size: 9px;
      line-height: 1.4;
    }
    .design-review-selected-scope strong { color: var(--design-review-accent-strong); }

    .design-review-slider-list { display: grid; gap: 8px; }
    .design-review-slider-row {
      display: grid;
      grid-template-columns: minmax(92px, 1fr) minmax(120px, 1.35fr) auto;
      align-items: center;
      gap: 8px;
    }
    .design-review-slider-label { min-width: 0; }
    .design-review-slider-label strong { display: block; color: var(--design-review-text); font-size: 10px; font-weight: 600; }
    .design-review-slider-label small { display: block; margin-top: 1px; color: var(--design-review-muted); font-size: 8px; }
    .design-review-slider-row input[type=range] { width: 100%; accent-color: var(--design-review-accent); }
    .design-review-slider-value { min-width: 48px; color: var(--design-review-accent-strong); font: 700 9px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace; text-align: right; }
    .design-review-slider-reset { width: 22px; height: 22px; padding: 0; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--design-review-muted); cursor: pointer; }
    .design-review-slider-reset:hover { border-color: var(--design-review-line); color: var(--design-review-text); background: var(--design-review-bg-soft); }

    .design-review-typography-actions {
      display: flex;
      justify-content: flex-end;
      gap: 6px;
      margin-top: 10px;
      padding-top: 9px;
      border-top: 1px solid rgba(229,165,255,.10);
    }


    .design-review-color-examples { position: relative; margin-bottom: 10px; }
    .design-review-color-examples > strong { display: block; margin-bottom: 6px; color: var(--design-review-text); font-size: 10px; }

    .design-review-palette-summary {
      width: 100%;
      min-height: 64px;
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr) 28px;
      align-items: center;
      gap: 9px;
      padding: 7px 8px;
      border: 1px solid rgba(229,165,255,.22);
      border-radius: 8px;
      background: linear-gradient(145deg, rgba(255,255,255,.035), rgba(229,165,255,.025));
      color: var(--design-review-text);
      text-align: left;
      cursor: pointer;
    }
    .design-review-palette-summary:hover,
    .design-review-palette-summary[aria-expanded="true"] { border-color: var(--design-review-accent); background: rgba(229,165,255,.06); }
    .design-review-palette-summary-swatches {
      height: 40px;
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 2px;
      padding: 3px;
      border: 1px solid rgba(255,255,255,.10);
      border-radius: 6px;
      background: rgba(0,0,0,.16);
    }
    .design-review-palette-summary-swatches span { min-width: 0; border-radius: 3px; }
    .design-review-palette-summary-copy { min-width: 0; display: grid; gap: 1px; }
    .design-review-palette-summary-copy small { color: var(--design-review-muted); font-size: 8px; text-transform: uppercase; letter-spacing: .08em; }
    .design-review-palette-summary-copy strong { overflow: hidden; color: var(--design-review-accent-strong); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
    .design-review-palette-summary-copy em { overflow: hidden; color: var(--design-review-muted); font-size: 8px; font-style: normal; text-overflow: ellipsis; white-space: nowrap; }
    .design-review-palette-summary-chevron { color: var(--design-review-muted); font-size: 14px; text-align: center; transition: transform .16s ease; }
    .design-review-palette-summary[aria-expanded="true"] .design-review-palette-summary-chevron { transform: rotate(180deg); color: var(--design-review-accent-strong); }

    .design-review-palette-browser {
      height: 100%;
      min-height: 0;
      display: grid;
      grid-template-rows: auto auto minmax(0, 1fr);
      gap: 9px;
      margin: 0;
      padding: 10px;
      overflow: hidden;
      border: 0;
      border-radius: 0;
      background: linear-gradient(180deg, rgba(33,22,43,.99), rgba(19,13,25,.99));
      box-shadow: none;
    }
    .design-review-palette-browser[hidden] { display: none !important; }
    .design-review-palette-browser-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .design-review-palette-browser-head strong { color: var(--design-review-text); font-size: 9px; }
    .design-review-palette-collapse { min-width: 24px; height: 28px; padding: 0 8px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--design-review-muted); font-size: 9px; font-weight: 700; cursor: pointer; }
    .design-review-palette-collapse:hover { border-color: var(--design-review-line); color: var(--design-review-text); background: var(--design-review-bg-soft); }

    .design-review-category-picker { position: relative; }
    .design-review-category-trigger {
      width: 100%;
      min-height: 34px;
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 8px;
      padding: 5px 8px;
      border: 1px solid var(--design-review-line);
      border-radius: 7px;
      background: var(--design-review-bg-soft);
      color: var(--design-review-text);
      text-align: left;
      cursor: pointer;
    }
    .design-review-category-trigger:hover,
    .design-review-category-trigger[aria-expanded="true"] { border-color: var(--design-review-accent); }
    .design-review-category-trigger span { display: grid; gap: 1px; }
    .design-review-category-trigger small { color: var(--design-review-muted); font-size: 7px; text-transform: uppercase; letter-spacing: .08em; }
    .design-review-category-trigger strong { overflow: hidden; color: var(--design-review-accent-strong); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
    .design-review-category-trigger b { color: var(--design-review-muted); font-size: 12px; transition: transform .16s ease; }
    .design-review-category-trigger[aria-expanded="true"] b { transform: rotate(180deg); color: var(--design-review-accent-strong); }
    .design-review-category-menu {
      position: absolute;
      inset: calc(100% + 4px) 0 auto 0;
      z-index: 8;
      max-height: 150px;
      display: grid;
      overflow-y: auto;
      overscroll-behavior: contain;
      border: 1px solid var(--design-review-line);
      border-radius: 7px;
      background: #17101f;
      box-shadow: 0 14px 30px rgba(0,0,0,.50);
      scrollbar-gutter: stable;
    }
    .design-review-category-menu[hidden] { display: none !important; }
    .design-review-category-option {
      min-height: 30px;
      display: grid;
      grid-template-columns: 8px minmax(0, 1fr) auto;
      align-items: center;
      gap: 7px;
      padding: 5px 8px;
      border: 0;
      border-bottom: 1px solid rgba(229,165,255,.08);
      background: transparent;
      color: var(--design-review-muted);
      font-size: 9px;
      text-align: left;
      cursor: pointer;
    }
    .design-review-category-option:last-child { border-bottom: 0; }
    .design-review-category-option:hover { color: var(--design-review-text); background: rgba(229,165,255,.06); }
    .design-review-category-option[aria-selected="true"] { color: var(--design-review-accent-strong); background: rgba(229,165,255,.10); }
    .design-review-category-option-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; opacity: .75; }
    .design-review-category-option small { color: inherit; font-size: 7px; opacity: .72; }

    .design-review-palette-grid {
      min-width: 0;
      min-height: 0;
      display: grid;
      align-content: stretch;
      overflow: hidden;
    }
    .design-review-palette-section { min-width: 0; min-height: 0; height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 5px; }
    .design-review-palette-section > h4 {
      margin: 0;
      color: var(--design-review-accent-strong);
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: .08em;
    }
    .design-review-palette-options {
      min-width: 0;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-auto-rows: 64px;
      align-content: start;
      gap: 7px;
      padding: 1px 4px 8px 1px;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior-block: contain;
      scrollbar-gutter: stable;
    }
    .design-review-palette-option {
      min-width: 0;
      min-height: 50px;
      display: grid;
      grid-template-columns: repeat(10, 1fr);
      gap: 2px;
      padding: 5px;
      border: 1px solid rgba(229,165,255,.18);
      border-radius: 7px;
      background: rgba(255,255,255,.018);
      cursor: pointer;
    }
    .design-review-palette-option:hover,
    .design-review-palette-option[aria-pressed="true"] { border-color: var(--design-review-accent); background: rgba(229,165,255,.055); }
    .design-review-palette-option[aria-pressed="true"] { box-shadow: inset 0 0 0 1px rgba(229,165,255,.2); }
    .design-review-palette-option [data-design-review-palette-swatch] { min-height: 20px; border-radius: 3px; }
    .design-review-palette-option [data-design-review-palette-swatch]:hover { outline: 1px solid var(--design-review-selected); outline-offset: 1px; }
    .design-review-palette-option small { grid-column: 1 / -1; overflow: hidden; color: var(--design-review-muted); font-size: 8px; text-align: left; text-overflow: ellipsis; white-space: nowrap; }

    .design-review-color-editor-shell { position: relative; margin-bottom: 10px; }
    .design-review-color-editor-summary {
      width: 100%;
      min-height: 56px;
      display: grid;
      grid-template-columns: 44px minmax(0, 1fr) 28px;
      align-items: center;
      gap: 9px;
      padding: 7px 8px;
      border: 1px solid rgba(229,165,255,.22);
      border-radius: 8px;
      background: linear-gradient(145deg, rgba(255,255,255,.028), rgba(101,212,196,.025));
      color: var(--design-review-text);
      text-align: left;
      cursor: pointer;
    }
    .design-review-color-editor-summary:hover,
    .design-review-color-editor-summary[aria-expanded="true"] { border-color: var(--design-review-accent); background: rgba(229,165,255,.06); }
    .design-review-color-editor-summary-icon {
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border: 1px solid rgba(255,255,255,.10);
      border-radius: 7px;
      background: linear-gradient(145deg, var(--design-review-bg-soft), rgba(101,212,196,.14));
      color: var(--design-review-accent-strong);
      font-size: 18px;
    }
    .design-review-color-editor-summary-copy { min-width: 0; display: grid; gap: 1px; }
    .design-review-color-editor-summary-copy small { color: var(--design-review-muted); font-size: 8px; text-transform: uppercase; letter-spacing: .08em; }
    .design-review-color-editor-summary-copy strong { overflow: hidden; color: var(--design-review-accent-strong); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
    .design-review-color-editor-summary-copy em { overflow: hidden; color: var(--design-review-muted); font-size: 8px; font-style: normal; text-overflow: ellipsis; white-space: nowrap; }
    .design-review-color-editor-summary-chevron { color: var(--design-review-muted); font-size: 16px; text-align: center; }

    .design-review-color-editor-browser {
      height: 100%;
      min-height: 0;
      display: grid;
      grid-template-rows: auto auto minmax(0, 1fr);
      gap: 9px;
      padding: 10px;
      overflow: hidden;
      background: linear-gradient(180deg, rgba(33,22,43,.99), rgba(19,13,25,.99));
    }
    .design-review-color-editor-browser[hidden] { display: none !important; }
    .design-review-color-editor-browser-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .design-review-color-editor-browser-head strong { color: var(--design-review-text); font-size: 9px; }

    .design-review-modifier-panel[data-color-workspace="palette"],
    .design-review-modifier-panel[data-color-workspace="editor"] {
      height: 374px;
      max-height: 374px;
      display: grid;
      overflow: hidden;
      padding: 0;
    }
    .design-review-modifier-panel[data-color-workspace="palette"] > .design-review-scope-row,
    .design-review-modifier-panel[data-color-workspace="palette"] > .design-review-selected-scope,
    .design-review-modifier-panel[data-color-workspace="palette"] > .design-review-color-editor-shell,
    .design-review-modifier-panel[data-color-workspace="palette"] > .design-review-color-actions,
    .design-review-modifier-panel[data-color-workspace="palette"] .design-review-color-examples > strong,
    .design-review-modifier-panel[data-color-workspace="palette"] .design-review-palette-summary,
    .design-review-modifier-panel[data-color-workspace="editor"] > .design-review-scope-row,
    .design-review-modifier-panel[data-color-workspace="editor"] > .design-review-selected-scope,
    .design-review-modifier-panel[data-color-workspace="editor"] > .design-review-color-examples,
    .design-review-modifier-panel[data-color-workspace="editor"] > .design-review-color-actions,
    .design-review-modifier-panel[data-color-workspace="editor"] .design-review-color-editor-summary { display: none; }
    .design-review-modifier-panel[data-color-workspace="palette"] .design-review-color-examples,
    .design-review-modifier-panel[data-color-workspace="editor"] .design-review-color-editor-shell {
      min-width: 0;
      min-height: 0;
      height: 100%;
      margin: 0;
      display: grid;
    }

    .design-review-color-list { display: grid; gap: 8px; }
    .design-review-color-editor-browser .design-review-color-list {
      min-height: 0;
      align-content: start;
      padding: 1px 4px 8px 1px;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior-block: contain;
      scrollbar-gutter: stable;
    }
    .design-review-color-group {
      margin-top: 4px;
      padding: 6px 0 2px;
      border-top: 1px solid rgba(229,165,255,.10);
      color: var(--design-review-accent-strong);
      font-size: 8px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .08em;
    }
    .design-review-color-group:first-child { margin-top: 0; border-top: 0; }
    .design-review-color-group[hidden],
    .design-review-color-row[hidden] { display: none !important; }
    .design-review-color-row {
      display: grid;
      grid-template-columns: minmax(100px, 1fr) 44px 68px 26px 22px;
      align-items: center;
      gap: 7px;
      border-radius: 6px;
    }
    .design-review-color-row:hover { background: rgba(229,165,255,.035); }
    .design-review-color-row input[type=color] {
      width: 42px;
      height: 28px;
      padding: 2px;
      border: 1px solid var(--design-review-line);
      border-radius: 6px;
      background: var(--design-review-bg-soft);
      cursor: pointer;
    }
    .design-review-color-value { color: var(--design-review-accent-strong); font: 700 9px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace; text-transform: uppercase; }
    .design-review-color-eyedropper {
      width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 5px;
      background: transparent;
      color: var(--design-review-muted);
      cursor: pointer;
    }
    .design-review-color-eyedropper:hover { border-color: var(--design-review-line); color: var(--design-review-text); background: var(--design-review-bg-soft); }
    .design-review-color-eyedropper:disabled { opacity: .32; cursor: not-allowed; }
    .design-review-color-actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 10px; padding-top: 9px; border-top: 1px solid rgba(229,165,255,.10); }

    [data-design-review-typography-hover-match="true"],
    [data-design-review-color-hover-match="true"] {
      outline: 2px solid var(--design-review-selected) !important;
      outline-offset: 2px !important;
      box-shadow: 0 0 0 4px rgba(255,212,121,.22) !important;
    }

    body[data-design-review-style="enabled"] .design-review-modifier-tabs {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    body:not([data-design-review-style="enabled"]) [data-design-review-style-tab],
    body:not([data-design-review-style="enabled"]) [data-design-review-style-panel] { display: none !important; }

    body[data-design-review-style="enabled"] .design-review-modifier-tab {
      min-height: 32px;
      padding: 0 5px;
      font-size: 8.5px;
    }

    .design-review-style-panel {
      height: 374px;
      max-height: 374px;
      display: grid;
      grid-template-rows: auto auto minmax(0, 1fr) auto;
      gap: 8px;
      overflow: hidden;
      padding: 10px;
    }

    .design-review-style-panel[hidden] { display: none !important; }
    .design-review-style-panel .design-review-scope-row { margin-bottom: 0; }

    .design-review-style-filter-row {
      display: grid;
      grid-template-columns: repeat(var(--design-review-filter-columns, 1), minmax(0, 1fr));
      gap: 7px;
    }

    .design-review-style-filter {
      min-width: 0;
      display: grid;
      gap: 3px;
    }

    .design-review-style-filter > span {
      color: var(--design-review-muted);
      font-size: 7px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .08em;
    }

    .design-review-style-select {
      width: 100%;
      min-height: 32px;
      padding: 4px 28px 4px 8px;
      border: 1px solid var(--design-review-line);
      border-radius: 7px;
      outline: 0;
      background: var(--design-review-bg-soft);
      color: var(--design-review-accent-strong);
      font-size: 9px;
      font-weight: 700;
      cursor: pointer;
    }

    .design-review-style-select:hover,
    .design-review-style-select:focus-visible { border-color: var(--design-review-accent); }

    .design-review-style-control-list {
      min-height: 0;
      display: grid;
      align-content: start;
      gap: 8px;
      padding: 1px 4px 8px 1px;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior-block: contain;
      scrollbar-gutter: stable;
    }

    .design-review-style-group {
      margin-top: 4px;
      padding: 6px 0 2px;
      border-top: 1px solid rgba(229,165,255,.10);
      color: var(--design-review-accent-strong);
      font-size: 8px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .08em;
    }

    .design-review-style-group:first-child { margin-top: 0; border-top: 0; }
    .design-review-style-group[hidden],
    .design-review-style-control[hidden] { display: none !important; }

    .design-review-style-control {
      min-height: 34px;
      display: grid;
      grid-template-columns: minmax(104px, 1fr) minmax(105px, 1.2fr) 54px 24px;
      align-items: center;
      gap: 7px;
      padding: 3px 4px;
      border-radius: 7px;
    }

    .design-review-style-control:hover,
    .design-review-style-control:focus-within { background: rgba(229,165,255,.035); }

    .design-review-style-control-copy { min-width: 0; }
    .design-review-style-control-copy strong { display: block; color: var(--design-review-text); font-size: 9px; font-weight: 650; }
    .design-review-style-control-copy small { display: block; margin-top: 1px; color: var(--design-review-muted); font-size: 7px; line-height: 1.25; }
    .design-review-style-control input[type="range"] { width: 100%; accent-color: var(--design-review-accent); }
    .design-review-style-control input[type="color"] { width: 44px; height: 28px; padding: 2px; border: 1px solid var(--design-review-line); border-radius: 6px; background: var(--design-review-bg-soft); cursor: pointer; }
    .design-review-style-control select { width: 100%; min-height: 28px; border: 1px solid var(--design-review-line); border-radius: 6px; background: var(--design-review-bg-soft); color: var(--design-review-text); font-size: 9px; }
    .design-review-style-control input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--design-review-accent); justify-self: start; }
    .design-review-style-value { color: var(--design-review-accent-strong); font: 700 8px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace; text-align: right; }
    .design-review-style-reset { width: 22px; height: 22px; padding: 0; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--design-review-muted); cursor: pointer; }
    .design-review-style-reset:hover { border-color: var(--design-review-line); color: var(--design-review-text); background: var(--design-review-bg-soft); }

    .design-review-style-color-inputs {
      min-width: 105px;
      display: grid;
      grid-template-columns: 44px minmax(0, 1fr);
      align-items: center;
      gap: 7px;
    }

    .design-review-style-eyedropper {
      width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 5px;
      background: transparent;
      color: var(--design-review-muted);
      cursor: pointer;
    }
    .design-review-style-eyedropper:hover { border-color: var(--design-review-line); color: var(--design-review-text); background: var(--design-review-bg-soft); }
    .design-review-style-eyedropper:disabled { opacity: .32; cursor: not-allowed; }

    .design-review-style-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 7px;
      padding-top: 8px;
      border-top: 1px solid rgba(229,165,255,.10);
    }
    .design-review-style-actions-copy { min-width: 0; color: var(--design-review-muted); font-size: 7px; line-height: 1.3; }
    .design-review-style-actions-buttons { display: flex; gap: 6px; }

    .design-review-density-presets {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .design-review-density-preset {
      min-height: 30px;
      border: 1px solid var(--design-review-line);
      border-radius: 7px;
      background: rgba(255,255,255,.018);
      color: var(--design-review-muted);
      font-size: 8px;
      font-weight: 700;
      cursor: pointer;
    }
    .design-review-density-preset:hover,
    .design-review-density-preset[aria-pressed="true"] { border-color: var(--design-review-accent); color: var(--design-review-accent-strong); background: rgba(229,165,255,.07); }

    [data-design-review-style-hover-match="true"] {
      outline: 2px solid var(--design-review-selected) !important;
      outline-offset: 2px !important;
    }
  `;
  document.head.append(style);
}
