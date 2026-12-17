// Day 17: Break countdown
(function () {
  'use strict';

  const SECOND = 1000;
  const MINUTE = 60 * SECOND;
  const MESSAGE = 'The Christmas break has started!';

  const start = document.querySelector('[data-break-start]');
  const left = document.querySelector('[data-left]');
  const leftTime = document.querySelector('[data-left-time]');
  const control = document.querySelector('[data-seconds-control]');
  const secondsSwitch = document.querySelector('[data-seconds]');
  const status = document.querySelector('[data-status]');

  const target = new Date(start.dateTime).getTime();
  const list = new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let timer;

  function unit(count, word) {
    return count + ' ' + word + (count === 1 ? '' : 's');
  }

  function render(totalSeconds, withSeconds) {
    const units = [
      [Math.floor(totalSeconds / 86400), 'day'],
      [Math.floor((totalSeconds % 86400) / 3600), 'hour'],
      [Math.floor((totalSeconds % 3600) / 60), 'minute']
    ];
    if (withSeconds) units.push([totalSeconds % 60, 'second']);

    const first = units.findIndex(([count]) => count > 0);
    const parts = units.slice(first).map(([count, word]) => unit(count, word));
    leftTime.textContent = list.format(parts);
  }

  function tick() {
    clearTimeout(timer);
    const remaining = target - Date.now();

    if (remaining <= 0) {
      left.hidden = true;
      control.hidden = true;
      status.textContent = MESSAGE;
      document.removeEventListener('visibilitychange', onVisible);
      reducedMotion.removeEventListener('change', followMotionPreference);
      return;
    }

    const withSeconds = secondsSwitch.checked;
    const step = withSeconds ? SECOND : MINUTE;
    render(Math.ceil(remaining / step) * (step / SECOND), withSeconds);
    left.hidden = false;
    control.hidden = false;
    timer = setTimeout(tick, (remaining % step || step) + 50);
  }

  function onVisible() {
    if (document.visibilityState === 'visible') tick();
  }

  function followMotionPreference() {
    secondsSwitch.checked = !reducedMotion.matches;
    tick();
  }

  secondsSwitch.addEventListener('change', tick);
  reducedMotion.addEventListener('change', followMotionPreference);
  document.addEventListener('visibilitychange', onVisible);
  followMotionPreference();
})();
