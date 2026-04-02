/**
 * Match Engine — Orchestrates the 3-tier matching pipeline:
 *   Tier 1: Rule Engine (exact pattern → profile key)
 *   Tier 2: Keyword Engine (token overlap → Q&A)
 *   Tier 3: Fuzzy Engine (Fuse.js semantic → Q&A)
 */
import { ruleEngineMatch }   from './ruleEngine.js';
import { fuzzyEngineMatch }  from './fuzzyEngine.js';

/**
 * Keyword match (Tier 2) — lightweight inline implementation
 */
function keywordMatch(field, qaPairs) {
  const fieldText = [field.label, field.name, field.placeholder]
    .filter(Boolean).join(' ').toLowerCase();

  const fieldTokens = new Set(
    fieldText.split(/\W+/).filter(t => t.length > 2)
  );

  let best = null;
  let bestScore = 0;

  for (const pair of qaPairs) {
    const kwTokens = (pair.keywords || []).map(k => k.toLowerCase());
    const qTokens  = pair.question.toLowerCase().split(/\W+/).filter(t => t.length > 2);
    const allTokens = [...new Set([...kwTokens, ...qTokens])];

    let overlap = 0;
    for (const t of allTokens) {
      if (fieldTokens.has(t)) overlap++;
    }

    const score = allTokens.length > 0 ? overlap / Math.max(fieldTokens.size, allTokens.length) : 0;
    if (score > bestScore) { bestScore = score; best = pair; }
  }

  if (bestScore >= 0.25 && best) {
    return { value: best.answer, confidence: 0.5 + bestScore * 0.3, source: 'keyword', question: best.question, qaId: best.id };
  }
  return { value: null, confidence: 0, source: 'keyword' };
}

/**
 * Main match function — runs all tiers and returns best result.
 * @param {object} field - { label, name, placeholder, id, type }
 * @param {object} profile
 * @param {Array}  qaPairs
 * @returns {{ value: string|null, confidence: number, source: string }}
 */
export function matchField(field, profile, qaPairs) {
  // Tier 1: Rule engine
  const ruleResult = ruleEngineMatch(field, profile, qaPairs);
  if (ruleResult.confidence >= 0.9 && ruleResult.value) return ruleResult;

  // Tier 2: Keyword engine
  const kwResult = keywordMatch(field, qaPairs);
  if (kwResult.confidence >= 0.7 && kwResult.value) return kwResult;

  // Tier 3: Fuzzy engine
  const fuzzyResult = fuzzyEngineMatch(field, qaPairs);
  if (fuzzyResult.confidence >= 0.5 && fuzzyResult.value) return fuzzyResult;

  // Return best non-null result even if below threshold
  const candidates = [ruleResult, kwResult, fuzzyResult].filter(r => r.value);
  if (!candidates.length) return { value: null, confidence: 0, source: 'none' };
  return candidates.reduce((a, b) => a.confidence >= b.confidence ? a : b);
}

/**
 * Match all fields on a page.
 * @param {Array} fields   - detected form fields
 * @param {object} profile
 * @param {Array}  qaPairs
 * @returns {Array} - fields annotated with match results
 */
export function matchAllFields(fields, profile, qaPairs) {
  return fields.map(field => {
    const match = matchField(field, profile, qaPairs);
    return { ...field, match };
  });
}
