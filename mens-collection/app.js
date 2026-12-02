'use strict';

const products = [
  { id: 'grey-coat', name: 'Шерстяное пальто', category: 'Пальто', color: 'Серый меланж', price: 24900, look: 'grey', description: 'Прямое пальто до колена. На серой шерсти видна мелкая «ёлочка», спереди — четыре тёмные пуговицы.' },
  { id: 'white-longsleeve', name: 'Белый лонгслив', category: 'Лонгсливы', color: 'Нейтральный белый', price: 4900, look: 'grey', description: 'Плотный гладкий трикотаж, круглая горловина и прямой рукав. Чистый белый оттенок подчёркивает рисунок серого пальто.' },
  { id: 'grey-trousers', name: 'Прямые брюки', category: 'Брюки', color: 'Серый меланж', price: 10900, look: 'grey', description: 'Свободные прямые брюки со стрелкой и мягкими складками у пояса. Оттенок меланжа подобран в тон пальто.' },
  { id: 'olive-jacket', name: 'Шерстяной пиджак', category: 'Пиджаки', color: 'Тёмно-оливковый', price: 18900, look: 'olive', description: 'Однобортный пиджак с мягкой линией плеча и накладными карманами. На фото под ним — поло цвета сливок.' },
  { id: 'olive-trousers', name: 'Брюки с защипами', category: 'Брюки', color: 'Тёмно-оливковый', price: 9900, look: 'olive', description: 'Защипы добавляют объём у пояса. Тёмно-оливковые брюки с подворотами составляют пару пиджаку из коллекции.' },
  { id: 'navy-parka', name: 'Куртка с капюшоном', category: 'Куртки', color: 'Тёмно-синий', price: 19900, look: 'navy', description: 'Утеплённая куртка с объёмным капюшоном и прямым силуэтом. Под расстёгнутой молнией виден белый трикотаж.' },
  { id: 'white-trousers', name: 'Шерстяные брюки', category: 'Брюки', color: 'Белый', price: 10900, look: 'navy', description: 'Белые прямые брюки со стрелками. Плотная ткань держит форму, а защипы делают посадку свободнее.' },
  { id: 'beige-coat', name: 'Шерстяное пальто', category: 'Пальто', color: 'Светло-бежевый', price: 24900, look: 'beige', description: 'Длинное пальто с мягкими лацканами. Светлый серо-бежевый оттенок раскрывается рядом с шоколадным лонгсливом.' },
  { id: 'chocolate-longsleeve', name: 'Шоколадный лонгслив', category: 'Лонгсливы', color: 'Шоколад со сливовым подтоном', price: 4900, look: 'beige', description: 'Лонгслив прямого кроя с узкой круглой горловиной. Глубокий шоколадный оттенок со сливовым подтоном виден в раскрытых лацканах бежевого пальто.' },
  { id: 'wide-trousers', name: 'Широкие брюки', category: 'Брюки', color: 'Молочный', price: 10900, look: 'beige', description: 'Свободные брюки с гладким поясом и широкими штанинами. Мягкая складка у подгиба подчёркивает длину.' }
];
const looks = {
  grey: { tab: 'Серый', title: 'Серый меланж', pieces: 'Пальто, белый лонгслив и прямые брюки', story: 'Пальто и брюки объединяет одна фактура в мелкую «ёлочку». Между серыми слоями виден белый лонгслив.' },
  olive: { tab: 'Оливковый', title: 'Оливковый костюм', pieces: 'Пиджак, светлое поло и брюки с защипами', story: 'Мягкий пиджак и брюки с защипами собраны тон в тон. Светлое поло видно в раскрытых лацканах.' },
  navy: { tab: 'Тёмно-синий', title: 'Тёмно-синий и белый', pieces: 'Куртка с капюшоном, белый джемпер и брюки', story: 'Белый джемпер и прямые брюки образуют светлую основу. Сверху — тёмно-синяя куртка с капюшоном.' },
  beige: { tab: 'Бежевый', title: 'Бежевый и шоколадный', pieces: 'Пальто, шоколадный лонгслив и широкие брюки', story: 'Длинное светлое пальто и широкие молочные брюки. У горловины — глубокий шоколадный оттенок лонгслива.' }
};
const sizes = ['S', 'M', 'L', 'XL'];
const itemById = new Map(products.map(item => [item.id, item]));
const numberFormat = new Intl.NumberFormat('ru-RU');
const price = amount => numberFormat.format(amount) + ' ₽';
const asset = id => 'assets/' + id + '.webp';
const find = selector => document.querySelector(selector);
const productDialog = find('#product');
const cartDialog = find('#cart');
const storageKey = 'mesedu-demo-bag';
let selectedItem;
let selectedSize;
let category = 'Все вещи';
let basket = [];

