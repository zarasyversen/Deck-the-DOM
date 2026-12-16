// Day 16: Gift reveal
(function () {
  'use strict';

  const gifts = document.querySelector('[data-gifts]');
  const dialogs = document.querySelectorAll('[data-gift-dialog]');
  let opener = null;

  gifts.addEventListener('click', (event) => {
    const button = event.target.closest('[data-gift-open]');
    if (!button) return;

    const dialog = document.querySelector('[data-gift-dialog="' + button.dataset.giftOpen + '"]');
    opener = button;
    dialog.showModal();
    dialog.focus();
    dialog.scrollTop = 0;
  });

  dialogs.forEach((dialog) => {
    dialog.addEventListener('close', () => {
      if (opener) opener.focus();
      opener = null;
    });
  });

  gifts.hidden = false;
})();
