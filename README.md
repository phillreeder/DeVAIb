# DevAIb

DevAIb exists to stop every AI-built app from looking like it attended the same vibecode bootcamp: dark sidebar, purple glow, rounded cards, job done.

It is not magic, and it will not make every design perfect. It simply makes it easier to inspect an interface, think through different colours and styling choices, and apply them with immediate live preview before the vibecode look becomes permanent.

## Why it exists

AI coding tools are very good at producing functional interfaces quickly. They are also remarkably good at producing the same interface repeatedly. DevAIb adds a deliberate design-review step so the first plausible theme does not quietly become the final product identity.

The aim is not to replace designers or manufacture taste. It is to make experimentation cheap enough that developers can pause, compare alternatives and make conscious choices instead of accepting whichever purple gradient arrived first.

## What it does

DevAIb is an embeddable in-browser design review widget for instrumented web interfaces. It can expose labelled regions and controls for typography, colours, shapes, borders, effects, components, surfaces, density and motion.

Changes are previewed immediately in the running interface, making it easier to see how individual choices affect the whole application. Complete style profiles can be saved so useful directions are not lost after the browser closes or someone says, "What if we made it slightly more blue?"

The distributed output is one JavaScript file. The working interface and behaviour are preserved while the source is organised into understandable modules. No runtime dependency or framework is required.

DevAIb itself is built with plain HTML, CSS, JSON configuration and vanilla JavaScript. It does not use React and does not ask the host application to adopt a framework-shaped suitcase.

## What it does not do

DevAIb does not guarantee good design, select the perfect palette or possess taste on your behalf. That would be suspicious.

It provides a clearer surface for thinking, testing and applying visual decisions. The human still decides what looks right; DevAIb mainly removes enough friction for that decision to happen deliberately.

## Build

Node.js 20 or newer is required.

```bash
npm run check
```

The distributable is written to `dist/devaib.js`.

## Include

```html
<body
  data-design-review-typography="enabled"
  data-design-review-color="enabled"
  data-design-review-style="enabled"
>
  <!-- instrumented application -->
  <script src="/devaib.js" data-devaib-site="default"></script>
</body>
```

DevAIb mounts automatically. Set `data-devaib-auto="false"` and call `DevAIb.mount({ siteId: "my-app" })` when configuration must be selected before mounting.

## Runtime API

The browser bundle exposes `window.DevAIb`:

- `DevAIb.mount({ siteId })` mounts the widget and optionally selects a site configuration.
- `DevAIb.configure({ siteId })` selects configuration before mounting.
- `DevAIb.isMounted()` reports whether the widget is active.
- `DevAIb.configuration()` reports the resolved site and bundled catalogue counts.

Load the bundle with `data-devaib-auto="false"` when configuration must be selected before mounting. Otherwise it will cheerfully get on with the job itself.

## Instrument the application

DevAIb targets explicit data attributes rather than guessing product semantics from whichever class-name generator was feeling creative that day:

```html
<main data-bg-token="page" data-design-region="workspace" data-design-label="Workspace">
  <section data-bg-token="panel" data-review-component-token="panels">
    <h1 data-color-token="primary" data-font-token="question">Title</h1>
    <button data-bg-token="active" data-action-bg-token="primary" data-action-text-token="light">Save</button>
  </section>
</main>
```

See [`docs/user-manual.md`](docs/user-manual.md) for the complete usage, instrumentation and review workflow.

## Add a theme

Add one JSON file to `config/themes/`, then rebuild. Every theme file has a category and values:

```json
{
  "id": "night-ocean",
  "name": "Night ocean",
  "mode": "dark",
  "category": "balanced",
  "values": {
    "primary": "#eef4fb",
    "secondary": "#c0cad7",
    "muted": "#8795a6",
    "accent": "#65d4c4",
    "questionHeader": "#eef4fb",
    "pageBackground": "#090d12",
    "panelBackground": "#0d1219",
    "surfaceBackground": "#121923",
    "elevatedBackground": "#17202b",
    "controlBackground": "#121923",
    "inputBackground": "#0c1118",
    "activeBackground": "#15302f",
    "canvasBackground": "#0c1118"
  }
}
```

The build scans every JSON file in the folder, validates it and compiles it into the single distributable. Theme and site files are build-time inputs, so rerun `npm run build` after changing them. The browser cannot yet sense that you have created a tasteful new palette in another terminal.

## Add site-specific swatches

Create a configuration in `config/sites/`. A site configuration may extend `default` and add named selector targets. The new swatches then appear automatically in the colour editor.

```json
{
  "id": "my-app",
  "name": "My application",
  "extends": "default",
  "values": { "navigationBackground": "#17202b" },
  "swatches": [
    {
      "group": "Backgrounds",
      "meaning": "backgrounds",
      "key": "navigationBackground",
      "name": "Navigation background",
      "detail": "Primary application navigation",
      "property": "background",
      "selector": "[data-my-app-token=\"navigation\"]"
    }
  ]
}
```

Select the configuration with `data-devaib-site="my-app"`, `data-devaib-site` on `<html>` or `<body>`, a match rule in the site configuration, or `DevAIb.mount({ siteId: "my-app" })`.

## User manual

The complete user guide is available at [`docs/user-manual.md`](docs/user-manual.md). It covers installation, mounting, feature controls, instrumentation, themes, profiles and site-specific configuration without requiring archaeological work through the source tree.

## Source layout

- `src/features/` - typography, colour, profiles, tabs and the extended style suite
- `src/runtime/` - shared contracts and mounting orchestration
- `src/ui/` - widget styles and markup
- `src/config/` - runtime configuration resolution
- `config/themes/` - one theme per JSON file
- `config/sites/` - one host-site instrumentation configuration per JSON file
- `scripts/` - configuration generation and the single-file build
- `demo/` - the generic dashboard demo and a custom-target example

## Release verification

Run the complete source, bundle and package-boundary checks before publishing:

```bash
npm run release:check
```

This rebuilds `dist/devaib.js`, runs the automated test suite, audits the npm package contents, confirms that `docs/user-manual.md` is shipped and confirms that separate development-authority documents are not included in the public package.

## Licence

MIT. See [`LICENSE.md`](LICENSE.md). Use it responsibly, or at least do not add another purple gradient and blame the tool.
