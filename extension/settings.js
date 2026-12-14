// Shared by content.js and popup.js. Every feature is on until it is turned off.
const DEFAULT_SETTINGS = {
  removeAppWall: true,
  hideOpenAppButton: true,
  hideGooglePopup: true,
};

async function loadSettings() {
  try {
    return await browser.storage.local.get(DEFAULT_SETTINGS);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
