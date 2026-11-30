export function extractGtmId(value) {
  const match = String(value || '').toUpperCase().match(/GTM-[A-Z0-9]+/);
  return match ? match[0] : '';
}

export function extractGaId(value) {
  const match = String(value || '').toUpperCase().match(/\bG-[A-Z0-9]+/);
  return match ? match[0] : String(value || '').trim();
}

export function extractPixelId(value) {
  const match = String(value || '').match(/\b\d{8,20}\b/);
  return match ? match[0] : String(value || '').trim();
}
