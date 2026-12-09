// Day 08: Cookie oven
(function () {
  'use strict';

  const DURATION = 12000;
  const MILESTONES = {
    0: 'Baking started. The kitchen smells lovely.',
    50: 'Halfway there.',
    90: 'Almost ready.',
    100: 'Your cookies are ready!'
  };

  const kitchen = document.querySelector('[data-kitchen]');
  const progress = kitchen.querySelector('[data-bake-progress]');
  const percent = kitchen.querySelector('[data-percent]');
  const status = kitchen.querySelector('[data-status]');
  const bakeButton = kitchen.querySelector('[data-bake-button]');
  const pauseButton = kitchen.querySelector('[data-pause-button]');

  let timer = null;

  const isDisabled = (button) => button.getAttribute('aria-disabled') === 'true';
  const setDisabled = (button, disabled) => button.setAttribute('aria-disabled', String(disabled));

  function setProgress(value) {
    progress.value = value;
    percent.textContent = value + '%';
    kitchen.style.setProperty('--progress', value / 100);
    if (value in MILESTONES) status.textContent = MILESTONES[value];
  }

  function start() {
    timer = setInterval(tick, DURATION / 100);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  function tick() {
    const next = progress.value + 1;
    setProgress(next);
    if (next >= 100) finish();
  }

  function finish() {
    stop();
    setDisabled(bakeButton, false);
    setDisabled(pauseButton, true);
    pauseButton.setAttribute('aria-pressed', 'false');
  }

  bakeButton.addEventListener('click', () => {
    if (isDisabled(bakeButton)) return;
    setDisabled(bakeButton, true);
    setDisabled(pauseButton, false);
    setProgress(0);
    start();
  });

  pauseButton.addEventListener('click', () => {
    if (isDisabled(pauseButton)) return;
    const wasPaused = pauseButton.getAttribute('aria-pressed') === 'true';
    pauseButton.setAttribute('aria-pressed', String(!wasPaused));
    if (wasPaused) start();
    else stop();
  });
})();
