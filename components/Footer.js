'use client';

import Image from 'next/image';
import Link from 'next/link';
import {ArrowRight, Mail, MapPin, MessageCircle, Phone} from 'lucide-react';
import {company, offices} from '@/data/company';
import {services} from '@/data/services';
import ThemeLogo from '@/components/theme/ThemeLogo';
import SocialIconLinks from '@/components/social/SocialIconLinks';
import {t, tNav} from '@/lib/i18n/ui';
import {openCookieSettings} from '@/lib/cookies/consent';

const OFFICE_LABEL_KEYS = {
  'abu-dhabi': 'abuDhabiOffice',
  dubai: 'dubaiOffice',
  syria: 'syriaOffice',
};

const CERTIFICATION_BADGES = [
  {
    src: '/assets/asas/certifications/iso-9001-2015.webp',
    altKey: 'iso9001Alt',
    width: 96,
    height: 80,
  },
  {
    src: '/assets/asas/certifications/iso-14001-2015.webp',
    altKey: 'iso14001Alt',
    width: 96,
    height: 80,
  },
  {
    src: '/assets/asas/certifications/iso-45001-2018.webp',
    altKey: 'iso45001Alt',
    width: 96,
    height: 80,
  },
  {
    src: '/assets/asas/certifications/uscb-5169.webp',
    altKey: 'uscbAlt',
    width: 80,
    height: 80,
  },
];

const CERTIFICATES_PDF = '/downloads/asas-iso-certificates.pdf';

const companyLinkKeys = [
  ['About', 'about'],
  ['Projects', 'projects'],
  ['Gallery', 'gallery'],
  ['Videos', 'videos'],
  ['Portfolio', 'portfolio'],
  ['Team', 'team'],
  ['Sectors', 'sectors'],
  ['Blog', 'blog'],
  ['Careers', 'careers'],
  ['Downloads', 'downloads'],
  ['Contact', 'contact'],
  ['Project Enquiry', 'project-enquiry'],
];

function normalizeFooterLinks(companyLinks) {
  if (!Array.isArray(companyLinks) || !companyLinks.length) return companyLinkKeys;
  // Legacy [key, path] tuples
  if (Array.isArray(companyLinks[0])) return companyLinks;
  return [...companyLinks]
    .filter((link) => link && !link.hidden && link.path)
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
    .map((link) => ({
      path: link.path,
      labelEn: link.labelEn || link.label || link.path,
      labelAr: link.labelAr || link.labelEn || link.path,
    }));
}

