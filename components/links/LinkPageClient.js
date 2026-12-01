'use client';

import {useState} from 'react';
import {Share2} from 'lucide-react';
import LinkPageIcon from '@/components/links/LinkPageIcon';

function visibleLinks(doc) {
  return [...(doc.links || [])]
    .filter((link) => link && !link.hidden && link.href && (link.titleEn || link.titleAr))
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

function resolveHref(href, locale) {
  const value = String(href || '').trim();
  if (!value) return '#';
  if (value.startsWith('mailto:') || value.startsWith('tel:') || value.startsWith('http')) return value;
  if (value.startsWith('/en/') || value.startsWith('/ar/')) return value;
  if (value.startsWith('/')) return `/${locale}${value === '/' ? '' : value}`;
  return value;
}

function avatarSrc(doc) {
  const raw = String(doc?.avatar || '').trim();
  if (!raw || raw.includes('asas-mark')) return '/brand/asas-logo-light.png';
  return raw;
}

export default function LinkPageClient({locale, doc}) {
  const ar = locale === 'ar';
  const [copied, setCopied] = useState(false);
  const links = visibleLinks(doc);
  const title = ar ? doc.titleAr || doc.titleEn : doc.titleEn;
  const bio = ar ? doc.bioAr || doc.bioEn : doc.bioEn;
  const handle = doc.handle ? `@${String(doc.handle).replace(/^@/, '')}` : '';

  async function onShare() {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({title: title || 'ASAS', url});
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* user cancelled */
    }
  }

  async function onOpen(link) {
    try {
      await fetch('/api/public/link-click', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id: link.id}),
      });
    } catch {
      /* tracking is optional */
    }
  }

  return (
    <div className="asas-linkpage" style={{background: doc.background || '#fafafa'}}>
      <div className="asas-linkpage-shell">
        <div className="asas-linkpage-topbar">
          <span>{handle || 'asasengg.ae'}</span>
          <button type="button" className="asas-linkpage-share" onClick={onShare} aria-label={ar ? 'مشاركة' : 'Share'}>
            <Share2 size={18} />
          </button>
        </div>
        {copied ? <p className="asas-linkpage-copied">{ar ? 'تم نسخ الرابط' : 'Link copied'}</p> : null}

        <header className="asas-linkpage-head">
          <div className="asas-linkpage-avatar-ring">
            <div className="asas-linkpage-avatar-inner">
              <img className="asas-linkpage-avatar" src={avatarSrc(doc)} alt="" />
            </div>
          </div>
          <div className="asas-linkpage-meta">
            {handle ? <p className="asas-linkpage-handle">{handle}</p> : null}
            {title ? <h1>{title}</h1> : null}
            {bio ? <p className="asas-linkpage-bio">{bio}</p> : null}
          </div>
        </header>

        <ul className="asas-linkpage-list">
          {links.map((link) => {
            const label = ar ? link.titleAr || link.titleEn : link.titleEn;
            const href = resolveHref(link.href, locale);
            const external = href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:');
            return (
              <li key={link.id}>
                <a
                  href={href}
                  target={external && href.startsWith('http') ? '_blank' : undefined}
                  rel={external && href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  onClick={() => onOpen(link)}
                >
                  <span className="asas-linkpage-row">
                    <LinkPageIcon link={link} />
                    <span>{label}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
