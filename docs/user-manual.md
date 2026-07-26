# DevAIb User Manual

DevAIb is an in-browser design-review widget for an instrumented web interface. It lets you adjust typography, colour, shape, borders, effects, component states, surfaces, density and motion while seeing every change immediately on the page.

## 1. Build and include DevAIb

Node.js 20 or newer is required.

```bash
npm run check
```

The distributable is written to `dist/devaib.js`. Include that single file after the application markup:

```html
<script src="/devaib.js" data-devaib-site="default"></script>
```

DevAIb mounts automatically. For manual mounting:

```html
<script src="/devaib.js" data-devaib-auto="false"></script>
<script>
  DevAIb.mount({ siteId: "default" });
</script>
```

## 2. Enable review features

Add the enabled feature areas to the host page body:

```html
<body
  data-design-review-typography="enabled"
  data-design-review-color="enabled"
  data-design-review-style="enabled"
>
```

Label editable regions so the widget can scope changes and identify the selected part of the interface:

```html
<section
  data-design-region="account-summary"
  data-design-label="Account summary"
>
```

## 3. Instrument style targets

DevAIb changes only elements deliberately exposed through stable data attributes. A compact example:

```html
<main data-bg-token="page">
  <section data-bg-token="panel" data-review-component-token="panels">
    <h1 data-color-token="primary" data-font-token="question">Account</h1>
    <button
      data-action-bg-token="primary"
      data-action-text-token="light"
      data-review-component-token="buttons"
    >
      Save
    </button>
  </section>
</main>
```

Use semantic targets rather than unstable classes. Standard targets include:

- `data-font-token` and `data-color-token` for text;
- `data-bg-token` for page, panel, surface, elevated, control, input, active and canvas backgrounds;
- `data-action-bg-token` and `data-action-text-token` for semantic actions;
- `data-review-component-token` for component appearance and state styling;
- `data-design-region` and `data-design-label` for review scope.

Application-specific swatches are declared in `config/sites/` and may point to additional stable selectors.

## 4. Open and use the widget

Open DevAIb from its floating launcher. The widget header displays the product name and current package version, for example `DevAIb v0.1.0`. The title uses a serifed capital `I` so the product name remains visually unambiguous. The main tabs are:

- **Typography** - font family, size, weight, line height and spacing;
- **Colour** - bundled palettes and individual semantic swatches;
- **Shape** - component radius and outline geometry;
- **Borders** - widths, styles, opacity and state colours;
- **Effects** - shadows and semantic glows;
- **Components** - per-component styling across interaction states;
- **Surfaces** - tint, elevation, blur, frost and gradient treatment;
- **Density** - control sizes, padding, gaps and spacing presets;
- **Motion** - transitions, hover movement, press depth and reduced-motion preview.

Every control is live. Sliders update while moving, swatches update when picked, and the EyeDropper applies the sampled colour as soon as a selection completes. There is no Apply or OK step.

## 5. Scope changes

Use **Whole prototype** to apply changes across all matching targets. Use **Selected region** to limit changes to the currently selected `data-design-region`.

Location highlighting is available only in **Typography** and **Colour**. Moving the pointer deliberately over a typography control, colour control or palette swatch outlines only the matching elements in the active edit target.

## 6. Palettes, colours and the widget theme

Typography and colour location outlines activate only after deliberate pointer movement over a matching control or keyboard navigation into its input. Page refreshes, target switching, restored focus, and layout changes do not activate them. Shape, Borders, Effects, Components, Surfaces, Density and Motion never emit location outlines.

The palette browser groups bundled themes by category and applies a complete colour set immediately. The colour editor exposes individual meanings and can be filtered from the top of the editor.

The **Widget** option selects which interface the live controls edit. When it is off, new typography, colour and style changes apply only to the host page while the DevAIb widget keeps its last rendered appearance. When it is on, new changes apply only to DevAIb while the host page remains unchanged. Switching the option does not copy, reset, synchronise or re-tokenise either target. It clears any transient typography or colour location outline and leaves both helpers disarmed until deliberate pointer movement or keyboard navigation. In Widget mode, matches are limited to the DevAIb panel; in App mode, the DevAIb panel and launcher are excluded. Site and widget preview states are stored independently, and **Reset to original** clears both.

## 7. Pill roundness

Pill roundness uses a gradual `0-36px` range. Use **Capsule shape** for fully rounded pill geometry rather than forcing an extreme radius through the normal slider.

## 8. Save style profiles

Profiles capture the complete review state, including independent site and widget styles, the active tab and the current target preference. Available actions are:

- Save or update;
- Save as;
- Rename;
- Duplicate;
- Delete;
- Reset to original.

A status marker indicates when the current settings differ from the selected saved profile.

## 9. Add themes and site targets

Themes are JSON files under `config/themes/`. Site integrations and additional swatches are JSON files under `config/sites/`.

Minimal theme example:

```json
{
  "id": "studio-night",
  "name": "Studio night",
  "mode": "dark",
  "category": "balanced",
  "values": {
    "primary": "#f3f5f8",
    "secondary": "#c6ced8",
    "muted": "#8894a3",
    "accent": "#7dd3fc",
    "questionHeader": "#f3f5f8",
    "pageBackground": "#0a0d12",
    "panelBackground": "#10151d",
    "surfaceBackground": "#151c26",
    "elevatedBackground": "#1b2531",
    "controlBackground": "#151c26",
    "inputBackground": "#0e131a",
    "activeBackground": "#173240",
    "canvasBackground": "#0e131a"
  }
}
```

Minimal site-specific swatch example:

```json
{
  "id": "my-app",
  "name": "My application",
  "extends": "default",
  "values": { "navigationBackground": "#10151d" },
  "swatches": [
    {
      "group": "Backgrounds",
      "meaning": "backgrounds",
      "key": "navigationBackground",
      "name": "Navigation background",
      "detail": "Primary navigation",
      "property": "background",
      "selector": "[data-my-app-token=\"navigation\"]"
    }
  ]
}
```

After changing configuration, rebuild the generated catalogue and distributable:

```bash
npm run check
```

Site selection order is:

1. `DevAIb.configure({ siteId })` or `DevAIb.mount({ siteId })`;
2. `data-devaib-site` on `<html>` or `<body>`;
3. `data-devaib-site` on the loading script;
4. a matching site rule;
5. the `default` site.

## 10. Runtime API

The browser bundle exposes:

- `DevAIb.configure({ siteId })`;
- `DevAIb.mount({ siteId })`;
- `DevAIb.isMounted()`;
- `DevAIb.configuration()`.

Saved profiles and review settings are browser-local state. They do not modify application source or become project authority.
