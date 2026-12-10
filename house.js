const menuToggle = document.querySelector('.menu-toggle');
const mainMenu = document.querySelector('#main-menu');

menuToggle?.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  mainMenu?.classList.toggle('is-open', open);
});

mainMenu?.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  mainMenu.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Открыть меню');
});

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
