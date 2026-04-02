/**
 * Fuzzy Engine — Tier 3 matching
 * Uses Fuse.js to fuzzy-match field text against Q&A questions.
 */
import Fuse from 'fuse.js';

let fuseInstance = null;
let lastQAHash   = null;

function getFuse(qaPairs) {
  const hash = qaPairs.map(p => p.id || p.question).join('|');
  if (!fuseInstance || hash !== lastQAHash) {
    fuseInstance = new Fuse(qaPairs, {
      keys: [
        { name: 'question', weight: 0.7 },
        { name: 'keywords', weight: 0.2 },
        { name: 'answer',   weight: 0.1 },
      ],
      threshold:           0.45,   // 0 = exact, 1 = match all
      includeScore:        true,
      ignoreLocation:      true,
      minMatchCharLength:  3,
    });
    lastQAHash = hash;
  }
  return fuseInstance;
}

/**
 * Fuzzy match field text against Q&A pairs.
 * @returns {{ value: string|null, confidence: number, source: string, question: string }}
 */
export function fuzzyEngineMatch(field, qaPairs = []) {
  if (!qaPairs.length) return { value: null, confidence: 0, source: 'fuzzy' };

  const queryText = [field.label, field.name, field.placeholder]
    .filter(Boolean).join(' ').trim();

  if (!queryText || queryText.length < 3) {
    return { value: null, confidence: 0, source: 'fuzzy' };
  }

  const fuse    = getFuse(qaPairs);
  const results = fuse.search(queryText, { limit: 1 });

  if (!results.length) return { value: null, confidence: 0, source: 'fuzzy' };

  const top        = results[0];
  // Fuse score: 0 = perfect, 1 = no match — invert to confidence
  const confidence = Math.max(0, 1 - (top.score || 0));

  if (confidence < 0.5) return { value: null, confidence, source: 'fuzzy' };

  return {
    value:      top.item.answer,
    confidence,
    source:     'fuzzy',
    question:   top.item.question,
    qaId:       top.item.id,
  };
}
