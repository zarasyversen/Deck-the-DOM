// Day 02: Cookie match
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
