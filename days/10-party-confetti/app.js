// Day 10: Party confetti
(function () {
  'use strict';

  const PIECES = 30;
  const MAX_PIECES = 120;
  const COLORS = 5;
  const MESSAGES = ['Hooray!', 'Woohoo!', 'Party time!'];

  const button = document.querySelector('[data-confetti-button]');
  const layer = document.querySelector('[data-confetti-layer]');
  const status = document.querySelector('[data-status]');

  let bursts = 0;

  const random = (min, max) => min + Math.random() * (max - min);

  function makePiece(originX, originY, index) {
    const piece = document.createElement('span');
    piece.className = index % 3 === 0 ? 'confetti__piece confetti__piece--round' : 'confetti__piece';
    piece.style.setProperty('--piece-color', 'var(--color-confetti-' + (index % COLORS + 1) + ')');
    piece.style.setProperty('--origin-x', originX + 'px');
    piece.style.setProperty('--origin-y', originY + 'px');

    const angle = random(-0.85 * Math.PI, -0.15 * Math.PI);
    const distance = random(70, 140);
    piece.style.setProperty('--dx', (Math.cos(angle) * distance).toFixed(1) + 'px');
    piece.style.setProperty('--dy', (Math.sin(angle) * distance).toFixed(1) + 'px');
    piece.style.setProperty('--spin', Math.round(random(-540, 540)) + 'deg');
    piece.style.setProperty('--delay', Math.round(random(0, 120)) + 'ms');
    return piece;
  }

  function burst() {
    const originX = button.offsetLeft + button.offsetWidth / 2;
    const originY = button.offsetTop + button.offsetHeight / 2;
    for (let i = 0; i < PIECES; i++) layer.append(makePiece(originX, originY, i));
    while (layer.childElementCount > MAX_PIECES) layer.firstElementChild.remove();
    status.textContent = MESSAGES[bursts++ % MESSAGES.length];
  }

  button.addEventListener('click', burst);
  layer.addEventListener('animationend', (event) => event.target.remove());
})();
