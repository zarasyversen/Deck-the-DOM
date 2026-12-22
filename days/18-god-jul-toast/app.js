// Day 18: God jul toast
(function () {
  'use strict';

  const REPLACE_DELAY = 100;

  const greetings = document.querySelector('[data-greetings]');
  const message = document.querySelector('[data-toast-message]');
  const close = document.querySelector('[data-toast-close]');

  let sender = null;
  let pending;

  function greeting(name) {
    const swedish = document.createElement('span');
    swedish.lang = 'sv';
    swedish.textContent = 'God jul';

    const fragment = document.createDocumentFragment();
    fragment.append('Your ', swedish, ' is on its way to ' + name + '!');
    return fragment;
  }

  function hide() {
    clearTimeout(pending);
    message.replaceChildren();
    close.hidden = true;
  }

  function show(button) {
    sender = button;
    hide();
    pending = setTimeout(function () {
      message.replaceChildren(greeting(button.dataset.send));
      close.hidden = false;
    }, REPLACE_DELAY);
  }

  greetings.addEventListener('click', function (event) {
    const button = event.target.closest('[data-send]');
    if (button) show(button);
  });

  close.addEventListener('click', function () {
    hide();
    sender.focus();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || close.hidden) return;
    const focusWasOnClose = document.activeElement === close;
    hide();
    if (focusWasOnClose) sender.focus();
  });

  greetings.hidden = false;
})();
