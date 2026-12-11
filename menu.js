const menuToggle = document.querySelector('.menu-toggle');
const mainMenu = document.querySelector('#main-menu');
const mobileMenu = window.matchMedia('(max-width: 620px)');
const projectsBar = document.querySelector('.mobile-projects-bar');
const backgroundContent = projectsBar
  ? document.querySelectorAll('.hero-copy, .mobile-quiz-button, .mobile-hero-photo, main, footer')
  : [];

function setMenuOpen(open) {
  mainMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  if (projectsBar) {
    document.body.classList.toggle('mobile-menu-open', open);
    backgroundContent.forEach(element => { element.inert = open; });
  }
}

menuToggle.addEventListener('click', () => setMenuOpen(!mainMenu.classList.contains('is-open')));
mainMenu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
projectsBar?.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.querySelector('.hero--home .brand')?.addEventListener('click', () => setMenuOpen(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mainMenu.classList.contains('is-open') && !document.querySelector('dialog:modal')) {
    setMenuOpen(false);
    menuToggle.focus({ preventScroll: true });
  }
});

if (!projectsBar) {
  const menuSlot = menuToggle.parentElement;
  const menuObserver = new IntersectionObserver(entries => {
    const entry = entries.at(-1);
    const pinned = mobileMenu.matches && entry.boundingClientRect.top < entry.rootBounds.top;
    menuToggle.classList.toggle('is-pinned', pinned);
    mainMenu.classList.toggle('is-pinned', pinned);
  }, { rootMargin: '-12px 0px 0px', threshold: 1 });

  menuObserver.observe(menuSlot);
  mobileMenu.addEventListener('change', () => {
    menuObserver.unobserve(menuSlot);
    menuObserver.observe(menuSlot);
  });
}
mobileMenu.addEventListener('change', () => setMenuOpen(false));
