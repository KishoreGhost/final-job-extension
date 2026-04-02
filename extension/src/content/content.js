/**
 * Content Script — runs on job application pages.
 * Listens for messages from popup and triggers autofill.
 */
import { getVisibleFields }  from './formDetector.js';
import { matchAllFields }    from '../engine/matchEngine.js';
import { fillAllFields }     from './formFiller.js';

// ── State ───────────────────────────────────────────────────────
let profile  = null;
let qaPairs  = [];
let settings = { autofillEnabled: true, fillDelay: 50, confidenceThreshold: 0.5 };
let lastScan = null;

// ── Load profile from extension storage ────────────────────────
async function loadProfileData() {
  const data = await chrome.storage.local.get([
    'jfp_profile', 'jfp_qa_pairs', 'jfp_settings'
  ]);
  profile  = data.jfp_profile  || null;
  qaPairs  = data.jfp_qa_pairs || [];
  settings = data.jfp_settings || settings;
}

// ── Scan page for fields ────────────────────────────────────────
function scanPage() {
  const fields = getVisibleFields();
  if (!profile) return { fields: [], hasProfile: false };

  const matched = matchAllFields(fields, profile, qaPairs);
  lastScan = matched;

  const summary = matched.map(f => ({
    label:      f.label || f.name || f.placeholder || 'Unknown',
    type:       f.type,
    hasMatch:   Boolean(f.match?.value),
    confidence: f.match?.confidence || 0,
    source:     f.match?.source || 'none',
    value:      f.match?.value ? f.match.value.slice(0, 40) : null,
  }));

  return {
    hasProfile:  true,
    totalFields: fields.length,
    matchedCount: matched.filter(f => f.match?.value).length,
    fields: summary,
  };
}

// ── Fill all matched fields ─────────────────────────────────────
async function autofill() {
  if (!profile) {
    return { success: false, error: 'No profile loaded. Import your profile in the extension options.' };
  }

  await loadProfileData(); // refresh before fill
  const fields  = getVisibleFields();
  const matched = matchAllFields(fields, profile, qaPairs);

  const result = fillAllFields(matched, {
    minConfidence: settings.confidenceThreshold || 0.5,
    delay:         settings.fillDelay || 50,
    highlight:     true,
  });

  // Save to history
  chrome.storage.local.get(['jfp_fill_history'], (data) => {
    const history = data.jfp_fill_history || [];
    history.unshift({
      url:       location.href,
      host:      location.hostname,
      timestamp: Date.now(),
      filled:    result.filled,
      skipped:   result.skipped,
    });
    chrome.storage.local.set({ jfp_fill_history: history.slice(0, 100) });
  });

  return { success: true, ...result };
}

// ── Message Listener ────────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    try {
      switch (message.action) {
        case 'PING':
          sendResponse({ alive: true, url: location.href });
          break;

        case 'SCAN':
          await loadProfileData();
          sendResponse(scanPage());
          break;

        case 'AUTOFILL':
          sendResponse(await autofill());
          break;

        default:
          sendResponse({ error: 'Unknown action' });
      }
    } catch (err) {
      sendResponse({ error: err.message });
    }
  })();
  return true; // keep channel open
});

// ── Floating Button ─────────────────────────────────────────────
function injectFloatingButton() {
  if (document.getElementById('jfp-float-btn')) return;

  const btn = document.createElement('button');
  btn.id = 'jfp-float-btn';
  btn.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
      <polyline points="14 2 14 8 20 8"/>
      <path d="M8 13h8M8 17h5"/>
    </svg>
    <span>Autofill</span>
  `;
  btn.style.cssText = `
    position: fixed; bottom: 24px; right: 24px; z-index: 2147483647;
    display: flex; align-items: center; gap: 8px;
    padding: 10px 18px; border-radius: 9999px;
    background: #6366F1; color: white; border: none;
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;
    font-size: 14px; font-weight: 600; cursor: pointer;
    box-shadow: 0 4px 20px rgba(99,102,241,0.5);
    transition: all 0.2s ease; letter-spacing: -0.01em;
  `;
  btn.onmouseenter = () => {
    btn.style.transform = 'translateY(-2px)';
    btn.style.boxShadow = '0 8px 30px rgba(99,102,241,0.6)';
  };
  btn.onmouseleave = () => {
    btn.style.transform = '';
    btn.style.boxShadow = '0 4px 20px rgba(99,102,241,0.5)';
  };
  btn.onclick = async () => {
    btn.innerHTML = `<span>Filling…</span>`;
    btn.style.opacity = '0.8';
    const result = await autofill();
    btn.innerHTML = result.success
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> <span>Filled ${result.filled} fields</span>`
      : `<span>❌ ${result.error?.slice(0, 25) || 'Failed'}</span>`;
    btn.style.opacity = '1';
    setTimeout(() => {
      btn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
          <polyline points="14 2 14 8 20 8"/>
          <path d="M8 13h8M8 17h5"/>
        </svg>
        <span>Autofill</span>`;
    }, 3000);
  };

  document.body.appendChild(btn);
}

// ── Init ────────────────────────────────────────────────────────
(async () => {
  await loadProfileData();

  // Only show floating button if profile is loaded and it's a job page
  if (profile && settings.showFloatingButton !== false) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectFloatingButton);
    } else {
      injectFloatingButton();
    }
  }
})();