function parseBasket(text) {
  const saved = JSON.parse(text || '[]');
  if (!Array.isArray(saved)) return [];
  return saved.filter(row => row && itemById.has(row.id) && sizes.includes(row.size)
    && Number.isSafeInteger(row.qty) && row.qty > 0 && row.qty <= 99)
    .map(({id, size, qty}) => ({id, size, qty}));
}

function restoreBasket() {
  try {
    const current = localStorage.getItem(storageKey);
    basket = parseBasket(current ?? sessionStorage.getItem(storageKey));
    if (current === null) localStorage.setItem(storageKey, JSON.stringify(basket));
  } catch {
    // When storage is unavailable the current page still has a working basket.
  }
}

function updateCount() {
  const count = basket.reduce((sum, row) => sum + row.qty, 0);
  find('#bag-count').textContent = count;
  find('#bag-count').hidden = count === 0;
  find('#open-bag').setAttribute('aria-label', count ? 'Открыть корзину, товаров: ' + count : 'Открыть корзину');
}

function saveBasket() {
  try { localStorage.setItem(storageKey, JSON.stringify(basket)); } catch {}
  updateCount();
}

function renderCatalog() {
  for (const button of find('#categories').children) {
    button.setAttribute('aria-pressed', String(button.textContent === category));
  }
  const shown = products.filter(item => category === 'Все вещи' || item.category === category);
  const sort = find('#sort').value;
  if (sort === 'asc') shown.sort((a, b) => a.price - b.price);
  if (sort === 'desc') shown.sort((a, b) => b.price - a.price);
  find('#catalog-grid').innerHTML = shown.map((item, index) => `
    <article><button type="button" class="item" data-item="${item.id}" aria-haspopup="dialog"
      aria-label="${item.name}, ${item.color}, ${price(item.price)}">
      <img alt="" width="600" height="800" loading="${index < 4 ? 'eager' : 'lazy'}" src="${asset(item.id)}">
      <span class="item-title">${item.name}</span><span class="item-price">${price(item.price)}</span>
    </button>
    <button class="catalog-add" type="button" data-item="${item.id}" aria-haspopup="dialog" aria-label="В корзину — ${item.name}, ${item.color}">В корзину</button></article>`).join('');
}

function miniCard(item) {
  return `<button class="mini" type="button" data-item="${item.id}" aria-haspopup="dialog">
    <img alt="" width="48" height="64" src="${asset(item.id)}">
    <span><strong>${item.name}</strong><small>${item.color}</small></span><span class="mini-price">${price(item.price)}<span class="mini-add">В корзину</span></span>
  </button>`;
}

function renderOutfitCards() {
  find('#outfit-grid').innerHTML = Object.entries(looks).map(([id, look]) => `
    <article><a class="item outfit-card" href="#looks/${id}">
      <img alt="" width="820" height="1024" loading="lazy" src="${asset(id + '-look')}">
      <span class="item-title">${look.title}</span><span class="outfit-pieces">${look.pieces}</span>
    </a></article>`).join('');
}

function renderLook(currentLook) {
  const look = looks[currentLook];
  find('#look-title').textContent = look.title;
  find('#look-story').textContent = look.story;
  const image = find('#look-photo');
  image.src = asset(currentLook + '-look');
  image.alt = look.title + '. ' + look.story;
  find('#look-items').innerHTML = products.filter(item => item.look === currentLook).map(miniCard).join('');
  for (const button of find('#look-tabs').children) {
    button.setAttribute('aria-pressed', String(button.dataset.look === currentLook));
  }
}

