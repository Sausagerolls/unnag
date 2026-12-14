(async () => {
  const settings = await loadSettings();
  for (const input of document.querySelectorAll('input')) {
    input.checked = settings[input.name];
    input.addEventListener('change', () => browser.storage.local.set({ [input.name]: input.checked }));
  }
})();
