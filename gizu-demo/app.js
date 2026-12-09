(() => {
  "use strict";

  const menu = document.getElementById("menu-app");
  const reservation = document.getElementById("reserve-app");
  const order = document.getElementById("order-app");
  const cartDialog = document.getElementById("cart-dialog");
  const dishDialog = document.getElementById("dish-dialog");
  const liveStatus = document.getElementById("live-status");
  const groups = window.RESTAURANT_MENU;

  if (!menu || !reservation || !order || !cartDialog || !dishDialog || !Array.isArray(groups)) return;

  const whatsappNumber = (document.body.dataset.restaurantWhatsapp || "").trim();
  const whatsappChat = /^[1-9]\d{6,14}$/.test(whatsappNumber) ? `https://wa.me/${whatsappNumber}` : "";

  const dishes = new Map(groups.flatMap(group => group.items.map(dish => [dish.id, dish])));
  const variants = new Map();
  for (const dish of dishes.values()) {
    dish.variants.forEach((variant, index) => {
      variants.set(`${dish.id}:${index}`, { ...variant, dish });
    });
  }

  const cartKey = "gizu-demo-cart-v1";
  const currency = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
  const money = value => `${currency.format(value)} ₽`;
  const priceText = (price, quantity = 1) => Number.isFinite(price)
    ? money(price * quantity)
    : "Цена уточняется";
  const count = basket => [...basket.values()].reduce((sum, quantity) => sum + quantity, 0);
  const escape = value => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

  function basketPrice(basket) {
    let knownTotal = 0;
    let hasUnknown = false;
    for (const [key, quantity] of basket) {
      const { price } = variants.get(key);
      if (Number.isFinite(price)) knownTotal += price * quantity;
      else hasUnknown = true;
    }

    if (!hasUnknown) return money(knownTotal);
    return knownTotal > 0 ? `от ${money(knownTotal)}` : "Уточняется";
  }

  function messageItems(basket) {
    return [...basket].map(([key, quantity]) => {
      const { dish, label, price } = variants.get(key);
      return `• ${dish.name}${label ? ` (${label})` : ""} × ${quantity} — ${priceText(price, quantity)}`;
    });
  }

  function readCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(cartKey) || "{}");
      return new Map(Object.entries(saved).filter(([key, quantity]) =>
        variants.has(key) && Number.isSafeInteger(quantity) && quantity > 0
      ));
    } catch {
      return new Map();
    }
  }

  const cart = readCart();
  const reserveBasket = new Map();
  let menuMode = "";

  function announce(message) {
    if (liveStatus) liveStatus.textContent = message;
  }

  function updateCartStorage() {
    try {
      localStorage.setItem(cartKey, JSON.stringify(Object.fromEntries(cart)));
    } catch {
      // The order still works when storage is disabled.
    }
  }

  function changeQuantity(basket, key, amount) {
    const quantity = (basket.get(key) || 0) + amount;
    if (quantity > 0) basket.set(key, quantity);
    else basket.delete(key);
    if (basket === cart) {
      updateCartStorage();
      clearPreparedOrder();
    } else {
      clearPreparedReservation();
    }
  }

  function variantControl(dish) {
    if (dish.variants.length === 1) {
      const label = dish.variants[0].label;
      return label ? `<span class="dish-variant">${escape(label)}</span>` : "";
    }
    return `<label class="dish-variant">Порция <select data-variant aria-label="Порция — ${escape(dish.name)}">
      ${dish.variants.map((variant, index) =>
        `<option value="${index}">${escape(variant.label)} · ${priceText(variant.price)}</option>`
      ).join("")}
    </select></label>`;
  }

  function dishActions(dish) {
    return `<div class="dish-actions">
      ${variantControl(dish)}
      <strong class="dish-price" data-price>${priceText(dish.variants[0].price)}</strong>
      <button type="button" class="button button-primary dish-add" data-add-dish
        aria-label="Добавить в корзину — ${escape(dish.name)}">Добавить</button>
    </div>`;
  }

  function dishCard(dish) {
    const id = escape(dish.id);
    const name = escape(dish.name);
    const image = dish.image ? `<button type="button" class="dish-photo" data-dish-open="${id}" aria-label="Подробнее — ${name}">
      <img src="${escape(dish.image)}" alt="" loading="lazy" decoding="async">
    </button>` : "";
    return `<article class="dish-card dish" data-entry="${id}">
      ${image}
      <div class="dish-body dish-info">
        <h3 class="dish-title"><button type="button" class="button-text dish-name" data-dish-open="${id}">${name}</button></h3>
        <p class="dish-description">${escape(dish.description)}</p>
        ${dishActions(dish)}
      </div>
    </article>`;
  }

  const menuSections = [
    { label: "Блюда", headingId: "menu-dishes", groups: groups.filter(group => group.kind === "food") },
    { label: "Напитки", headingId: "menu-drinks", groups: groups.filter(group => group.kind === "drinks") },
  ];

  menu.innerHTML = `
    <div class="cart-summary" data-reserve-mode hidden>
      <div><strong>Блюда к приходу</strong> <span data-reserve-count></span></div>
      <div class="form-actions">
        <a class="button button-secondary" href="#reserve" data-menu-return>Вернуться к брони</a>
        <button type="button" class="button-text" data-order-pick>Обычный заказ</button>
      </div>
    </div>
    <div class="cart-summary" data-order-mode hidden>
      <a class="button button-secondary" href="#order" data-menu-return>Вернуться к заказу</a>
    </div>
    <nav class="menu-tabs" aria-label="Быстрый переход по меню">
      ${menuSections.filter(section => section.groups.length).map(section =>
        `<a class="menu-tab" href="#${escape(section.headingId || `menu-category-${section.groups[0].id}`)}">${section.label}</a>`
      ).join("")}
    </nav>
    ${menuSections.map(section => `
      ${section.headingId ? `<h2 class="menu-section-heading" id="${section.headingId}" tabindex="-1">${section.label}</h2>` : ""}
      ${section.groups.map(group => `
        <section class="menu-category" id="menu-category-${escape(group.id)}" tabindex="-1">
          ${group.name === section.label ? "" : `<h2>${escape(group.name)}</h2>`}
          <div class="dish-grid menu-grid">${group.items.map(dishCard).join("")}</div>
        </section>
      `).join("")}
    `).join("")}`;

  const date = new Date();
  const today = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  const phoneField = `<label class="field form-field">Телефон
    <input name="phone" type="tel" inputmode="tel" autocomplete="off" minlength="7" maxlength="24" placeholder="+7 999 123-45-67" required>
  </label>`;

  const preparedActions = `<div class="form-actions">
    ${whatsappChat ? `<a class="button button-primary" data-whatsapp-launch target="_blank" rel="noopener noreferrer">Открыть WhatsApp</a>` : ""}
    <button type="button" class="button button-secondary" data-copy-message>Скопировать текст</button>
    <p class="mini-note" data-copy-feedback role="status"></p>
  </div>`;

  const whatsappInstructions = "WhatsApp откроется с готовым текстом. Нажмите «Отправить» в чате.";

  reservation.innerHTML = `
    <form class="reserve-form" autocomplete="off">
      <div class="form-grid">
        <label class="field form-field">Дата <input name="date" type="date" min="${today}" required></label>
        <label class="field form-field">Время <input name="time" type="time" required></label>
        <label class="field form-field">Гостей <input name="guests" type="number" min="1" step="1" value="2" required></label>
      </div>
      <label class="reserve-option"><input name="preorder" type="checkbox" aria-controls="reserve-basket"> Добавить блюда к приходу</label>
      <div class="cart-summary" id="reserve-basket" hidden>
        <div class="cart-items" data-reserve-lines></div>
        <div class="form-actions">
          <a class="button button-secondary" href="#menu" data-reserve-pick>Выбрать блюда</a>
          <strong data-reserve-total hidden></strong>
        </div>
      </div>
      <div class="form-grid">
        <label class="field form-field">Имя <input name="name" maxlength="80" required></label>
        ${phoneField}
      </div>
      <div class="form-actions">
        <button type="submit" class="button button-primary" aria-describedby="reserve-demo-note">${whatsappChat ? "Открыть бронь в WhatsApp" : "Посмотреть заявку"}</button>
      </div>
      <p class="mini-note" id="reserve-demo-note">${whatsappChat ? `${whatsappInstructions} Бронь подтвердит кафе.` : "Заявка доступна для просмотра и копирования."}</p>
    </form>
    <section class="demo-result order-message" data-reserve-result aria-labelledby="reserve-message-heading" hidden>
      <h3 id="reserve-message-heading" tabindex="-1">Заявка на бронь</h3>
      <pre data-reserve-message></pre>
      ${preparedActions}
    </section>`;

  const reserveForm = reservation.querySelector("form");
  const reserveOption = reserveForm.elements.preorder;
  const reserveLines = reservation.querySelector("[data-reserve-lines]");
  const reserveTotal = reservation.querySelector("[data-reserve-total]");
  const reserveResult = reservation.querySelector("[data-reserve-result]");
  const reserveHeading = reservation.querySelector("#reserve-message-heading");
  const reserveMessage = reservation.querySelector("[data-reserve-message]");
  const reserveMode = menu.querySelector("[data-reserve-mode]");
  const orderMode = menu.querySelector("[data-order-mode]");

  const closeButton = `<button type="button" class="dialog-close" data-dialog-close aria-label="Закрыть">×</button>`;
  const totalsMarkup = `<dl class="cart-totals">
    <div><dt>Блюда и напитки</dt><dd data-cart-subtotal></dd></div>
    <div data-cart-delivery-row hidden><dt>Доставка</dt><dd>Уточняется</dd></div>
    <div class="cart-total"><dt>Предварительно</dt><dd data-cart-total></dd></div>
  </dl>`;

  cartDialog.setAttribute("aria-labelledby", "cart-title");
  cartDialog.innerHTML = `<div class="dialog-content dialog-panel">
    <header class="dialog-header"><h2 id="cart-title">Корзина</h2>${closeButton}</header>
    <div class="cart-items" data-cart-lines></div>
    ${totalsMarkup}
    <div class="form-actions"><a class="button button-primary" href="#order" data-cart-checkout>Перейти к оформлению</a></div>
  </div>`;

  order.innerHTML = `
    <form class="order-summary" autocomplete="off">
      <div class="cart-summary">
        <h3>Ваш заказ</h3>
        <div class="cart-items" data-order-lines></div>
        <div class="form-actions"><a class="button button-secondary" href="#menu" data-order-pick>Выбрать блюда</a></div>
      </div>
      <fieldset class="mode-list">
        <legend>Как получить заказ</legend>
        <label><input type="radio" name="fulfillment" value="pickup" checked> Самовывоз</label>
        <label><input type="radio" name="fulfillment" value="delivery"> Доставка</label>
      </fieldset>
      <div class="form-grid">
        <label class="field form-field">Дата <small>по желанию</small> <input type="date" name="date" min="${today}"></label>
        <label class="field form-field">Время <small>по желанию</small> <input type="time" name="time"></label>
        <label class="field form-field" data-delivery-address hidden>Адрес доставки <input name="address" maxlength="200" disabled></label>
        <label class="field form-field">Имя <input name="name" maxlength="80" required></label>
        ${phoneField}
      </div>
      ${totalsMarkup}
      <div class="form-actions"><button type="submit" class="button button-primary" aria-describedby="order-demo-note" disabled>${whatsappChat ? "Открыть заказ в WhatsApp" : "Посмотреть заказ"}</button></div>
      <p class="mini-note" id="order-demo-note">${whatsappChat ? whatsappInstructions : "Заказ доступен для просмотра и копирования."}</p>
    </form>
    <section class="demo-result order-message" data-order-result aria-labelledby="order-message-heading" hidden>
      <h3 id="order-message-heading" tabindex="-1">Готовый текст заказа</h3>
      <pre data-order-message></pre>
      ${preparedActions}
    </section>`;

  const checkout = order.querySelector("form");
  const orderSubmit = checkout.querySelector('[type="submit"]');
  const orderLines = order.querySelector("[data-order-lines]");
  const orderResult = order.querySelector("[data-order-result]");
  const orderHeading = order.querySelector("#order-message-heading");
  const orderMessage = order.querySelector("[data-order-message]");
  const cartLines = cartDialog.querySelector("[data-cart-lines]");
  const totalsPanels = [order, cartDialog].map(mount => ({
    subtotal: mount.querySelector("[data-cart-subtotal]"),
    deliveryRow: mount.querySelector("[data-cart-delivery-row]"),
    total: mount.querySelector("[data-cart-total]"),
  }));

  for (const [result, message] of [[reserveResult, reserveMessage], [orderResult, orderMessage]]) {
    const feedback = result.querySelector("[data-copy-feedback]");
    result.querySelector("[data-copy-message]").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(message.textContent);
        feedback.textContent = "Текст скопирован.";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(message);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        feedback.textContent = "Текст выделен. Скопируйте его с помощью устройства.";
      }
    });
  }

  function showPreparedRequest(result, output, heading, message) {
    output.textContent = message;
    result.hidden = false;
    heading.focus();

    if (whatsappChat) {
      const link = result.querySelector("[data-whatsapp-launch]");
      link.href = `${whatsappChat}?text=${encodeURIComponent(message)}`;
      window.open(link.href, "_blank", "noopener,noreferrer");
    }
  }

  function rows(basket, emptyMessage) {
    return [...basket].map(([key, quantity]) => {
      const variant = variants.get(key);
      const name = escape(variant.dish.name);
      return `<div class="cart-row cart-line">
        <div><strong>${name}</strong><p>${variant.label ? `${escape(variant.label)} · ` : ""}${priceText(variant.price)}</p></div>
        <div class="quantity-stepper quantity" role="group" aria-label="Количество — ${name}">
          <button type="button" data-step="-1" data-key="${escape(key)}" aria-label="Убрать одну порцию — ${name}">−</button>
          <span>${quantity}</span>
          <button type="button" data-step="1" data-key="${escape(key)}" aria-label="Добавить одну порцию — ${name}">+</button>
        </div>
        <strong>${priceText(variant.price, quantity)}</strong>
      </div>`;
    }).join("") || `<p class="mini-note">${emptyMessage}</p>`;
  }

  function refreshTotals() {
    const delivery = checkout.elements.fulfillment.value === "delivery";
    const address = checkout.elements.address;
    address.disabled = !delivery;
    address.required = delivery;
    address.closest("label").hidden = !delivery;
    const subtotal = basketPrice(cart);
    for (const panel of totalsPanels) {
      panel.subtotal.textContent = subtotal;
      panel.deliveryRow.hidden = !delivery;
      panel.total.textContent = delivery ? "Уточняется" : subtotal;
    }
  }

  function refreshCart() {
    const quantity = count(cart);
    for (const badge of document.querySelectorAll("[data-cart-count]")) {
      badge.hidden = quantity === 0;
      badge.textContent = quantity;
    }
    cartLines.innerHTML = rows(cart, "Корзина пока пустая. Добавьте блюда из меню.");
    orderLines.innerHTML = rows(cart, "Добавьте блюда из меню, чтобы оформить заказ.");
    orderSubmit.disabled = quantity === 0;
    refreshTotals();
  }

  function clearPreparedOrder() {
    orderResult.hidden = true;
    orderMessage.textContent = "";
    orderResult.querySelector("[data-whatsapp-launch]")?.removeAttribute("href");
    orderResult.querySelector("[data-copy-feedback]").textContent = "";
  }

  function clearPreparedReservation() {
    reserveResult.hidden = true;
    reserveMessage.textContent = "";
    reserveResult.querySelector("[data-whatsapp-launch]")?.removeAttribute("href");
    reserveResult.querySelector("[data-copy-feedback]").textContent = "";
  }

  function refreshReserve() {
    const quantity = count(reserveBasket);
    const subtotal = basketPrice(reserveBasket);
    reserveLines.innerHTML = rows(reserveBasket, "Пока без блюд.");
    reserveTotal.hidden = quantity === 0;
    reserveTotal.textContent = subtotal;
    menu.querySelector("[data-reserve-count]").textContent = quantity ? `· ${quantity} · ${subtotal}` : "";
    reservation.querySelector("#reserve-basket").hidden = !reserveOption.checked;
  }

  function setMenuMode(mode) {
    menuMode = mode;
    reserveMode.hidden = mode !== "reserve";
    orderMode.hidden = mode !== "order";
    for (const button of menu.querySelectorAll("[data-add-dish]")) {
      const dish = dishes.get(button.closest("[data-entry]").dataset.entry);
      button.setAttribute("aria-label", `Добавить ${mode === "reserve" ? "к брони" : "в корзину"} — ${dish.name}`);
    }
  }

  let openDialog = null;
  let dialogOpener = null;
  let returningFromDialog = false;
  let queuedDialog = null;
  const historyToken = `restaurant-dialog-${Date.now()}`;

  function showDialog(dialog, opener) {
    if (returningFromDialog) {
      queuedDialog = { dialog, opener };
      return;
    }
    dialogOpener = opener;
    openDialog = dialog;
    dialog.showModal();
    history.pushState({ ...history.state, restaurantDialog: historyToken }, "");
  }

  function closeDialog(dialog, goBack = true) {
    if (openDialog !== dialog) return;
    const opener = dialogOpener;
    openDialog = null;
    dialogOpener = null;
    dialog.close();
    if (goBack && history.state?.restaurantDialog === historyToken) {
      returningFromDialog = true;
      history.back();
    }
    opener?.focus({ preventScroll: true });
  }

  function proceedToOrder(hash) {
    setMenuMode("");
    const state = { ...history.state };
    delete state.restaurantDialog;
    history.replaceState(state, "", hash);
    dialogOpener = null;
    closeDialog(cartDialog, false);
    const section = document.getElementById(hash.slice(1));
    section.scrollIntoView();
    const heading = section.querySelector("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  for (const dialog of [cartDialog, dishDialog]) {
    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.closest("[data-dialog-close]")) closeDialog(dialog);
    });
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      closeDialog(dialog);
    });
  }

  addEventListener("popstate", () => {
    if (returningFromDialog) {
      returningFromDialog = false;
      const next = queuedDialog;
      queuedDialog = null;
      if (next) showDialog(next.dialog, next.opener);
    } else if (openDialog && history.state?.restaurantDialog !== historyToken) {
      closeDialog(openDialog, false);
    }
  });

  function openDish(dish, button) {
    dishDialog.setAttribute("aria-labelledby", "dish-dialog-title");
    const image = dish.image ? `<img class="dish-detail-photo" src="${escape(dish.image)}" alt="${escape(dish.name)}" loading="lazy" decoding="async">` : "";
    dishDialog.innerHTML = `<div class="dialog-content dialog-panel" data-entry="${escape(dish.id)}">
      <header class="dialog-header"><h2 id="dish-dialog-title">${escape(dish.name)}</h2>${closeButton}</header>
      ${image}
      <p class="dish-description">${escape(dish.description)}</p>
      ${dishActions(dish)}
      <p class="form-message" data-dish-feedback role="status"></p>
    </div>`;
    dishDialog.querySelector("[data-add-dish]").setAttribute(
      "aria-label", `Добавить ${menuMode === "reserve" ? "к брони" : "в корзину"} — ${dish.name}`
    );
    showDialog(dishDialog, button);
  }

  function changeVariant(event) {
    if (!event.target.matches("[data-variant]")) return;
    const entry = event.target.closest("[data-entry]");
    const variant = variants.get(`${entry.dataset.entry}:${event.target.value}`);
    entry.querySelector("[data-price]").textContent = priceText(variant.price);
  }

  const addFeedbackTimers = new WeakMap();

  function addDish(button) {
    const entry = button.closest("[data-entry]");
    const key = `${entry.dataset.entry}:${entry.querySelector("[data-variant]")?.value ?? 0}`;
    const dish = variants.get(key).dish;
    const addingToReservation = menuMode === "reserve";
    const basket = addingToReservation ? reserveBasket : cart;
    changeQuantity(basket, key, 1);
    if (addingToReservation) refreshReserve();
    else refreshCart();
    const message = `«${dish.name}» ${addingToReservation ? "в брони" : "в корзине"}. Порций ${basket.get(key)}.`;
    const feedback = entry.querySelector("[data-dish-feedback]");
    if (feedback) feedback.textContent = message;
    else announce(message);
    clearTimeout(addFeedbackTimers.get(button));
    button.textContent = "Добавлено";
    addFeedbackTimers.set(button, setTimeout(() => { button.textContent = "Добавить"; }, 1200));
  }

  function stepQuantity(button, basket, refresh, lines) {
    const key = button.dataset.key;
    const before = [...lines.querySelectorAll("[data-step]")].indexOf(button);
    changeQuantity(basket, key, Number(button.dataset.step));
    refresh();
    const controls = [...lines.querySelectorAll("[data-step]")];
    const next = controls.find(control => control.dataset.key === key && control.dataset.step === button.dataset.step);
    (next || controls[Math.min(before, controls.length - 1)] || lines.parentElement.querySelector("[data-dialog-close], [data-reserve-pick], [data-order-pick]"))?.focus();
    const name = variants.get(key).dish.name;
    const remaining = basket.get(key);
    announce(remaining ? `«${name}». Порций ${remaining}.` : `«${name}» удалено.`);
  }

  for (const mount of [menu, dishDialog]) mount.addEventListener("change", changeVariant);

  document.addEventListener("click", event => {
    const control = event.target.closest("button, a");
    if (!control) return;
    if (control.matches("[data-cart-open]")) {
      event.preventDefault();
      refreshCart();
      showDialog(cartDialog, control);
    } else if (control.matches("[data-cart-checkout]")) {
      event.preventDefault();
      proceedToOrder(control.hash);
    } else if (control.matches("[data-dish-open]")) {
      openDish(dishes.get(control.dataset.dishOpen), control);
    } else if (control.matches("[data-add-dish]")) {
      addDish(control);
    } else if (control.matches("[data-reserve-pick]")) {
      setMenuMode("reserve");
    } else if (control.matches("[data-order-pick]")) {
      setMenuMode("order");
    } else if (control.matches("[data-menu-return]")) {
      setMenuMode("");
    } else if (control.matches("[data-step]")) {
      const lines = control.closest(".cart-items");
      if (lines === reserveLines) stepQuantity(control, reserveBasket, refreshReserve, lines);
      else stepQuantity(control, cart, refreshCart, lines);
    }
  });

  checkout.addEventListener("input", clearPreparedOrder);
  checkout.addEventListener("change", refreshTotals);
  checkout.addEventListener("submit", event => {
    event.preventDefault();
    if (!cart.size) return;
    const form = checkout.elements;
    const delivery = form.fulfillment.value === "delivery";
    const date = form.date.value.split("-").reverse().join(".");
    const requested = [date, form.time.value].filter(Boolean).join(" к ");
    const subtotal = basketPrice(cart);
    const message = [
      "Здравствуйте! Хочу заказать:",
      ...messageItems(cart),
      "",
      `Получение: ${delivery ? "доставка" : "самовывоз"}`,
      `Когда: ${requested || "по согласованию"}`,
      ...(delivery ? [`Адрес: ${form.address.value.trim()}`] : []),
      `Имя: ${form.name.value.trim()}`,
      `Телефон: ${form.phone.value.trim()}`,
      "",
      `Блюда и напитки: ${subtotal}`,
      ...(delivery ? ["Доставка и итоговая сумма уточняются."] : []),
      "Подтвердите, пожалуйста, наличие, сумму и время.",
    ].join("\n");
    showPreparedRequest(orderResult, orderMessage, orderHeading, message);
  });

  reserveOption.addEventListener("change", () => {
    if (!reserveOption.checked && menuMode === "reserve") setMenuMode("");
    refreshReserve();
  });

  reserveForm.addEventListener("input", clearPreparedReservation);
  reserveForm.addEventListener("submit", event => {
    event.preventDefault();
    const selected = new FormData(reserveForm);
    const formattedDate = selected.get("date").split("-").reverse().join(".");
    const message = [
      "Здравствуйте! Хочу забронировать столик.",
      `Дата: ${formattedDate}`,
      `Время: ${selected.get("time")}`,
      `Гостей: ${selected.get("guests")}`,
      `Имя: ${selected.get("name").trim()}`,
      `Телефон: ${selected.get("phone").trim()}`,
      ...(reserveOption.checked && reserveBasket.size ? [
        "",
        "Блюда к приходу:",
        ...messageItems(reserveBasket),
        `Предварительно за блюда: ${basketPrice(reserveBasket)}`,
      ] : []),
      "",
      "Подтвердите, пожалуйста, бронь.",
    ].join("\n");
    showPreparedRequest(reserveResult, reserveMessage, reserveHeading, message);
  });

  refreshCart();
  refreshReserve();
  if (["#menu-dishes", "#menu-drinks"].includes(location.hash) || location.hash.startsWith("#menu-category-")) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
})();
