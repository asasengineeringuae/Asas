import {socialLinks, socialNetworks} from '@/data/socialLinks';

function isCompanyLinkedInPath(pathname) {
  const path = String(pathname || '').replace(/\/+$/, '') || '/';
  return path === '/' || path === '/home' || path.startsWith('/company');
}

/** Employee LinkedIn only — company pages and bare linkedin.com are ignored. */
export function employeeLinkedInUrl(member) {
  const candidates = [
    member?.linkedin_url,
    ...(Array.isArray(member?.social_links) ? member.social_links.map((item) => item?.url) : []),
  ];
  for (const url of candidates) {
    const value = String(url || '').trim();
    if (!value) continue;
    try {
      const parsed = new URL(value);
      if (!parsed.hostname.includes('linkedin.com')) continue;
      if (isCompanyLinkedInPath(parsed.pathname)) continue;
      return value;
    } catch {
      continue;
    }
  }
  return '';
}

/**
 * Public socials on employee surfaces:
 * LinkedIn = person; Instagram / Facebook / YouTube = company.
 */
export function resolveMemberPublicSocials(member, companySocials = socialLinks) {
  const personalLinkedIn = employeeLinkedInUrl(member);
  return socialNetworks
    .map((network) => {
      const companyHref = companySocials[network.id] || network.href || '';
      const href =
        network.id === 'linkedin' ? personalLinkedIn : companyHref;
      return {
        id: network.id,
        href,
        labelKey: network.labelKey,
        ariaKey: network.ariaKey,
      };
    })
    .filter((item) => item.href);
}
