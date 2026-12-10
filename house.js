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

document.addEventListener('DOMContentLoaded', () => {
  const gallery = document.querySelector('.productPage__sliderMain');
  const slides = [...(gallery?.querySelectorAll('.productPage__sliderMainItem') ?? [])];
  const thumbs = [...document.querySelectorAll('.productPage__sliderNavItem')];
  if (!slides.length || gallery.classList.contains('slick-initialized')) return;

  slides[0].classList.add('is-fallback-active');
  thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => {
      slides.forEach((slide, slideIndex) => slide.classList.toggle('is-fallback-active', slideIndex === index));
      thumbs.forEach((item, thumbIndex) => item.classList.toggle('active', thumbIndex === index));
    });
  });
});
