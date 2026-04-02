/**
 * Export/Import utilities for syncing data between web app and Chrome Extension
 */

import db from './db';

// ---- EXPORT ----
export async function exportToExtensionFormat() {
  const [profile, experience, education, skills, qa_pairs] = await Promise.all([
    db.profile.toArray(),
    db.experience.toArray(),
    db.education.toArray(),
    db.skills.toArray(),
    db.qa_pairs.toArray(),
  ]);

  const profileData = profile.length ? profile[0] : {};

  // Read from localStorage (for Zustand persisted profile)
  let zustandProfile = {};
  try {
    const stored = localStorage.getItem('jobfill-profile');
    if (stored) zustandProfile = JSON.parse(stored).state?.profile || {};
  } catch {}

  const exportData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    profile: { ...zustandProfile, ...profileData },
    experience,
    education,
    skills,
    qa_pairs,
  };

  return exportData;
}

export function downloadExport(data, filename = 'jobfill-profile.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---- IMPORT ----
export async function importFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        await mergeImportedData(data);
        resolve(data);
      } catch (err) {
        reject(new Error('Invalid JSON file: ' + err.message));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

async function mergeImportedData(data) {
  // Merge experience
  if (data.experience?.length) {
    for (const exp of data.experience) {
      const { id, ...rest } = exp;
      await db.experience.add(rest);
    }
  }
  // Merge education
  if (data.education?.length) {
    for (const edu of data.education) {
      const { id, ...rest } = edu;
      await db.education.add(rest);
    }
  }
  // Merge skills
  if (data.skills?.length) {
    for (const skill of data.skills) {
      const { id, ...rest } = skill;
      await db.skills.add(rest);
    }
  }
  // Merge Q&A pairs (preserve existing)
  if (data.qa_pairs?.length) {
    const existing = await db.qa_pairs.toArray();
    const existingQuestions = new Set(existing.map(p => p.question.toLowerCase()));
    for (const pair of data.qa_pairs) {
      if (!existingQuestions.has(pair.question.toLowerCase())) {
        const { id, ...rest } = pair;
        await db.qa_pairs.add(rest);
      }
    }
  }
}

// Generate extension-importable data copy
export async function copyToClipboard() {
  const data = await exportToExtensionFormat();
  await navigator.clipboard.writeText(JSON.stringify(data));
  return true;
}
