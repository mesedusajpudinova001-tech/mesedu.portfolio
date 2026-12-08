import { mountCheckout } from './checkout.js';

const query = new URLSearchParams(location.search);
const comparisonPhotos = new Map([
  ['original', './images'],
  ['sage', './images/sage']
]);
const palette = document.documentElement.dataset.palette;
const defaultPhotos = {
  burgundy: './images/sage',
  lilac: './images',
  patisserie: './images/patisserie'
};
const photoDirectory = comparisonPhotos.get(query.get('photos')) ?? defaultPhotos[palette];

const products = [
  {
    id: 'cake-berries', title: 'Шоколадный торт с ягодами', category: 'cakes',
    description: 'Шоколадный бисквит, нежный крем и ягоды с лёгкой кислинкой.',
    image: `${photoDirectory}/cake-berries.webp`,
    alt: 'Шоколадный торт со свежими ягодами',
    options: [
      { label: '1 кг', portion: '6–8 гостей', price: 3400 },
      { label: '1,5 кг', portion: '9–12 гостей', price: 4900 },
      { label: '2 кг', portion: '12–16 гостей', price: 6300 },
      { label: '2,5 кг', portion: '16–20 гостей', price: 7700 }
    ]
  },
  {
    id: 'cake-vanilla-berries', title: 'Ванильный торт с ягодами', category: 'cakes',
    description: 'Ванильный бисквит, сливочный крем и ягодная прослойка с лёгкой кислинкой.',
    image: `${photoDirectory}/cake-vanilla-berries.webp`,
    alt: 'Ванильный торт со свежими ягодами на стеклянной подставке',
    options: [
      { label: '1 кг', portion: '6–8 гостей', price: 3200 },
      { label: '1,5 кг', portion: '9–12 гостей', price: 4600 },
      { label: '2 кг', portion: '12–16 гостей', price: 5900 },
      { label: '2,5 кг', portion: '16–20 гостей', price: 7200 }
    ]
  },
  {
    id: 'cake-pistachio', title: 'Фисташковый торт', category: 'cakes',
    description: 'Фисташковый бисквит, нежный крем и кусочки обжаренной фисташки.',
    image: `${photoDirectory}/cake-pistachio.webp`,
    alt: 'Торт с фисташковым кремом и фисташками на стеклянной подставке',
    options: [
      { label: '1 кг', portion: '6–8 гостей', price: 3600 },
      { label: '1,5 кг', portion: '9–12 гостей', price: 5200 },
      { label: '2 кг', portion: '12–16 гостей', price: 6700 },
      { label: '2,5 кг', portion: '16–20 гостей', price: 8200 }
    ]
  },
  {
    id: 'mochi-set', title: 'Ассорти моти', category: 'pastries',
    description: 'Моти из мягкого рисового теста с нежной начинкой. Четыре цвета в одном наборе.',
    image: `${photoDirectory}/mochi-orange.webp`,
    alt: 'Оранжевый моти',
    photos: [
      { label: 'Оранжевый моти', color: '#e57932', image: `${photoDirectory}/mochi-orange.webp` },
      { label: 'Жёлтый моти', color: '#e9b533', image: `${photoDirectory}/mochi-yellow.webp` },
      { label: 'Красный моти', color: '#c92d40', image: `${photoDirectory}/mochi-red.webp` },
      { label: 'Белый моти', color: '#f5ead4', image: `${photoDirectory}/mochi-white.webp` }
    ],
    options: [
      { label: '4 шт.', portion: '≈ 240 г', price: 1200 },
      { label: '8 шт.', portion: '≈ 480 г', price: 2300 }
    ]
  },
  {
    id: 'banoffee-set', title: 'Баноффи', category: 'pastries',
    description: 'Хрустящее песочное тесто, банан, карамель и сливочный крем.',
    image: `${photoDirectory}/banoffee-set.webp`,
    alt: 'Три треугольных кусочка баноффи на стеклянном блюде',
    options: [
      { label: '3 шт.', portion: '≈ 270 г', price: 1350 },
      { label: '6 шт.', portion: '≈ 540 г', price: 2600 }
    ]
  },
  {
    id: 'berry-trifle', title: 'Большой ягодный трайфл', category: 'pastries',
    description: 'Шоколадный десерт с клубникой, голубикой и фисташковой крошкой.',
    image: `${photoDirectory}/berry-trifle.webp`,
    alt: 'Ягодный трайфл с клубникой и голубикой в широком крафтовом стаканчике',
    options: [
      { label: '1 стакан', portion: '≈ 750 г', price: 1750 }
    ]
  },
  {
    id: 'blueberry-rings', title: 'Голубика в шоколаде', category: 'pastries',
    description: 'Голубика в кольцах из молочного и белого шоколада.',
    image: `${photoDirectory}/blueberry-rings.webp`,
    alt: 'Три шоколадных кольца с голубикой',
    options: [
      { label: '3 шт.', portion: '≈ 150 г', price: 750 },
      { label: '6 шт.', portion: '≈ 300 г', price: 1450 }
    ]
  },
  {
    id: 'chocolate-strawberries', title: 'Клубника в шоколаде', category: 'pastries',
    description: 'Целые ягоды клубники в тёмном и белом шоколаде.',
    image: `${photoDirectory}/chocolate-strawberries.webp`,
    alt: 'Пять ягод клубники в тёмном и белом шоколаде',
    options: [
      { label: '5 шт.', portion: '≈ 200 г', price: 1450 },
      { label: '10 шт.', portion: '≈ 400 г', price: 2800 }
    ]
  }
];

