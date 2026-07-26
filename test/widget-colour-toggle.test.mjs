import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');


test('the colour-location helper requires deliberate pointer displacement', async () => {
  const source = await read('../src/features/color.js');
  const declaration = source.match(/export function resolveColorLocationPointerMove\(previous, event = \{\}\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(declaration, 'pointer movement resolver must remain available for focused verification');
  const resolvePointerMove = Function(`${declaration.replace('export ', '')}; return resolveColorLocationPointerMove;`)();

  const startup = resolvePointerMove(null, { clientX: 400, clientY: 300, movementX: 0, movementY: 0 });
  assert.equal(startup.moved, false, 'the first stationary event after startup or refresh must not arm highlighting');

  const layoutOnly = resolvePointerMove(startup.position, { clientX: 400, clientY: 300, movementX: 0, movementY: 0 });
  assert.equal(layoutOnly.moved, false, 'same-position layout events must not arm highlighting');

  const deliberate = resolvePointerMove(layoutOnly.position, { clientX: 404, clientY: 301, movementX: 4, movementY: 1 });
  assert.equal(deliberate.moved, true, 'real pointer displacement should arm the helper');
});

test('the typography-location helper requires deliberate pointer displacement', async () => {
  const source = await read('../src/features/typography.js');
  const declaration = source.match(/export function resolveTypographyLocationPointerMove\(previous, event = \{\}\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(declaration, 'typography pointer movement resolver must remain available for focused verification');
  const resolvePointerMove = Function(`${declaration.replace('export ', '')}; return resolveTypographyLocationPointerMove;`)();

  const startup = resolvePointerMove(null, { clientX: 240, clientY: 180, movementX: 0, movementY: 0 });
  assert.equal(startup.moved, false);
  const deliberate = resolvePointerMove(startup.position, { clientX: 244, clientY: 181, movementX: 4, movementY: 1 });
  assert.equal(deliberate.moved, true);
});


test('the dormant style-location resolver does not weaken the disabled style highlight gate', async () => {
  const source = await read('../src/features/style-suite.js');
  const declaration = source.match(/export function resolveStyleLocationPointerMove\(previous, event = \{\}\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(declaration, 'style pointer movement resolver must remain available for focused verification');
  const resolvePointerMove = Function(`${declaration.replace('export ', '')}; return resolveStyleLocationPointerMove;`)();

  const startup = resolvePointerMove(null, { clientX: 400, clientY: 300, movementX: 0, movementY: 0 });
  assert.equal(startup.moved, false, 'style highlighting must remain disarmed during startup or refresh');

  const layoutOnly = resolvePointerMove(startup.position, { clientX: 400, clientY: 300, movementX: 0, movementY: 0 });
  assert.equal(layoutOnly.moved, false, 'style controls rebuilt beneath a stationary pointer must not highlight targets');

  const deliberate = resolvePointerMove(layoutOnly.position, { clientX: 405, clientY: 302, movementX: 5, movementY: 2 });
  assert.equal(deliberate.moved, true, 'movement detection may remain reusable while style highlighting stays disabled by policy');
});

test('the Widget toggle selects an exclusive retained preview target', async () => {
  const shared = await read('../src/runtime/shared.js');
  const profiles = await read('../src/features/profiles.js');
  const typography = await read('../src/features/typography.js');
  const color = await read('../src/features/color.js');
  const style = await read('../src/features/style-suite.js');

  assert.match(shared, /WIDGET_TYPOGRAPHY_STORAGE_KEY/);
  assert.match(shared, /WIDGET_COLOR_STORAGE_KEY/);
  assert.match(shared, /WIDGET_STYLE_STORAGE_KEY/);
  assert.match(shared, /export function targetPreviewSelectors/);
  assert.match(shared, /:not\(\.design-review-panel\):not\(\.design-review-panel \*\)/);
  assert.match(shared, /const widgetPrefix = '\.design-review-panel'/);

  assert.match(profiles, /const target = active \? 'widget' : 'site'/);
  assert.match(profiles, /typographyController\?\.setTarget\?\.\(target\)/);
  assert.match(profiles, /colorController\?\.setTarget\?\.\(target\)/);
  assert.match(profiles, /styleController\?\.setTarget\?\.\(target\)/);
  assert.doesNotMatch(profiles, /freezeWidgetColors|clearFrozenWidgetColors/);
  assert.doesNotMatch(profiles, /refreshPreview\?\.\(\)/);
  const targetSwitch = profiles.match(/export function setWidgetPreviewEnabled\(ui, enabled\) \{[\s\S]*?\n\}/)?.[0] || '';
  assert.ok(targetSwitch, 'setWidgetPreviewEnabled must remain present');
  assert.doesNotMatch(targetSwitch, /tokenizeWidget\(/, 'switching targets must not re-tokenize or re-highlight the widget');

  for (const source of [typography, color, style]) {
    assert.match(source, /const states = \{[\s\S]*site:[\s\S]*widget:/);
    assert.match(source, /let activeTarget = 'site'/);
    assert.match(source, /setTarget\(target\)/);
    assert.match(source, /activeTarget = target === 'widget' \? 'widget' : 'site'/);
  }

  assert.match(typography, /data-design-review-widget-typography-styles/);
  assert.match(color, /data-design-review-widget-color-styles/);
  assert.match(style, /data-design-review-widget-style-preview-styles/);
  assert.doesNotMatch(color, /freezeWidgetColors|clearFrozenWidgetColors|widget-retained-color-styles/);
  assert.match(color, /let pointerHighlightArmed = false/);
  assert.match(color, /let keyboardHighlightArmed = false/);
  assert.match(color, /let lastPointerPosition = null/);
  assert.match(color, /resolveColorLocationPointerMove\(lastPointerPosition, event\)/);
  assert.match(color, /if \(source === 'pointer' && !pointerHighlightArmed\) return/);
  assert.match(color, /if \(source === 'focus' && !keyboardHighlightArmed\) return/);
  assert.doesNotMatch(color, /addEventListener\('pointerenter'.*highlightDefinition/);
  assert.match(color, /row\.addEventListener\('pointermove'.*highlightDefinition/);
  assert.match(color, /swatch\.addEventListener\('pointermove'/);
  assert.match(color, /passive: true, capture: true/);
  assert.match(color, /lastPointerPosition = null;[\s\S]*syncControls\(\);/);
  assert.match(color, /if \(event\.key === 'Tab'\) keyboardHighlightArmed = true/);
  assert.match(color, /setTarget\(target\) \{[\s\S]*clearColorHoverMatches\(\);[\s\S]*pointerHighlightArmed = false;[\s\S]*keyboardHighlightArmed = false;[\s\S]*syncControls\(\);/);
  assert.doesNotMatch(color, /preserveHelper/);

  assert.match(style, /let pointerHighlightArmed = false/);
  assert.match(style, /let keyboardHighlightArmed = false/);
  assert.match(style, /let lastPointerPosition = null/);
  assert.match(style, /resolveStyleLocationPointerMove\(lastPointerPosition, event\)/);
  assert.match(style, /if \(source === 'pointer' && !pointerHighlightArmed\) return/);
  assert.match(style, /if \(source === 'focus' && !keyboardHighlightArmed\) return/);
  assert.doesNotMatch(style, /addEventListener\('pointerenter'.*highlightTargets/);
  assert.match(style, /row\.addEventListener\('pointermove'.*highlightTargets/);
  assert.match(style, /passive: true, capture: true/);
  assert.match(style, /if \(event\.key === 'Tab'\) keyboardHighlightArmed = true/);
  assert.match(style, /setTarget\(target\) \{[\s\S]*clearHoverMatches\(\);[\s\S]*pointerHighlightArmed = false;[\s\S]*keyboardHighlightArmed = false;[\s\S]*renderAllPanels\(\);/);
});
test('location highlighting is limited to Typography and Colour tabs', async () => {
  const tabs = await read('../src/features/tabs.js');
  const style = await read('../src/features/style-suite.js');
  const runtime = await read('../src/runtime/devaib-runtime.js');

  assert.match(tabs, /typographyController\?\.setHighlightActive\?\.\(next === 'typography'\)/);
  assert.match(tabs, /colorController\?\.setHighlightActive\?\.\(next === 'color'\)/);
  assert.match(tabs, /styleController\?\.setHighlightActive\?\.\(false\)/);
  assert.match(style, /let highlightEnabled = false/);
  assert.match(style, /if \(!highlightEnabled\) return/);
  assert.match(style, /setHighlightActive\(\) \{[\s\S]*highlightEnabled = false/);
  assert.doesNotMatch(style, /setHighlightActive\(active\)/);
  assert.match(runtime, /setStyleController\(setupStyleSuite\(ui\)\);[\s\S]*setupModifierTabs\(ui\);/);
});

test('location highlighting is scoped to the active App or Widget target', async () => {
  const shared = await read('../src/runtime/shared.js');
  const declaration = shared.match(/export function locationElementBelongsToTarget\(target, element\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(declaration, 'target membership helper must remain available for focused verification');
  const belongs = Function(`${declaration.replace('export ', '')}; return locationElementBelongsToTarget;`)();

  const widgetElement = { closest: (selector) => selector.includes('.design-review-panel') ? {} : null };
  const appElement = { closest: () => null };
  const launcherElement = { closest: (selector) => selector.includes('.design-review-launcher') ? {} : null };

  assert.equal(belongs('widget', widgetElement), true);
  assert.equal(belongs('widget', appElement), false);
  assert.equal(belongs('site', appElement), true);
  assert.equal(belongs('site', widgetElement), false);
  assert.equal(belongs('site', launcherElement), false);

  const typography = await read('../src/features/typography.js');
  const color = await read('../src/features/color.js');
  for (const source of [typography, color]) {
    assert.match(source, /locationElementBelongsToTarget\(activeTarget, element\)/);
    assert.match(source, /activeTarget === 'widget'[\s\S]*\? ui\.panel/);
    assert.match(source, /setHighlightActive\(active\)/);
  }
});
