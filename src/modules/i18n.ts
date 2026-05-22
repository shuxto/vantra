import { translations, FLAG_TO_LANG, type LangCode } from '../data/translations';

function apply(lang: string): void {
  const t = translations[lang as LangCode] ?? {};
  const en = translations.en;

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n!;
    const val = t[key as keyof typeof en] ?? en[key as keyof typeof en];
    if (val !== undefined) el.textContent = val;
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-html]').forEach(el => {
    const key = el.dataset.i18nHtml!;
    const val = t[key as keyof typeof en] ?? en[key as keyof typeof en];
    if (val !== undefined) el.innerHTML = val;
  });

  document.querySelectorAll<HTMLInputElement>('[data-i18n-ph]').forEach(el => {
    const key = el.dataset.i18nPh!;
    const val = t[key as keyof typeof en] ?? en[key as keyof typeof en];
    if (val !== undefined) el.placeholder = val;
  });
}

export const i18n = { apply, flagToLang: FLAG_TO_LANG };
