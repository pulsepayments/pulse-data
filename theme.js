// Runs before first paint: applies a saved theme choice. With none saved, the CSS follows the device.
(() => {
  'use strict';
  try {
    const t = localStorage.getItem('pulse-theme');
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  } catch (e) { /* storage blocked: follow the device */ }
})();
