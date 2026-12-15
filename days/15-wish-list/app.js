// Day 15: Wish list
(function () {
  'use strict';

  const form = document.querySelector('[data-wish-form]');
  const input = form.querySelector('[data-wish-input]');
  const error = form.querySelector('[data-wish-error]');
  const heading = document.querySelector('[data-wish-heading]');
  const list = document.querySelector('[data-wish-list]');
  const status = document.querySelector('[data-wish-status]');

  function wishItems() {
    return Array.from(list.querySelectorAll('[data-wish]'));
  }

  function wishCount(n) {
    return n === 1 ? '1 wish' : n + ' wishes';
  }

  function addRemoveButton(item) {
    const name = item.querySelector('[data-wish-text]').textContent;
    const button = document.createElement('button');
    const hiddenName = document.createElement('span');
    button.type = 'button';
    button.className = 'wish__remove';
    button.dataset.remove = '';
    hiddenName.className = 'visually-hidden';
    hiddenName.textContent = ' ' + name;
    button.append('Remove', hiddenName);
    item.append(button);
  }

  function setError(message) {
    error.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    input.focus();

    if (!text) {
      status.textContent = '';
      setError('Write a wish first.');
      return;
    }

    const item = document.createElement('li');
    const label = document.createElement('span');
    item.className = 'wish wish--new';
    item.dataset.wish = '';
    label.className = 'wish__text';
    label.dataset.wishText = '';
    label.textContent = text;
    item.append(label);
    addRemoveButton(item);
    list.append(item);

    input.value = '';
    setError('');
    status.textContent = 'Added ' + text + '. You have ' + wishCount(wishItems().length) + '.';
  });

  input.addEventListener('input', () => {
    if (error.textContent) setError('');
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;

    const item = button.closest('[data-wish]');
    const items = wishItems();
    const index = items.indexOf(item);
    const neighbour = items[index + 1] || items[index - 1];
    const text = item.querySelector('[data-wish-text]').textContent;

    item.remove();
    if (neighbour) {
      neighbour.querySelector('[data-remove]').focus();
    } else {
      heading.focus();
    }

    const left = wishItems().length;
    status.textContent = left
      ? 'Removed ' + text + '. ' + wishCount(left) + ' left.'
      : 'Removed ' + text + '. Your wish list is empty.';
  });

  wishItems().forEach(addRemoveButton);
  form.hidden = false;
})();
