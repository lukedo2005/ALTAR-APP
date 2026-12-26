// The five-item ranking list: drag a card, or tap a card and then tap the spot
// where it should go. `order` is an array of item indexes, best first.

export function rankList({ items, order, cardHtml, onChange }) {
  const root = document.createElement('div');
  root.className = 'rank';
  root.innerHTML = `
    <ol class="rank-numbers" aria-hidden="true">${order.map((_, i) => `<li>${i + 1}</li>`).join('')}</ol>
    <div class="rank-cards"></div>`;
  const list = root.querySelector('.rank-cards');

  let picked = null; // item index chosen by tapping
  let drag = null;

  const cards = items.map((item, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'thing drag';
    card.dataset.item = index;
    card.style.setProperty('--c', item.color);
    card.innerHTML = `${cardHtml(item)}<span class="grip" aria-hidden="true">⠿</span>`;
    card.addEventListener('pointerdown', down);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', cancel);
    card.addEventListener('click', (e) => e.detail === 0 && tap(index)); // keyboard
    return card;
  });

  function paint() {
    order.forEach((item, position) => {
      const card = cards[item];
      card.style.transform = '';
      card.classList.toggle('picked', item === picked);
      card.setAttribute('aria-label', `${position + 1}: ${items[item].text}`);
      if (list.children[position] !== card) list.insertBefore(card, list.children[position] ?? null);
    });
  }

  function moveTo(item, position) {
    order.splice(order.indexOf(item), 1);
    order.splice(position, 0, item);
    onChange(order);
  }

  function tap(item) {
    if (picked === null) picked = item;
    else {
      if (picked !== item) moveTo(picked, order.indexOf(item));
      picked = null;
    }
    paint();
  }

  // Tapping a big number also places the picked card there.
  root.querySelectorAll('.rank-numbers li').forEach((li, position) => {
    li.addEventListener('click', () => {
      if (picked === null) return;
      moveTo(picked, position);
      picked = null;
      paint();
    });
  });

  function down(e) {
    if (drag || e.button > 0) return;
    const card = e.currentTarget;
    const item = Number(card.dataset.item);
    const from = order.indexOf(item);
    const pitch = list.children[1].offsetTop - list.children[0].offsetTop;
    drag = { card, item, from, to: from, pitch, y: e.clientY, id: e.pointerId, moving: false };
    card.setPointerCapture(e.pointerId);
  }

  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y;
    if (!drag.moving && Math.abs(dy) < 8) return;
    drag.moving = true;
    picked = null;
    cards.forEach((c) => c.classList.remove('picked'));
    drag.card.classList.add('dragging');
    drag.card.style.transform = `translateY(${dy}px) scale(1.04)`;
    drag.to = Math.max(0, Math.min(order.length - 1, drag.from + Math.round(dy / drag.pitch)));
    // Slide the other cards out of the way.
    order.forEach((item, position) => {
      if (item === drag.item) return;
      let shift = 0;
      if (position > drag.from && position <= drag.to) shift = -drag.pitch;
      if (position < drag.from && position >= drag.to) shift = drag.pitch;
      cards[item].style.transform = shift ? `translateY(${shift}px)` : '';
    });
  }

  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { card, item, to, moving } = drag;
    drag = null;
    card.classList.remove('dragging');
    if (!moving) return tap(item);
    list.classList.add('settling'); // no slide animation while the DOM reorders
    moveTo(item, to);
    paint();
    requestAnimationFrame(() => list.classList.remove('settling'));
  }

  function cancel() {
    drag?.card.classList.remove('dragging');
    drag = null;
    paint();
  }

  paint();
  return root;
}
