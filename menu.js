const menuToggle = document.querySelector('.menu-toggle');
const mainMenu = document.querySelector('#main-menu');
const mobileMenu = window.matchMedia('(max-width: 620px)');
const projectsBar = document.querySelector('.mobile-projects-bar');
const companyNav = mainMenu.querySelector('.company-nav');
const companyToggle = companyNav?.querySelector('.company-nav-toggle');
const companyPanel = companyNav?.querySelector('.company-panel');
const backgroundContent = projectsBar
  ? document.querySelectorAll('.hero-copy, .mobile-quiz-button, .mobile-hero-photo, .hero-tour-button, main, footer')
  : [];

function setMenuOpen(open) {
  mainMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  if (!open && companyPanel) setCompanyOpen(false);
  if (projectsBar) {
    document.body.classList.toggle('mobile-menu-open', open);
    backgroundContent.forEach(element => { element.inert = open; });
  }
}

function setCompanyOpen(open) {
  companyPanel.hidden = !open;
  companyToggle.setAttribute('aria-expanded', String(open));
}

if (companyNav) {
  companyToggle.addEventListener('click', () => setCompanyOpen(companyPanel.hidden));
  document.addEventListener('click', event => {
    if (!companyPanel.hidden && !companyNav.contains(event.target)) setCompanyOpen(false);
  });
}

menuToggle.addEventListener('click', () => setMenuOpen(!mainMenu.classList.contains('is-open')));
mainMenu.addEventListener('click', event => {
  if (event.target.closest('.company-panel [data-open]')) {
    const focusTarget = mobileMenu.matches ? menuToggle : companyToggle;
    setMenuOpen(false);
    focusTarget.focus({ preventScroll: true });
  } else if (event.target.closest('a')) setMenuOpen(false);
});
projectsBar?.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.querySelector('.hero--home .brand')?.addEventListener('click', () => setMenuOpen(false));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog:modal')) return;
  if (companyPanel && !companyPanel.hidden) {
    setCompanyOpen(false);
    companyToggle.focus({ preventScroll: true });
  } else if (mainMenu.classList.contains('is-open')) {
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