const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0
});
const grid = document.querySelector('#product-grid');
const filters = [...document.querySelectorAll('[data-filter]')];
const toast = document.querySelector('#cart-toast');
const status = document.querySelector('#cart-status');
const checkout = mountCheckout(products);
let toastTimeout;

function openCart() {
  clearTimeout(toastTimeout);
  toast.hidden = true;
  checkout.open();
}

document.querySelector('.cart-trigger').addEventListener('click', openCart);
toast.querySelector('button').addEventListener('click', openCart);
toast.addEventListener('focusin', () => clearTimeout(toastTimeout));
toast.addEventListener('focusout', () => {
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 5000);
});

function makeCard(product, number) {
  const card = document.createElement('article');
  let label = 'Количество в наборе';
  if (product.category === 'cakes') label = 'Вес и количество гостей';
  if (product.options.length === 1) label = 'Размер порции';
  card.className = 'product-card';
  card.dataset.category = product.category;
  const photoControls = product.photos ? `
    <div class="product-photo-options" role="group" aria-label="Фото моти по цветам">
      ${product.photos.map((photo) => `
        <button type="button" class="photo-option" style="--swatch: ${photo.color}"
          title="${photo.label}" aria-label="${photo.label}"
          aria-pressed="${photo.image === product.image}"></button>
      `).join('')}
    </div>` : '';
  card.innerHTML = `
    <div class="product-image">
      <img src="${product.image}" alt="${product.alt}" width="800" height="600"${number > 2 ? ' loading="lazy"' : ''}>
      ${photoControls}
    </div>
    <div class="product-body">
      <h3>${product.title}</h3>
      <p class="product-description">${product.description}</p>
      <label class="product-option">
        <span>${label}</span>
        <select aria-label="${product.title}, ${label.toLowerCase()}">
          ${product.options.map((option, index) => `<option value="${index}">${option.label} · ${option.portion}</option>`).join('')}
        </select>
      </label>
      <div class="product-action">
        <strong class="product-price" aria-live="polite">${currency.format(product.options[0].price)}</strong>
        <button class="button button-outline" type="button" aria-label="${product.title}, добавить в корзину">В корзину</button>
      </div>
    </div>`;
  if (product.photos) {
    const image = card.querySelector('.product-image img');
    const photoButtons = [...card.querySelectorAll('.photo-option')];
    for (const [index, button] of photoButtons.entries()) {
      button.addEventListener('click', () => {
        const photo = product.photos[index];
        image.src = photo.image;
        image.alt = photo.label;
        for (const choice of photoButtons) {
          choice.setAttribute('aria-pressed', String(choice === button));
        }
      });
    }
  }
  const select = card.querySelector('select');
  const price = card.querySelector('.product-price');
  select.addEventListener('change', () => {
    price.textContent = currency.format(product.options[select.selectedIndex].price);
  });
  card.querySelector('.product-action button').addEventListener('click', () => {
    checkout.add(product.id, select.selectedIndex);
    clearTimeout(toastTimeout);
    toast.hidden = false;
    status.textContent = `${product.title} · ${product.options[select.selectedIndex].label} — в корзине`;
    toastTimeout = setTimeout(() => { toast.hidden = true; }, 5000);
  });
  return card;
}

const cards = products.map(makeCard);
grid.replaceChildren(...cards);
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button === filter));
    }
    const selected = filter.dataset.filter;
    for (const card of cards) {
      card.hidden = selected !== 'all' && card.dataset.category !== selected;
    }
  });
}
