// Day 02: Cookie match
// A classic deferred script, not an ES module, so this works from file://.
(function () {
  'use strict';

  const toggles = document.querySelectorAll('[data-toggle-button]');

  toggles.forEach((button) => {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', String(!pressed));
    });
  });
})();
