export function initNav(): void {
  const btn = document.getElementById('burgerBtn') as HTMLButtonElement | null;
  const nav = document.getElementById('mobNav') as HTMLElement | null;
  if (!btn || !nav) return;

  function openMenu(): void {
    btn?.classList.add('open');
    nav?.classList.add('open');
    document.body.classList.add('nav-open');
    btn?.setAttribute('aria-expanded', 'true');
    btn?.setAttribute('aria-label', 'Close navigation');
  }

  function closeMenu(): void {
    btn?.classList.remove('open');
    nav?.classList.remove('open');
    document.body.classList.remove('nav-open');
    btn?.setAttribute('aria-expanded', 'false');
    btn?.setAttribute('aria-label', 'Open navigation');
  }

  btn.addEventListener('click', e => {
    e.stopPropagation();
    btn.classList.contains('open') ? closeMenu() : openMenu();
  });

  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  document.addEventListener('click', e => {
    if (nav.classList.contains('open') && !nav.contains(e.target as Node) && e.target !== btn) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  window.matchMedia('(min-width: 981px)').addEventListener('change', e => {
    if (e.matches) closeMenu();
  });
}
