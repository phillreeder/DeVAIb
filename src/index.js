import { configureDevAIb, inspectDevAIbConfiguration } from './config/registry.js';
import { isDevAIbMounted, mountDevAIb } from './runtime/devaib-runtime.js';
import { version } from './version.js';

export { version };
export function configure(options = {}) { configureDevAIb(options); return inspectDevAIbConfiguration(); }
export function mount(options = {}) { configureDevAIb(options); return mountDevAIb(); }
export function isMounted() { return isDevAIbMounted(); }
export function configuration() { return inspectDevAIbConfiguration(); }

const currentScript = document.currentScript;
const auto = currentScript?.dataset.devaibAuto !== 'false';
const siteId = currentScript?.dataset.devaibSite;
if (siteId) configureDevAIb({ siteId });
if (auto) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountDevAIb(), { once: true });
  else mountDevAIb();
}
