// Day 14: Christmas menu
(function () {
  'use strict';

  const tablist = document.querySelector('[data-tablist]');
  const tabs = Array.from(tablist.querySelectorAll('[data-tab]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function select(newTab, moveFocus) {
    tabs.forEach((tab, i) => {
      const selected = tab === newTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (moveFocus) newTab.focus();
  }

  tablist.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-tab]');
    if (tab) select(tab, false);
  });

  tablist.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = tabs.indexOf(event.target.closest('[data-tab]'));
    if (index === -1) return;

    let next;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'ArrowLeft':  next = (index - 1 + tabs.length) % tabs.length; break;
      case 'Home':       next = 0; break;
      case 'End':        next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(tabs[next], true);
  });

  select(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0], false);
  tablist.hidden = false;
})();
