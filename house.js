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

// Give every project option the same controls as the extra-services cards.
document.querySelectorAll('.productPageExpand__accordionItem[data-slug]').forEach(card => {
  const section = card.closest('.productPageExpand__accordion');
  const details = card.querySelector('.js-option-more');
  if (!section || !details) return;

  section.classList.add('service-options');
  details.textContent = 'Подробнее об услуге';
  if (card.querySelector('.service-option-toggle')) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button service-option-toggle';
  button.setAttribute('aria-pressed', 'false');
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.textContent = 'Добавить';
  button.append(icon, label);
  details.after(button);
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
