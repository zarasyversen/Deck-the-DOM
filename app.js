// Hub: progressive enhancement only. The calendar works fine without this.
// It finds today's door and adds a visible "Today" badge. The badge is real
// text, so screen readers hear it too. If the door is a link, the badge goes
// inside it and becomes part of the link name.
(function markToday() {
  'use strict';

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const calendar = document.querySelector('[data-calendar]');
  const time = calendar.querySelector(`time[datetime="${today}"]`);
  if (!time) return;

  const door = time.closest('li');
  const inner = time.parentElement;

  const badge = document.createElement('span');
  badge.className = 'door__today';
  badge.textContent = 'Today';

  door.classList.add('is-today');
  inner.append(' ', badge);
})();
