// Day 07: Gingerbread toggletip
(function () {
  'use strict';

  const wrap = document.querySelector('[data-tooltip]');
  const button = wrap.querySelector('button');

  button.addEventListener('click', () => window.print());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && wrap.matches(':hover, :has(:focus-visible)')) {
      wrap.classList.add('is-dismissed');
    }
  });

  wrap.addEventListener('pointerleave', () => {
    if (!wrap.matches(':has(:focus-visible)')) wrap.classList.remove('is-dismissed');
  });

  wrap.addEventListener('focusout', () => {
    if (!wrap.matches(':hover')) wrap.classList.remove('is-dismissed');
  });
})();
