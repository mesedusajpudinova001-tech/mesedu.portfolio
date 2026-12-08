const cartStorageKey = "muka-yagody-cart-v1";
const deliveryPrice = 450;
const preparationDays = 2;
const timeSlots = ["10:00–12:00", "12:00–15:00", "15:00–18:00", "18:00–21:00"];

const priceFormat = new Intl.NumberFormat("ru-RU");
const moscowDayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Moscow",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const readableDayFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function formatPrice(value) {
  return `${priceFormat.format(value)} ₽`;
}

function firstAvailableDate() {
  const parts = moscowDayFormat.formatToParts(new Date());
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const firstDay = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + preparationDays));
  return firstDay.toISOString().slice(0, 10);
}

function loadCart() {
  try {
    const storedCart = JSON.parse(localStorage.getItem(cartStorageKey));
    return Array.isArray(storedCart) ? storedCart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  } catch {
    // The cart remains usable in this tab when browser storage is unavailable.
  }
}

export function mountCheckout(products) {
  const dialog = document.querySelector("#cart-dialog");
  const productById = new Map(products.map((product) => [product.id, product]));
  const optionFor = ({ productId, optionIndex }) => productById.get(productId)?.options[optionIndex];
  let cart = loadCart().filter((item) => item
    && Number.isInteger(item.optionIndex)
    && Number.isSafeInteger(item.quantity)
    && item.quantity > 0
    && optionFor(item));

  dialog.setAttribute("aria-labelledby", "cart-title");
  dialog.innerHTML = `
    <div class="cart-panel">
      <header class="cart-header">
        <h2 class="cart-title" id="cart-title" tabindex="-1">Корзина</h2>
        <button class="cart-close" type="button" aria-label="Закрыть корзину" data-close-cart>×</button>
      </header>
      <div class="cart-content">
        <div class="cart-empty" data-cart-empty>
          <p>Корзина пока пуста.</p>
          <button type="button" class="cart-back" data-close-cart>К витрине</button>
        </div>
        <section class="cart-order" data-cart-order hidden aria-label="Состав и оформление заказа">
          <ul class="cart-items" data-cart-items role="list" aria-label="Десерты в корзине"></ul>
          <form class="checkout-form" data-checkout-form>
            <fieldset class="checkout-fieldset">
              <legend>Как получить заказ?</legend>
              <div class="checkout-methods">
                <label class="checkout-method"><input type="radio" name="fulfillment" value="pickup" checked> Самовывоз</label>
                <label class="checkout-method"><input type="radio" name="fulfillment" value="delivery"> Доставка · ${formatPrice(deliveryPrice)}</label>
              </div>
            </fieldset>
            <div class="checkout-fields">
              <label class="checkout-field">Дата
                <input type="date" name="date" autocomplete="off" required>
              </label>
              <label class="checkout-field">Время
                <select name="time" required>
                  <option value="">Выбрать время</option>
                  ${timeSlots.map((slot) => `<option>${slot}</option>`).join("")}
                </select>
              </label>
              <label class="checkout-field checkout-address" data-checkout-address hidden>Адрес доставки
                <input type="text" name="address" placeholder="Улица, дом, квартира" disabled>
              </label>
            </div>
            <p class="checkout-note">Получить десерты можно через два дня или позже. Время московское.</p>
            <dl class="checkout-totals">
              <div><dt>Десерты</dt><dd data-cart-subtotal></dd></div>
              <div><dt data-cart-method-label>Самовывоз</dt><dd data-cart-method-price></dd></div>
              <div class="checkout-total"><dt>Итого</dt><dd data-cart-total aria-live="polite" aria-atomic="true"></dd></div>
            </dl>
            <button type="submit" class="checkout-submit">Оформить пробный заказ</button>
            <p class="checkout-note">В демо данные остаются в этой вкладке.</p>
          </form>
        </section>
        <section class="cart-confirmation" data-cart-confirmation hidden aria-label="Пробный заказ">
          <p>Вот как будет выглядеть заказ для кондитерской. Это демонстрация, заказ не отправлен.</p>
          <ul class="cart-confirmation-list" data-confirmation-list role="list"></ul>
          <p class="cart-confirmation-details" data-confirmation-details></p>
          <p class="cart-confirmation-address" data-confirmation-address hidden></p>
          <p class="cart-confirmation-total" data-confirmation-total></p>
          <button type="button" class="cart-back" data-close-cart>Вернуться к витрине</button>
        </section>
      </div>
    </div>
    <template data-cart-item-template>
      <li class="cart-item">
        <img class="cart-item-image" alt="" decoding="async">
        <div class="cart-item-info">
          <strong data-item-title></strong>
          <p data-item-option></p>
          <div class="cart-item-controls">
            <div class="cart-qty" role="group" aria-label="Количество">
              <button type="button" data-action="decrease">−</button>
              <span data-item-quantity></span>
              <button type="button" data-action="increase">+</button>
            </div>
            <button type="button" class="cart-remove" data-action="remove">Удалить</button>
          </div>
        </div>
        <strong class="cart-item-price" data-item-price></strong>
      </li>
    </template>
  `;

  const heading = dialog.querySelector("#cart-title");
  const empty = dialog.querySelector("[data-cart-empty]");
  const order = dialog.querySelector("[data-cart-order]");
  const itemList = dialog.querySelector("[data-cart-items]");
  const itemTemplate = dialog.querySelector("[data-cart-item-template]");
  const form = dialog.querySelector("[data-checkout-form]");
  const dateInput = form.elements.namedItem("date");
  const addressInput = form.elements.namedItem("address");
  const addressField = dialog.querySelector("[data-checkout-address]");
  const subtotalOutput = dialog.querySelector("[data-cart-subtotal]");
  const methodLabel = dialog.querySelector("[data-cart-method-label]");
  const methodPrice = dialog.querySelector("[data-cart-method-price]");
  const totalOutput = dialog.querySelector("[data-cart-total]");
  const confirmation = dialog.querySelector("[data-cart-confirmation]");
  const confirmationList = dialog.querySelector("[data-confirmation-list]");
  const confirmationDetails = dialog.querySelector("[data-confirmation-details]");
  const confirmationAddress = dialog.querySelector("[data-confirmation-address]");
  const confirmationTotal = dialog.querySelector("[data-confirmation-total]");

  function updateCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    for (const badge of document.querySelectorAll("[data-cart-count]")) {
      badge.textContent = String(count);
    }
  }

  function showCartContents() {
    heading.textContent = "Корзина";
    empty.hidden = cart.length > 0;
    order.hidden = cart.length === 0;
    confirmation.hidden = true;
  }

  function cartTotals(isDelivery) {
    const subtotal = cart.reduce((total, item) => total + optionFor(item).price * item.quantity, 0);
    const shipping = isDelivery ? deliveryPrice : 0;
    return { subtotal, total: subtotal + shipping };
  }

  function updateCheckout() {
    const isDelivery = form.elements.namedItem("fulfillment").value === "delivery";
    addressField.hidden = !isDelivery;
    addressInput.disabled = !isDelivery;
    addressInput.required = isDelivery;
    methodLabel.textContent = isDelivery ? "Доставка" : "Самовывоз";
    methodPrice.textContent = isDelivery ? formatPrice(deliveryPrice) : "Бесплатно";
    const { subtotal, total } = cartTotals(isDelivery);
    subtotalOutput.textContent = formatPrice(subtotal);
    totalOutput.textContent = formatPrice(total);
  }

  function makeCartItem(item, index) {
    const product = productById.get(item.productId);
    const option = optionFor(item);
    const row = itemTemplate.content.firstElementChild.cloneNode(true);
    row.dataset.cartLine = String(index);
    const image = row.querySelector("img");
    image.src = product.image;
    row.querySelector("[data-item-title]").textContent = product.title;
    row.querySelector("[data-item-option]").textContent = [option.label, option.portion].filter(Boolean).join(" · ");
    row.querySelector("[data-item-quantity]").textContent = item.quantity;
    row.querySelector("[data-item-price]").textContent = formatPrice(option.price * item.quantity);

    const itemName = `${product.title}, ${option.label}`;
    const decrease = row.querySelector('[data-action="decrease"]');
    decrease.disabled = item.quantity === 1;
    decrease.setAttribute("aria-label", `Уменьшить количество: ${itemName}`);
    row.querySelector('[data-action="increase"]').setAttribute("aria-label", `Увеличить количество: ${itemName}`);
    row.querySelector('[data-action="remove"]').setAttribute("aria-label", `Удалить: ${itemName}`);
    return row;
  }

  function renderCart() {
    itemList.replaceChildren(...cart.map(makeCartItem));
    showCartContents();
    updateCount();
    updateCheckout();
  }

  function saveAndRender() {
    saveCart(cart);
    renderCart();
  }

  function add(productId, optionIndex) {
    const selection = { productId, optionIndex };
    if (!Number.isInteger(optionIndex) || !optionFor(selection)) return false;

    const item = cart.find((entry) => entry.productId === productId && entry.optionIndex === optionIndex);
    if (item) {
      item.quantity += 1;
    } else {
      cart.push({ ...selection, quantity: 1 });
    }
    saveAndRender();
    return true;
  }

  function open() {
    dateInput.min = firstAvailableDate();
    if (dateInput.validity.rangeUnderflow) dateInput.value = "";
    renderCart();
    if (!dialog.open) dialog.showModal();
    heading.focus();
  }

  itemList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const index = Number(button.closest("[data-cart-line]").dataset.cartLine);
    const { action } = button.dataset;
    const item = cart[index];
    if (action === "increase") item.quantity += 1;
    if (action === "decrease" && item.quantity > 1) item.quantity -= 1;
    if (action === "remove") cart.splice(index, 1);
    saveAndRender();

    const focusRow = itemList.children[Math.min(index, cart.length - 1)];
    const focusButton = focusRow?.querySelector(`[data-action="${action}"]:enabled`)
      || focusRow?.querySelector('[data-action="increase"]');
    (focusButton || heading).focus();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("[data-close-cart]")) dialog.close();
  });
  form.addEventListener("change", (event) => {
    if (event.target.name === "fulfillment") updateCheckout();
  });
  addressInput.addEventListener("input", () => addressInput.setCustomValidity(""));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (cart.length === 0) return;
    dateInput.min = firstAvailableDate();
    if (!form.reportValidity()) return;

    const details = new FormData(form);
    const isDelivery = details.get("fulfillment") === "delivery";
    const address = String(details.get("address") || "").trim();
    if (isDelivery && !address) {
      addressInput.setCustomValidity("Укажи адрес доставки.");
      addressInput.reportValidity();
      return;
    }

    const { total } = cartTotals(isDelivery);
    const date = readableDayFormat.format(dateInput.valueAsDate);
    confirmationDetails.textContent = `${isDelivery ? "Доставка" : "Самовывоз"} · ${date}, ${details.get("time")}`;
    confirmationAddress.textContent = address;
    confirmationAddress.hidden = !isDelivery;
    confirmationTotal.textContent = `Итого ${formatPrice(total)}`;
    confirmationList.replaceChildren(...cart.map((item) => {
      const line = document.createElement("li");
      const option = optionFor(item);
      line.textContent = `${productById.get(item.productId).title} · ${option.label} × ${item.quantity} · ${formatPrice(option.price * item.quantity)}`;
      return line;
    }));

    cart = [];
    saveCart(cart);
    updateCount();
    form.reset();
    order.hidden = true;
    empty.hidden = true;
    confirmation.hidden = false;
    heading.textContent = "Пробный заказ готов";
    heading.focus();
  });

  updateCount();
  return { add, open };
}
