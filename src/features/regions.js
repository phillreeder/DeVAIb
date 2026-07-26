import {
  COLOR_SCOPE_ACTIVE_ATTRIBUTE, REGION_SELECTOR, SELECTED_CLASS, STYLE_SCOPE_ACTIVE_ATTRIBUTE,
  TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE, colorController, escapeRegExp, isVisible, normalizeLabel,
  safeStorageSet, styleController, tagForLabel, typographyController
} from '../runtime/shared.js';

export function labelForRegion(region) {
  return normalizeLabel(region?.dataset.designLabel || region?.dataset.designRegion);
}

export function findRegionByTag(rawTag) {
  const normalizedTag = rawTag.trim().toUpperCase();
  return [...document.querySelectorAll(REGION_SELECTOR)]
    .filter(isVisible)
    .find((region) => tagForLabel(labelForRegion(region)) === normalizedTag) || null;
}

export function clearRegionSelection(notifyTypography = true) {
  document.querySelectorAll(`${REGION_SELECTOR}.${SELECTED_CLASS}`).forEach((region) => region.classList.remove(SELECTED_CLASS));
  document.querySelectorAll(`[${TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE}]`).forEach((region) => region.removeAttribute(TYPOGRAPHY_SCOPE_ACTIVE_ATTRIBUTE));
  document.querySelectorAll(`[${COLOR_SCOPE_ACTIVE_ATTRIBUTE}]`).forEach((region) => region.removeAttribute(COLOR_SCOPE_ACTIVE_ATTRIBUTE));
  document.querySelectorAll(`[${STYLE_SCOPE_ACTIVE_ATTRIBUTE}]`).forEach((region) => region.removeAttribute(STYLE_SCOPE_ACTIVE_ATTRIBUTE));
  if (notifyTypography) {
    typographyController?.setSelectedRegion(null);
    colorController?.setSelectedRegion(null);
    styleController?.setSelectedRegion(null);
  }
}

export function selectRegion(region, scrollIntoView = false) {
  if (!region) return;
  clearRegionSelection(false);
  region.classList.add(SELECTED_CLASS);
  typographyController?.setSelectedRegion(region);
  colorController?.setSelectedRegion(region);
  styleController?.setSelectedRegion(region);
  if (scrollIntoView) {
    region.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
}

export function nextTagBoundary(value, fromIndex) {
  const tagLine = /^\[[^\]\r\n]+\][ \t]*$/gm;
  tagLine.lastIndex = fromIndex;
  const next = tagLine.exec(value);
  return next ? next.index : value.length;
}

export function insertRegionTag(editor, label) {
  const tag = tagForLabel(label);
  const value = editor.value;
  const matchingTag = new RegExp(`^${escapeRegExp(tag)}[ \\t]*$`, 'gm');
  const matches = [...value.matchAll(matchingTag)];
  let insertionPoint;

  if (matches.length) {
    const last = matches[matches.length - 1];
    insertionPoint = nextTagBoundary(value, last.index + last[0].length);
  } else {
    insertionPoint = value.length;
  }

  const before = value.slice(0, insertionPoint);
  const after = value.slice(insertionPoint);
  const needsLeadingBreak = before.length > 0 && !before.endsWith('\n\n');
  const insertion = `${needsLeadingBreak ? (before.endsWith('\n') ? '\n' : '\n\n') : ''}${tag}\n`;
  const needsTrailingBreak = after.length > 0 && !after.startsWith('\n');

  editor.value = `${before}${insertion}${needsTrailingBreak ? '\n' : ''}${after}`;
  const caret = before.length + insertion.length;
  editor.focus();
  editor.setSelectionRange(caret, caret);
  editor.dispatchEvent(new Event('input', { bubbles: true }));
  return tag;
}

export function selectedTag(editor) {
  const selected = editor.value.slice(editor.selectionStart, editor.selectionEnd).trim();
  const selectedMatch = selected.match(/\[[^\]\r\n]+\]/);
  if (selectedMatch) return selectedMatch[0].toUpperCase();

  const lineStart = editor.value.lastIndexOf('\n', Math.max(0, editor.selectionStart - 1)) + 1;
  const lineEndCandidate = editor.value.indexOf('\n', editor.selectionStart);
  const lineEnd = lineEndCandidate === -1 ? editor.value.length : lineEndCandidate;
  const line = editor.value.slice(lineStart, lineEnd).trim();
  return /^\[[^\]\r\n]+\]$/.test(line) ? line.toUpperCase() : null;
}

export function copyText(editor, status) {
  const text = editor.value;
  const fallback = () => {
    editor.focus();
    editor.select();
    const copied = document.execCommand('copy');
    editor.setSelectionRange(text.length, text.length);
    if (!copied) throw new Error('Copy command was rejected');
  };

  const promise = navigator.clipboard?.writeText ? navigator.clipboard.writeText(text) : Promise.resolve().then(fallback);
  promise.then(() => {
    status.textContent = text ? 'Copied all design feedback' : 'Copied empty editor';
  }).catch(() => {
    try {
      fallback();
      status.textContent = 'Copied all design feedback';
    } catch {
      status.textContent = 'Clipboard unavailable - select and copy manually';
    }
  });
}


