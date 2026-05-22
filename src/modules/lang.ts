import { i18n } from './i18n';

const FLAG_ISO: Record<string, string> = {
  us:'us', uk:'gb', de:'de', it:'it', am:'mx', cn:'cn',
  br:'br', id:'id', jp:'jp', cz:'cz', ru:'ru', eu:'fr',
  kr:'kr', tr:'tr', ge:'ge',
};
const CODE_MAP: Record<string, string> = {
  us:'EN', uk:'EN', de:'DE', it:'IT', am:'ES', cn:'ZH',
  br:'PT', id:'ID', jp:'JP', cz:'CZ', ru:'RU', eu:'FR',
  kr:'KR', tr:'TR', ge:'KA',
};

export function initLangSwitcher(): void {
  const sw       = document.getElementById('langSwitch');
  const btn      = document.getElementById('langBtn') as HTMLButtonElement | null;
  const menu     = document.getElementById('langMenu');
  const curFlag  = document.getElementById('langCurrentFlag');
  const curCode  = document.getElementById('langCurrentCode');
  if (!sw || !btn || !menu || !curFlag || !curCode) return;

  function closeMenu(): void {
    sw?.classList.remove('open');
    btn?.setAttribute('aria-expanded', 'false');
  }

  btn.addEventListener('click', e => {
    e.stopPropagation();
    sw.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(sw.classList.contains('open')));
  });

  document.querySelectorAll<HTMLElement>('.lang-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.lang-option').forEach(o => o.classList.remove('active'));
      opt.classList.add('active');

      const flag = opt.dataset.flag ?? 'us';
      if (curFlag) {
        curFlag.className = `flag fi fi-${FLAG_ISO[flag] ?? flag}`;
      }
      if (curCode) curCode.textContent = CODE_MAP[flag] ?? opt.dataset.code ?? 'EN';

      closeMenu();
      i18n.apply(i18n.flagToLang[flag] ?? 'en');
    });
  });

  document.addEventListener('click', e => {
    if (!sw.contains(e.target as Node)) closeMenu();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });
}
