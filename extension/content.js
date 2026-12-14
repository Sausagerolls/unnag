// Cleans up Reddit's phone site. Each feature has a switch in the popup.
//
// The "get the Reddit app to keep going" wall: Reddit inserts a <configured-xpromo-modal> element. It opens a bottom sheet
// (.configured-xpromo) and adds the class "rpl-scroll-lock" to <body>, which
// freezes the page.
(() => {
  'use strict';

  const HOST = 'configured-xpromo-modal';
  const SHEET = '.configured-xpromo';
  const SCROLL_LOCK = 'rpl-scroll-lock';
  const UNLOCK_WINDOW_MS = 3000;

  // Features that only need an element hidden.
  const HIDE = {
    hideOpenAppButton: '#xpromo-small-header, #open-app-header-cta',
    // Google's "Sign in with Google" popup. The normal Google button on the
    // login page uses a different frame, so it keeps working.
    hideGooglePopup:
      '#credential_picker_container, #credential_picker_iframe, ' +
      'iframe[src*="accounts.google.com/gsi/iframe/select"]',
  };

  let settings = null; // null until loaded
  const style = document.createElement('style');

  // Reddit uses the same scroll lock for the cookie banner, menus and other
  // dialogs. Only release it shortly after removing a wall, and never while
  // one of those is open.
  let unlockUntil = 0;

  // Adult-content prompts use the same element. They are left in place.
  // The JSON is parsed, not searched as text, because it can hold the post URL.
  function isAdultPrompt(host) {
    try {
      const tracking = JSON.parse(host.getAttribute('data-faceplate-tracking-context'));
      const labels = [tracking?.experience?.name, tracking?.action_info?.type];
      if (labels.some(Boolean)) return labels.some((label) => /nsfw/i.test(label ?? ''));
    } catch {
      // Unreadable tracking data: fall through to the visible text.
    }
    return /nsfw|mature|adult|18\+|over 18/i.test(host.textContent);
  }

  function otherDialogOpen() {
    return [...document.querySelectorAll('.rpl-dialog, .rpl-bottom-sheet, dialog[open]')].some(
      (el) =>
        el.matches('dialog[open]') ||
        el.shadowRoot?.querySelector('.dialog-open') ||
        el.querySelector('.dialog-open')
    );
  }

  function applyHiding() {
    style.textContent = Object.keys(HIDE)
      .filter((name) => settings[name])
      .map((name) => `${HIDE[name]} { display: none !important; }`)
      .join('\n');
  }

  function removeWalls() {
    const hosts = [...document.querySelectorAll(HOST)];
    const walls = hosts.filter((host) => !isAdultPrompt(host));
    // An open sheet can sit outside its host, so it cannot be told apart from
    // an adult prompt's sheet while one of those is on the page.
    if (walls.length === hosts.length) walls.push(...document.querySelectorAll(SHEET));

    if (walls.length) {
      for (const wall of walls) wall.remove();
      unlockUntil = Date.now() + UNLOCK_WINDOW_MS;
    }

    const body = document.body;
    if (Date.now() < unlockUntil && body?.classList.contains(SCROLL_LOCK) && !otherDialogOpen()) {
      body.classList.remove(SCROLL_LOCK);
    }
  }

  function clean() {
    if (!settings) return;
    if (!style.isConnected) document.documentElement?.append(style);
    if (settings.removeAppWall) removeWalls();
  }

  new MutationObserver(clean).observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });

  async function refresh() {
    settings = await loadSettings();
    applyHiding();
    clean();
  }

  browser.storage.onChanged.addListener(refresh);
  refresh();
})();
