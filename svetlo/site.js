const menu = document.querySelector('.menu');
const navigation = document.querySelector('#site-menu');
if (menu && navigation) {
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Закрыть' : 'Меню';
    navigation.dataset.open = String(open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
}
const booking = document.querySelector('#booking');
if (booking) {
  const service = booking.querySelector('#request-service');
  const specialist = booking.querySelector('#request-specialist');
  const result = booking.querySelector('#booking-result');
  const summary = booking.querySelector('#booking-summary');
  const estimate = booking.querySelector('#request-estimate');
  const price = booking.querySelector('#request-price');
  const details = booking.querySelector('#request-price-details');
  const params = new URLSearchParams(location.search);
  function sync() {
    const previous = specialist.value;
    for (const option of specialist.options) {
      option.disabled = Boolean(option.value && service.value && !option.dataset.services.split(' ').includes(service.value));
    }
    if (previous && [...specialist.options].find(option => option.value === previous)?.disabled) {
      specialist.value = '';
    }
    result.hidden = true;
  }
  function showEstimate() {
    const option = service.selectedOptions[0];
    estimate.hidden = !option?.value;
    if (estimate.hidden) return;
    price.textContent = option.dataset.price === 'По плану' ? 'Стоимость уточняется после осмотра.' : `Пример стоимости: ${option.dataset.price}`;
    details.href = option.dataset.priceLink;
  }
  if ([...service.options].some(option => option.value && option.value === params.get('service'))) service.value = params.get('service');
  if ([...specialist.options].some(option => option.value && option.value === params.get('specialist'))) {
    specialist.value = params.get('specialist');
    const compatible = specialist.selectedOptions[0].dataset.services.split(' ');
    if (!service.value && compatible.length === 1) service.value = compatible[0];
  }
  sync();
  showEstimate();
  booking.addEventListener('change', (event) => {
    sync();
    if (event.target === service) showEstimate();
  });
  booking.addEventListener('submit', (event) => {
    event.preventDefault();
    const period = new FormData(booking).get('period');
    summary.textContent = [service.selectedOptions[0].textContent, specialist.value ? specialist.selectedOptions[0].textContent : 'специалист не выбран', period].join(' · ');
    result.hidden = false;
    result.focus();
  });
}