function route() {
  const lookId = location.hash.split('/')[1];
  const onLook = location.hash === '#looks/' + lookId && Object.hasOwn(looks, lookId);
  const onLooks = location.hash === '#looks' || onLook;
  const onCover = !onLooks && location.hash !== '#catalog';
  find('#cover').hidden = !onCover;
  find('#catalog-view').hidden = onLooks;
  find('#outfit-collection').hidden = onLook || (!onLooks && category !== 'Все вещи');
  find('#look-view').hidden = !onLook;
  for (const link of find('.sections').children) {
    if (link.hash === (onLooks ? '#looks' : onCover ? '#vitrina' : '#catalog')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (onLook) renderLook(lookId);
}

function showPhoto(whole) {
  const img = find('#detail-photo');
  img.src = asset(whole ? selectedItem.look + '-look' : selectedItem.id);
  img.alt = whole ? looks[selectedItem.look].story : selectedItem.name + ' · ' + selectedItem.color;
  for (const button of find('#gallery').children) {
    button.setAttribute('aria-pressed', String((button.dataset.view === 'look') === whole));
  }
}

function openProduct(id) {
  selectedItem = itemById.get(id);
  if (!selectedItem) return;
  selectedSize = null;
  find('#product-name').textContent = selectedItem.name;
  find('#product-color').textContent = selectedItem.color;
  find('#product-price').textContent = price(selectedItem.price);
  find('#product-description').textContent = selectedItem.description;
  find('#size-help').open = false;
  find('.size-options').innerHTML = sizes.map(size =>
    `<label><input type="radio" name="size" value="${size}"><span>${size}</span></label>`).join('');
  find('#size-label').textContent = 'Размер';
  find('#pair-item').innerHTML = products.filter(item => item.look === selectedItem.look && item.id !== id).map(miniCard).join('');
  showPhoto(false);
  if (!productDialog.open) productDialog.showModal();
  else productDialog.querySelector('.close').focus({preventScroll:true});
  productDialog.querySelector('.detail').scrollTop = 0;
}

function renderCart(added = false) {
  find('#cart-name').textContent = added ? 'Добавлено в корзину' : 'Корзина';
  const target = find('#cart-contents');
  if (!basket.length) {
    target.innerHTML = '<p class="empty">В корзине пока пусто.</p><button class="primary" data-action="continue">Вернуться к вещам</button>';
    return;
  }
  const lines = basket.map(row => {
    const item = itemById.get(row.id);
    const label = item.name + ', ' + row.size;
    return `<article class="cart-line" data-id="${row.id}" data-size="${row.size}">
      <img alt="" src="${asset(row.id)}" width="66" height="88"><div>
      <div class="line-top"><strong>${item.name}</strong><span>${price(item.price * row.qty)}</span></div>
      <small>${item.color}</small>
      ${row.qty > 1 ? `<small>${row.qty} × ${price(item.price)}</small>` : ''}
      <div class="line-controls">
        <label>Размер <select aria-label="Размер: ${item.name}">${sizes.map(s => `<option${s === row.size ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        <div class="quantity" role="group" aria-label="Количество: ${label}">
          <button data-action="minus" aria-label="Уменьшить количество: ${label}" ${row.qty === 1 ? 'disabled' : ''}>−</button>
          <span>${row.qty}</span>
          <button data-action="plus" aria-label="Увеличить количество: ${label}" ${row.qty === 99 ? 'disabled' : ''}>+</button>
        </div>
      </div>
      <button class="remove" data-action="remove" aria-label="Убрать: ${label}">Убрать</button></div>
    </article>`;
  }).join('');
  const sum = basket.reduce((total,row) => total + itemById.get(row.id).price * row.qty, 0);
  target.innerHTML = lines + `<div class="total"><span>Итого</span><strong>${price(sum)}</strong></div>
    <button class="primary" data-action="checkout">Оформить демозаказ</button>
    <button class="secondary" data-action="continue">Продолжить выбор</button>`;
}

function openCart(added = false) {
  if (productDialog.open) productDialog.close();
  renderCart(added);
  if (!cartDialog.open) cartDialog.showModal();
  cartDialog.scrollTop = 0;
}

function cartRowFromControl(control) {
  const line = control.closest('.cart-line');
  return line && basket.find(row => row.id === line.dataset.id && row.size === line.dataset.size);
}

for (const name of ['Все вещи', 'Пальто', 'Лонгсливы', 'Брюки', 'Пиджаки', 'Куртки']) {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => { category = name; renderCatalog(); route(); });
  find('#categories').append(button);
}
for (const [id, look] of Object.entries(looks)) {
  const button = document.createElement('button');
  button.textContent = look.tab;
  button.dataset.look = id;
  button.addEventListener('click', () => { location.hash = 'looks/' + id; });
  find('#look-tabs').append(button);
}
find('#sort').addEventListener('change', renderCatalog);
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-item]');
  if (button) openProduct(button.dataset.item);
});
find('#gallery').addEventListener('click', event => {
  const button = event.target.closest('[data-view]');
  if (button) showPhoto(button.dataset.view === 'look');
});
find('#sizes').addEventListener('change', event => {
  selectedSize = event.target.value;
  find('#size-label').textContent = 'Размер';
});
find('#add-item').addEventListener('click', () => {
  if (!selectedItem) return;
  if (!sizes.includes(selectedSize)) {
    find('#size-label').textContent = 'Выбери размер';
    find('#sizes input').focus();
    return;
  }
  const row = basket.find(row => row.id === selectedItem.id && row.size === selectedSize);
  if (row?.qty === 99) { openCart(); return; }
  if (row) row.qty += 1;
  else basket.push({id:selectedItem.id, size:selectedSize, qty:1});
  saveBasket(); openCart(true);
});
find('#open-bag').addEventListener('click', () => openCart());
const cartContents = find('#cart-contents');
cartContents.addEventListener('change', event => {
  const select = event.target.closest('select');
  const row = select && cartRowFromControl(select);
  if (!row || !sizes.includes(select.value) || row.size === select.value) return;
  const existing = basket.find(other => other.id === row.id && other.size === select.value);
  if (existing) {
    const merged = existing.qty + row.qty;
    if (merged > 99) {
      select.value = row.size;
      select.setCustomValidity('В одном размере можно добавить до 99 вещей.');
      select.reportValidity();
      select.setCustomValidity('');
      return;
    }
    existing.qty = merged;
    basket = basket.filter(other => other !== row);
  } else row.size = select.value;
  const toSize = select.value;
  saveBasket(); renderCart();
  cartContents.querySelector(`[data-id="${row.id}"][data-size="${toSize}"] select`)?.focus({preventScroll:true});
});
cartContents.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'continue') { cartDialog.close(); return; }
  if (action === 'checkout') {
    basket = []; saveBasket();
    find('#cart-name').textContent = 'Корзина';
    cartContents.innerHTML = '<div class="empty" role="status"><h3>Демозаказ завершён</h3><p class="note">Это был пример покупки. Реальный заказ не отправлен.</p></div><button class="primary" data-action="continue">Закрыть</button>';
    cartContents.querySelector('button').focus();
    return;
  }
  const row = cartRowFromControl(button);
  if (!row) return;
  if (action === 'remove') basket = basket.filter(other => other !== row);
  if (action === 'plus') row.qty = Math.min(99,row.qty + 1);
  if (action === 'minus') row.qty = Math.max(1,row.qty - 1);
  saveBasket(); renderCart();
  const line = cartContents.querySelector(`[data-id="${row.id}"][data-size="${row.size}"]`);
  const next = line?.querySelector(`[data-action="${action}"]:enabled`) || line?.querySelector('select') || cartContents.querySelector('button:enabled');
  next?.focus({preventScroll:true});
});
for (const dialog of [productDialog, cartDialog]) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
window.addEventListener('hashchange', () => {
  route();
  if (location.hash === '#contacts') find('#contacts').scrollIntoView();
  else window.scrollTo(0,0);
});
find('footer a').addEventListener('click', () => window.scrollTo(0,0));
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return;
  try { basket = parseBasket(localStorage.getItem(storageKey)); } catch { return; }
  updateCount();
  if (cartDialog.open) renderCart();
});
restoreBasket();
updateCount();
renderCatalog();
renderOutfitCards();
route();
