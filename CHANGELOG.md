# Changelog

## 0.1.0 - 2026-07-24

- Extracted the complete live design-review widget into DevAIb.
- Preserved the established interface and immediate live-preview behaviour.
- Added folder-based theme and host-site configuration.
- Added modular source and a deterministic single-file build.
- Added strict configuration validation, inheritance-cycle detection and release-safe packaging checks.
- Added tests, demos, agent instructions and public project documentation.
- Added automated validation for public JSON documentation examples.
- Established the dedicated DevAIb-App release authority with the public user manual under `docs/`.
- Added a release-package gate that verifies required artefacts and excludes development-authority documents.
- Transferred the complete package to the dedicated DevAIb-App authority and added the bundled user manual.
- Replaced the original product-specific prototype with a generic retail dashboard demo.
- Added a bundle-visible MIT licence file and release-package verification for the dedicated App authority.
- Changed the Widget toggle into an exclusive preview-target selector with independently retained site and widget typography, colour and style states.
- Prevented the Widget target toggle from re-tokenising the review panel, so selected and expanded controls no longer flash when switching targets.
- Isolated colour-location helper outlines from target synchronisation, preventing mapped elements from briefly flashing when the Widget target changes.
- Prevented colour-location outlines from activating during startup, browser focus restoration, target switching, or layout-only pointer entry; deliberate pointer movement or keyboard navigation is now required.
- Prevented style-location outlines from flashing when style controls mount, refresh, or rebuild during Widget target switching; only deliberate pointer movement or Tab navigation can activate them.
- Replaced the generic "Design review" header with a versioned `DevAIb v0.1.0` product title and a serifed capital `I` for unambiguous branding.
- Limited location highlighting to Typography and Colour, and scoped helper matches to the active App or Widget preview target.
