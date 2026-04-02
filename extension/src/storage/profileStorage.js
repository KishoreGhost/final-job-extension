/**
 * Chrome Storage abstraction — profile & Q&A persistence for the extension.
 * Mirrors the web app's IndexedDB data structure.
 */

export const StorageKeys = {
  PROFILE:    'jfp_profile',
  EXPERIENCE: 'jfp_experience',
  EDUCATION:  'jfp_education',
  SKILLS:     'jfp_skills',
  QA_PAIRS:   'jfp_qa_pairs',
  SETTINGS:   'jfp_settings',
  HISTORY:    'jfp_fill_history',
};

// ── Read/Write helpers ──────────────────────────────────────────
export async function get(key) {
  return new Promise((resolve) => {
    chrome.storage.local.get([key], (result) => resolve(result[key] ?? null));
  });
}

export async function set(key, value) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
}

export async function getAll() {
  const keys = Object.values(StorageKeys);
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, resolve);
  });
}

// ── Profile helpers ─────────────────────────────────────────────
export async function getProfile() {
  return (await get(StorageKeys.PROFILE)) || {};
}

export async function getQAPairs() {
  return (await get(StorageKeys.QA_PAIRS)) || [];
}

export async function getSkills() {
  return (await get(StorageKeys.SKILLS)) || [];
}

export async function getSettings() {
  return (await get(StorageKeys.SETTINGS)) || {
    autofillEnabled: true,
    showFloatingButton: true,
    fillDelay: 50,
    confidenceThreshold: 0.5,
  };
}

// ── Import from web app JSON export ────────────────────────────
export async function importFromWebApp(json) {
  const data = typeof json === 'string' ? JSON.parse(json) : json;

  const ops = [];

  if (data.profile)    ops.push(set(StorageKeys.PROFILE,    data.profile));
  if (data.experience) ops.push(set(StorageKeys.EXPERIENCE, data.experience));
  if (data.education)  ops.push(set(StorageKeys.EDUCATION,  data.education));
  if (data.skills)     ops.push(set(StorageKeys.SKILLS,     data.skills));
  if (data.qa_pairs)   ops.push(set(StorageKeys.QA_PAIRS,   data.qa_pairs));

  await Promise.all(ops);
  return true;
}

// ── Fill history ────────────────────────────────────────────────
export async function appendHistory(entry) {
  const history = (await get(StorageKeys.HISTORY)) || [];
  history.unshift({ ...entry, timestamp: Date.now() });
  if (history.length > 100) history.splice(100);
  await set(StorageKeys.HISTORY, history);
}
