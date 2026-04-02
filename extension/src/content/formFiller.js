/**
 * Form Filler — fills detected form fields with matched values.
 * Uses native input value setter to trigger React/Vue/Angular change detection.
 */

const nativeInputValueSetter    = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,    'value')?.set;
const nativeTextareaValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
const nativeSelectValueSetter   = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,   'value')?.set;

/**
 * Dispatch both 'input' and 'change' events to trigger framework reactivity.
 */
function triggerEvents(el) {
  el.dispatchEvent(new Event('input',  { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  el.dispatchEvent(new Event('blur',   { bubbles: true }));
}

/**
 * Fill a single field element with a value.
 */
function fillField(el, value, delay = 0) {
  const fill = () => {
    const tag  = el.tagName.toLowerCase();
    const type = (el.type || '').toLowerCase();

    if (tag === 'select') {
      // Try exact match first, then case-insensitive, then partial
      const opt = Array.from(el.options).find(o =>
        o.value === value || o.text === value ||
        o.value.toLowerCase() === value.toLowerCase() ||
        o.text.toLowerCase().includes(value.toLowerCase()) ||
        value.toLowerCase().includes(o.value.toLowerCase())
      );
      if (opt) {
        if (nativeSelectValueSetter) {
          nativeSelectValueSetter.call(el, opt.value);
        } else {
          el.value = opt.value;
        }
        triggerEvents(el);
      }
      return;
    }

    if (type === 'checkbox' || type === 'radio') {
      const truthy = /^(yes|true|1|on|enabled)$/i.test(value);
      el.checked = truthy;
      triggerEvents(el);
      return;
    }

    if (tag === 'textarea') {
      if (nativeTextareaValueSetter) {
        nativeTextareaValueSetter.call(el, value);
      } else {
        el.value = value;
      }
      triggerEvents(el);
      return;
    }

    // Default: input
    if (nativeInputValueSetter) {
      nativeInputValueSetter.call(el, value);
    } else {
      el.value = value;
    }
    triggerEvents(el);
  };

  if (delay > 0) {
    setTimeout(fill, delay);
  } else {
    fill();
  }
}

/**
 * Highlight a filled field briefly.
 */
function highlightField(el) {
  const original = el.style.outline;
  el.style.outline = '2px solid #6366F1';
  el.style.outlineOffset = '2px';
  setTimeout(() => {
    el.style.outline = original;
    el.style.outlineOffset = '';
  }, 1200);
}

/**
 * Fill all matched fields.
 * @param {Array} matchedFields - fields with match results attached
 * @param {object} opts
 * @returns {{ filled: number, skipped: number, results: Array }}
 */
export function fillAllFields(matchedFields, opts = {}) {
  const { minConfidence = 0.5, delay = 50, highlight = true } = opts;

  let filled  = 0;
  let skipped = 0;
  const results = [];

  matchedFields.forEach((field, i) => {
    const { match } = field;

    if (!match?.value || match.confidence < minConfidence) {
      skipped++;
      results.push({ label: field.label, status: 'skipped', confidence: match?.confidence || 0 });
      return;
    }

    try {
      fillField(field.el, match.value, i * delay);
      if (highlight) setTimeout(() => highlightField(field.el), i * delay + 10);
      filled++;
      results.push({ label: field.label, value: match.value, confidence: match.confidence, source: match.source, status: 'filled' });
    } catch (err) {
      skipped++;
      results.push({ label: field.label, status: 'error', error: err.message });
    }
  });

  return { filled, skipped, results };
}
