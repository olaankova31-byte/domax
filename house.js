const gallery = document.querySelector('.productPage__sliderMain');
const slides = [...gallery.querySelectorAll('.productPage__sliderMainItem')];
const thumbs = [...document.querySelectorAll('.productPage__sliderNavItem')];

thumbs.forEach((thumb, index) => {
  thumb.addEventListener('click', () => {
    if (gallery.classList.contains('slick-initialized')) return;

    slides.forEach((slide, slideIndex) => slide.classList.toggle('is-fallback-active', slideIndex === index));
    thumbs.forEach((item, thumbIndex) => item.classList.toggle('is-fallback-active', thumbIndex === index));
  });
});

document.querySelectorAll('.service-option-toggle').forEach(button => {
  const card = button.closest('.productPageExpand__accordionItem');
  const label = button.lastElementChild;

  const syncSelection = () => {
    const selected = card.classList.contains('active');
    label.textContent = selected ? 'Добавлено' : 'Добавить';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${label.textContent}: ${card.dataset.title}`);
    button.title = selected ? 'Убрать услугу из расчёта' : '';
  };

  syncSelection();
  new MutationObserver(syncSelection).observe(card, { attributes: true, attributeFilter: ['class'] });
});

const deliveryOptions = document.querySelector('.productPageExpand__deliveryContent');
const deliveryNote = document.querySelector('.productPageExpand__asideDeliveryText');
const deliveryRemove = document.querySelector('.productPageExpand__asideDeliveryRemove');

function updateDeliverySelection() {
  const selected = deliveryOptions.querySelector('input:checked');
  const hasDelivery = selected?.dataset.calc === 'percent' || Number(selected?.dataset.price) > 0;
  const needsEstimate = selected && selected.value !== 'samara' && !hasDelivery;
  deliveryNote.textContent = needsEstimate ? 'доставка рассчитывается индивидуально' :
    hasDelivery ? 'с учётом доставки материалов' : 'без учёта доставки материалов';
  deliveryRemove.hidden = !hasDelivery;
}

deliveryOptions.addEventListener('change', updateDeliverySelection);
deliveryRemove.addEventListener('click', () => {
  const selected = deliveryOptions.querySelector('input:checked');
  if (!selected) return;

  selected.checked = false;
  selected.dispatchEvent(new Event('change', { bubbles: true }));
  selected.focus({ preventScroll: true });
});

updateDeliverySelection();
window.addEventListener('pageshow', updateDeliverySelection);
