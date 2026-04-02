/**
 * Form Detector — Scans the DOM to find all fillable form fields.
 * Returns a normalized list of field descriptors.
 */

const SKIP_TYPES = new Set(['submit', 'button', 'reset', 'image', 'file', 'hidden', 'color']);
const SKIP_NAMES = /captcha|csrf|token|password|pass|pwd|recaptcha|honeypot/i;

/**
 * Extract a human-readable label for a form element.
 */
function getLabel(el) {
  // 1. aria-label / aria-labelledby
  if (el.getAttribute('aria-label')) return el.getAttribute('aria-label');
  const lblId = el.getAttribute('aria-labelledby');
  if (lblId) {
    const lblEl = document.getElementById(lblId);
    if (lblEl) return lblEl.textContent.trim();
  }

  // 2. <label for="...">
  if (el.id) {
    const forLabel = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (forLabel) return forLabel.textContent.trim();
  }

  // 3. Wrapping <label>
  const closestLabel = el.closest('label');
  if (closestLabel) {
    return closestLabel.cloneNode(true).querySelector('input,select,textarea')
      ? closestLabel.textContent.replace(el.value, '').trim()
      : closestLabel.textContent.trim();
  }

  // 4. Preceding sibling / parent label-like elements
  const prev = el.previousElementSibling;
  if (prev && /^(label|span|div|p)$/i.test(prev.tagName)) {
    const text = prev.textContent.trim();
    if (text.length > 0 && text.length < 80) return text;
  }

  // 5. Placeholder / name / id as fallback
  return el.placeholder || el.name || el.id || '';
}

/**
 * Detect all fillable fields on the current page.
 * @returns {Array} - normalized field descriptors
 */
export function detectFields() {
  const fields = [];
  const seen   = new Set();

  const elements = document.querySelectorAll('input, textarea, select');

  for (const el of elements) {
    const type = (el.type || 'text').toLowerCase();
    if (SKIP_TYPES.has(type)) continue;
    if (SKIP_NAMES.test(el.name || '')) continue;

    // Skip invisible
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;

    // Dedup by name+id
    const key = `${el.tagName}:${el.name}:${el.id}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const label       = getLabel(el);
    const placeholder = el.placeholder || '';
    const name        = el.name  || '';
    const id          = el.id    || '';
    const tagName     = el.tagName.toLowerCase();
    const rect        = el.getBoundingClientRect();

    // Get select options
    let options = [];
    if (tagName === 'select') {
      options = Array.from(el.options).map(o => ({ value: o.value, label: o.text }));
    }

    fields.push({
      el,
      type,
      tagName,
      label,
      placeholder,
      name,
      id,
      options,
      visible: rect.width > 0 && rect.height > 0,
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
    });
  }

  return fields;
}

/**
 * Filter to only visible, on-screen fields.
 */
export function getVisibleFields() {
  return detectFields().filter(f => f.visible);
}
