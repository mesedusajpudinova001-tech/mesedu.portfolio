'use strict';

(() => {
  const garments = [
    { id: 'white-longsleeve', length: .84, ratio: .70 },
    { id: 'chocolate-longsleeve', length: .84, ratio: .70 },
    { id: 'grey-coat', length: 1, ratio: .45 },
    { id: 'beige-coat', length: 1, ratio: .47 }
  ];
  const stage = document.querySelector('.rack-stage');
  const bar = stage.querySelector('.rack-bar');
  const holder = stage.querySelector('.rack-items');
  const panelProduct = document.querySelector('#rack-product');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = value => ((value % garments.length) + garments.length) % garments.length;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  let position = 0;
  let selected = 0;
  let frame = 0;
  let pointer = null;
  let suppressClickUntil = 0;
  let width = 0;
  let height = 0;
  let gap = 0;

  const pieces = garments.map(({ id }, index) => {
    const item = itemById.get(id);
    const anchor = document.createElement('div');
    anchor.className = 'rack-anchor';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rack-piece';
    button.tabIndex = -1;
    button.dataset.index = index;
    button.setAttribute('aria-label', item.name + ', ' + item.color);
    const image = new Image();
    image.src = 'assets/rail/' + id + '.webp?v=6';
    image.alt = '';
    image.draggable = false;
    button.append(image);
    anchor.append(button);
    holder.append(anchor);
    return { anchor, button };
  });

  function draw(swing = 0) {
    if (!width || !height) return;
    const mobile = width <= 700;
    const originX = width * (mobile ? .46 : .54);
    const originY = Math.max(34, height * (mobile ? .125 : .135));
    const slope = mobile ? .235 : Math.min(.17, height / width * .27);
    bar.style.top = (originY - (originX + width * .06) * slope) + 'px';
    bar.style.transform = 'rotate(' + Math.atan(slope) + 'rad)';
    pieces.forEach(({ anchor, button }, index) => {
      // The seam is outside the visible section of the rail at both ends.
      const distance = wrap(index - position + 1.15) - 1.15;
      const offset = distance >= 0
        ? gap * (1 - Math.exp(-.37 * distance)) / (1 - Math.exp(-.37))
        : gap * distance * 1.43;
      const depth = Math.max(0, distance);
      const opacity = distance < 0 ? clamp(1 + 1.13 * distance, 0, 1)
        : clamp((2.8 - distance) / .64, 0, 1);
      const { ratio, length } = garments[index];
      const fullHeight = Math.min(height * .815 * length, width * (mobile ? .87 : .40) / ratio);
      const size = distance < 0 ? 1 - distance * .055 : 1 / (1 + .26 * depth);
      const tilt = swing / (1 + Math.abs(distance) * .75);
      anchor.style.transform = 'translate3d(' + (originX + offset) + 'px,' + (originY + offset * slope - 1) + 'px,0)';
      anchor.style.opacity = opacity;
      anchor.style.zIndex = String(Math.round(100 - distance * 10));
      button.style.height = fullHeight + 'px';
      button.style.transform = 'translateX(-50%) rotate(' + tilt + 'deg) scale(' + size + ')';
      button.style.filter = 'brightness(' + (1 - .115 * Math.min(depth, 2.4)) + ')';
      button.style.visibility = opacity < .025 ? 'hidden' : 'visible';
      button.setAttribute('aria-hidden', opacity < .025 ? 'true' : 'false');
    });
  }

  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    // Match hanger spacing to garment height, including on wide, short screens.
    gap = Math.min(width * .29, height * .185);
    draw();
  }

  function caption() {
    const index = wrap(selected);
    const item = itemById.get(garments[index].id);
    const title = item.category === 'Пальто'
      ? (item.look === 'grey' ? 'Серое пальто' : 'Бежевое пальто') : item.name;
    document.querySelector('#rack-counter').textContent = String(index + 1).padStart(2, '0') + ' / 04';
    document.querySelector('#rack-tone').textContent = item.color;
    panelProduct.textContent = title;
    panelProduct.dataset.item = item.id;
    document.querySelector('#rack-add').dataset.item = item.id;
    panelProduct.setAttribute('aria-label', 'Открыть товар: ' + title);
  }

  function settle(target) {
    cancelAnimationFrame(frame);
    const from = position;
    const delta = target - from;
    selected = target;
    caption();
    if (reduced.matches || Math.abs(delta) < .001) {
      position = target;
      draw();
      return;
    }
    const start = performance.now();
    const duration = 590;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const travel = Math.min(1, t / .84);
      const ease = 1 - Math.pow(1 - travel, 3);
      position = from + delta * ease;
      const swing = 12 * clamp(delta, -1, 1) * Math.sin(t * Math.PI * 2.2) * Math.pow(1 - t, 1.28);
      draw(swing);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  document.querySelector('#rack-prev').addEventListener('click', () => settle(selected - 1));
  document.querySelector('#rack-next').addEventListener('click', () => settle(selected + 1));
  document.querySelector('#cover').addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    settle(selected + (event.key === 'ArrowRight' ? 1 : -1));
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position, dragging: false };
  });
  stage.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragging) {
      if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(dy)) return;
      pointer.dragging = true;
      pointer.start = position;
      cancelAnimationFrame(frame);
      stage.setPointerCapture(pointer.id);
      stage.classList.add('dragging');
    }
    position = pointer.start - clamp(dx / Math.max(90, gap), -1.35, 1.35);
    draw(reduced.matches ? 0 : clamp(-dx / 22, -6, 6));
  });
  function stopDrag(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (pointer.dragging) {
      suppressClickUntil = performance.now() + 300;
      const delta = position - pointer.start;
      const target = Math.abs(delta) > .20 && event.type !== 'pointercancel'
        ? Math.round(pointer.start) + Math.sign(delta) : Math.round(position);
      stage.classList.remove('dragging');
      if (stage.hasPointerCapture(pointer.id)) stage.releasePointerCapture(pointer.id);
      settle(target);
    }
    pointer = null;
  }
  stage.addEventListener('pointerup', stopDrag);
  stage.addEventListener('pointercancel', stopDrag);
  stage.addEventListener('click', event => {
    if (performance.now() < suppressClickUntil) return;
    const button = event.target.closest('.rack-piece');
    if (!button) return;
    const index = Number(button.dataset.index);
    const ahead = wrap(index - selected);
    if (!ahead) openProduct(garments[index].id);
    else settle(selected + (ahead > 2 ? ahead - garments.length : ahead));
  });

  let nextWheelAt = 0;
  stage.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) < 8 || Math.abs(event.deltaX) < Math.abs(event.deltaY) * 1.25) return;
    event.preventDefault();
    const now = performance.now();
    if (now >= nextWheelAt) settle(selected + Math.sign(event.deltaX));
    nextWheelAt = now + 190;
  }, { passive: false });
  reduced.addEventListener('change', () => settle(selected));
  new ResizeObserver(measure).observe(stage);
  caption();
  measure();
})();
