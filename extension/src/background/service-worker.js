/**
 * Background Service Worker (MV3)
 * Handles installation, storage sync, and message routing.
 */

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') {
    // Set default settings on first install
    chrome.storage.local.set({
      jfp_settings: {
        autofillEnabled:    true,
        showFloatingButton: true,
        fillDelay:          50,
        confidenceThreshold: 0.5,
      },
    });

    // Open options page on first install to guide user
    chrome.runtime.openOptionsPage();
  }
});

// ── Context Menu ────────────────────────────────────────────────
chrome.contextMenus?.create({
  id:       'jfp-autofill',
  title:    'JobFill Pro — Autofill this form',
  contexts: ['page', 'editable'],
});

chrome.contextMenus?.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'jfp-autofill') {
    chrome.tabs.sendMessage(tab.id, { action: 'AUTOFILL' });
  }
});

// ── Message Routing ─────────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'GET_ACTIVE_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      sendResponse({ tab: tabs[0] });
    });
    return true;
  }
});
