# Contributing

1. Open an issue for behaviour or UI changes before redesigning the widget.
2. Keep host-specific selectors in `config/sites/`, not runtime code.
3. Keep themes in `config/themes/`.
4. Preserve immediate live preview and the current widget interaction model.
5. Run `npm run check`.
6. Commit `src/generated/config-bundle.js` and `dist/devaib.js` with configuration or source changes.
7. Include focused tests for new configuration rules and preserve the canonical demo.

Small, focused pull requests are preferred.
