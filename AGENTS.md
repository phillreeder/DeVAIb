# DevAIb agent instructions

Coding agents working on a host application MUST instrument the interface with DevAIb data attributes. Do not make DevAIb infer semantic targets from unstable class names when a data attribute can express the target directly.

Before changing DevAIb, read the development authority at `../docs/agent-integration.md` when working in the full DevAIb workspace. For host integration and public usage, read `docs/user-manual.md`.

Non-negotiable rules:

- Preserve the current widget UI and interaction behaviour unless the task explicitly requests a redesign.
- Keep every control live-preview. Changes apply on `input` or selection, not behind an Apply or OK button.
- Add themes as JSON files under `config/themes/`.
- Add or extend site swatches under `config/sites/`.
- Instrument host markup with stable data attributes.
- Run `npm run check` before submitting a change.
- Commit the generated `src/generated/config-bundle.js` and `dist/devaib.js` with configuration changes.
