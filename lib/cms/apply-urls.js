export const APPLY_BASE = 'https://www.asasengg.ae';

export function publicApplyUrl(slug = '') {
  const id = String(slug || '').trim();
  if (!id || id === 'general') return `${APPLY_BASE}/apply`;
  return `${APPLY_BASE}/en/careers/${encodeURIComponent(id)}`;
}

export function publicApplyPageUrl(locale = 'en', slug = '') {
  const lang = locale === 'ar' ? 'ar' : 'en';
  const id = String(slug || '').trim();
  if (!id || id === 'general') return `${APPLY_BASE}/${lang}/careers#apply`;
  return `${APPLY_BASE}/${lang}/careers/${encodeURIComponent(id)}#apply`;
}
