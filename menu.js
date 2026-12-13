const menuToggle = document.querySelector('.menu-toggle');
const mainMenu = document.querySelector('#main-menu');
const mobileMenu = window.matchMedia('(max-width: 620px)');
const projectsBar = document.querySelector('.mobile-projects-bar');
const companyNav = mainMenu.querySelector('.company-nav');
const companyToggle = companyNav?.querySelector('.company-nav-toggle');
const companyPanel = companyNav?.querySelector('.company-panel');
const backgroundContent = document.querySelectorAll(
  '.hero-copy, .mobile-hero-photo, .hero-tour-button, main, .productPage, .productPage__wrapper, footer',
);

function setMenuOpen(open) {
  mainMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  if (!open && companyPanel) setCompanyOpen(false);
  document.body.classList.toggle('mobile-menu-open', open);
  backgroundContent.forEach(element => { element.inert = open; });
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
document.querySelector('.site-header .brand')?.addEventListener('click', () => setMenuOpen(false));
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

mobileMenu.addEventListener('change', () => setMenuOpen(false));