export default function Footer({
  locale,
  companyData,
  featuredServices,
  companyLinks,
  branding,
  footerCta,
}) {
  const ar = locale === 'ar';
  const companyInfo = companyData || company;
  const footerServices =
    Array.isArray(featuredServices) && featuredServices.length
      ? featuredServices
      : services.filter((service) => service.featured).slice(0, 7);
  const links = normalizeFooterLinks(companyLinks);

  return (
    <footer className="site-footer asas-footer">
      <div className="asas-footer-shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="footer-logo" href={`/${locale}`} aria-label={t('homeAria', locale)}>
              <ThemeLogo
                appearance="dark"
                alt={ar ? companyInfo.nameAr : companyInfo.name}
                width={62}
                height={62}
                lightSrc={branding?.footerLogo || branding?.lightLogo}
                darkSrc={branding?.footerLogo || branding?.darkLogo}
              />
            </Link>
            <p className="footer-company-name">{ar ? companyInfo.nameAr : companyInfo.name}</p>
            <p className="footer-description">
              {ar ? companyInfo.descriptionAr : companyInfo.description}
            </p>
            <div className="footer-credentials">
              <span>{t('established2009', locale)}</span>
              <span>{t('abuDhabiUae', locale)}</span>
              <span>{t('mirGroup', locale)}</span>
            </div>
            <div className="footer-social">
              <p className="footer-social-label">{t('followAsas', locale)}</p>
              <nav aria-label={ar ? 'وسائل التواصل الاجتماعي' : 'Social media'}>
                <SocialIconLinks variant="footer" locale={locale} />
              </nav>
            </div>
          </div>

          <nav
            className="footer-column footer-services"
            aria-label={t('services', locale)}
          >
            <h3>{t('services', locale)}</h3>
            {footerServices.map((service) => (
              <Link href={`/${locale}/services/${service.slug}`} key={service.slug}>
                {ar ? service.titleAr : service.title}
              </Link>
            ))}
          </nav>

          <nav
            className="footer-column footer-company"
            aria-label={t('company', locale)}
          >
            <h3>{t('company', locale)}</h3>
            {links.map((link) => {
              const isTuple = Array.isArray(link);
              const path = isTuple ? link[1] : link.path;
              const label = isTuple
                ? tNav(link[0], locale)
                : ar
                  ? link.labelAr || link.labelEn
                  : link.labelEn;
              return (
                <Link href={`/${locale}/${path}`} key={path}>
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="footer-column footer-contact">
            <h3>{t('contactUs', locale)}</h3>
            {(Array.isArray(offices) && offices.length ? offices : [{id: 'abu-dhabi', address: companyInfo.address, addressAr: companyInfo.addressAr}]).map(
              (office) => {
                const labelKey = OFFICE_LABEL_KEYS[office.id];
                const label = labelKey
                  ? t(labelKey, locale)
                  : ar
                    ? `مكتب ${office.cityAr || office.city || ''}`
                    : `${office.city || 'Office'} office`;
                const address = ar ? office.addressAr || office.address : office.address;
                if (!address) return null;
                return (
                  <div className="footer-contact-item" key={office.id}>
                    <MapPin aria-hidden="true" strokeWidth={1.75} />
                    <div>
                      <strong>{label}</strong>
                      <p>{address}</p>
                    </div>
                  </div>
                );
              },
            )}
            <div className="footer-contact-item">
              <Phone aria-hidden="true" strokeWidth={1.75} />
              <div>
                <strong>{t('callUs', locale)}</strong>
                <a href={`tel:${String(companyInfo.phone || '').replace(/\s/g, '')}`} dir="ltr">
                  {companyInfo.phone}
                </a>
              </div>
            </div>
            <div className="footer-contact-item">
              <MessageCircle aria-hidden="true" strokeWidth={1.75} />
              <div>
                <strong>{t('whatsapp', locale)}</strong>
                <a
                  href={`https://wa.me/${companyInfo.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                >
                  {t('messageAsas', locale)}
                </a>
              </div>
            </div>
            <div className="footer-contact-item">
              <Mail aria-hidden="true" strokeWidth={1.75} />
              <div>
                <strong>{t('email', locale)}</strong>
                <a href={`mailto:${companyInfo.email}`} dir="ltr">
                  {companyInfo.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-action">
          <div className="footer-action-copy">
            <span className="footer-action-eyebrow">
              {(ar ? footerCta?.eyebrowAr : footerCta?.eyebrowEn) || t('readyToStart', locale)}
            </span>
            <strong className="footer-action-title">
              {(ar ? footerCta?.titleAr : footerCta?.titleEn) || t('startNextProject', locale)}
            </strong>
            <p>{(ar ? footerCta?.bodyAr : footerCta?.bodyEn) || t('shareRequirements', locale)}</p>
          </div>
          <Link
            className="footer-action-link"
            href={`/${locale}/${footerCta?.href || 'project-enquiry'}`}
          >
            {(ar ? footerCta?.buttonAr : footerCta?.buttonEn) || t('projectEnquiry', locale)}
            <ArrowRight size={18} className={ar ? 'reverse-arrow' : ''} />
          </Link>
        </div>

        <section className="footer-accreditations" aria-label={t('certificationsAria', locale)}>
          <div className="footer-accreditations-copy">
            <span className="footer-accreditations-label">{t('certifications', locale)}</span>
            <a
              className="footer-accreditations-link"
              href={CERTIFICATES_PDF}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('viewCertificates', locale)}
            </a>
          </div>
          <ul className="footer-accreditations-list">
            {CERTIFICATION_BADGES.map((badge) => (
              <li key={badge.src}>
                <a
                  href={CERTIFICATES_PDF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-accreditation-badge"
                  title={t(badge.altKey, locale)}
                >
                  <Image
                    src={badge.src}
                    alt={t(badge.altKey, locale)}
                    width={badge.width}
                    height={badge.height}
                    className="footer-accreditation-img"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="footnote">
          <span>
            © {new Date().getFullYear()}{' '}
            {ar ? companyInfo.nameAr : companyInfo.name || 'ASAS Engineering & Project Management Consultancy'}
          </span>
          <span className="footer-legal">
            <Link href={`/${locale}/privacy`}>{t('privacy', locale)}</Link>
            <i aria-hidden="true">·</i>
            <Link href={`/${locale}/terms`}>{t('terms', locale)}</Link>
            <i aria-hidden="true">·</i>
            <button type="button" className="cookie-settings-btn" onClick={openCookieSettings}>
              {t('cookieSettings', locale)}
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
