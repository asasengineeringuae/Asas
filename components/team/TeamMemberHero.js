'use client';

import Image from 'next/image';
import Link from 'next/link';
import {motion, useReducedMotion} from 'motion/react';
import {ArrowUpRight, Facebook, Instagram, Linkedin, Mail, Phone, Youtube} from 'lucide-react';
import {localizeMember} from '@/lib/team/schema';
import {isUsablePortrait} from './TeamCard';
import {resolveMemberPublicSocials} from '@/lib/team/socials';
import {t} from '@/lib/i18n/ui';

const SOCIAL_ICONS = {
  linkedin: Linkedin,
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
};

function WhatsAppIcon({size = 15}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const EASE = [0.16, 1, 0.3, 1];

function initialsFromName(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

export default function TeamMemberHero({member, locale, company}) {
  const ar = locale === 'ar';
  const reduced = useReducedMotion();
  const local = localizeMember(member, locale);
  const eyebrow = member.leadership
    ? ar
      ? 'الفريق / القيادة'
      : 'Team / Leadership'
    : local.department || (ar ? 'الفريق' : 'Team');
  const portrait = isUsablePortrait(member.profile_image) ? member.profile_image : '';
  const socials = resolveMemberPublicSocials(member);
  const whatsapp = String(company?.whatsapp || '').replace(/\D/g, '');

  return (
    <section className="tm-member-hero">
      <div className="tm-member-hero-band" aria-hidden="true" />
      <div className="tm-shell tm-member-hero-grid">
        <motion.div
          className="tm-member-portrait"
          initial={reduced ? false : {opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.75, ease: EASE}}
        >
          {portrait ? (
            <Image
              src={portrait}
              alt={local.name}
              fill
              priority
              quality={75}
              sizes="(max-width:900px) 100vw, 48vw"
              style={{objectFit: 'cover', objectPosition: member.profile_image_focal || '50% 28%'}}
            />
          ) : (
            <div className="tm-card-fallback tm-profile-fallback" aria-hidden="true">
              <span>{initialsFromName(local.name)}</span>
            </div>
          )}
          <div className="tm-member-portrait-frame" aria-hidden="true" />
        </motion.div>

        <div className="tm-member-intro">
          <motion.p
            className="tm-kicker"
            initial={reduced ? false : {opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.45, ease: EASE}}
          >
            <i />
            {eyebrow}
          </motion.p>
          <motion.h1
            initial={reduced ? false : {opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.55, delay: 0.05, ease: EASE}}
          >
            {local.name}
          </motion.h1>
          <motion.p
            className="tm-member-role"
            initial={reduced ? false : {opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.5, delay: 0.1, ease: EASE}}
          >
            {local.jobTitle}
          </motion.p>
          {local.shortBio && (
            <motion.p
              className="tm-member-lede"
              initial={reduced ? false : {opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, delay: 0.14, ease: EASE}}
            >
              {local.shortBio}
            </motion.p>
          )}

          <dl className="tm-member-meta">
            {member.years_experience && (
              <div>
                <dt>{ar ? 'الخبرة' : 'Experience'}</dt>
                <dd>{member.years_experience}</dd>
              </div>
            )}
            {local.expertise?.[0] && (
              <div>
                <dt>{ar ? 'التخصص' : 'Specialisation'}</dt>
                <dd>{local.expertise[0]}</dd>
              </div>
            )}
            {local.department && (
              <div>
                <dt>{ar ? 'القسم' : 'Department'}</dt>
                <dd>{local.department}</dd>
              </div>
            )}
          </dl>

          <div className="tm-member-contacts">
            {member.email && (
              <a href={`mailto:${member.email}`}>
                <Mail size={15} />
                {member.email}
              </a>
            )}
            {member.phone && (
              <a href={`tel:${member.phone.replace(/\s+/g, '')}`}>
                <Phone size={15} />
                {member.phone}
              </a>
            )}
            {whatsapp ? (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon />
                {t('whatsapp', locale)}
                <ArrowUpRight size={13} className={ar ? 'tm-flip' : ''} />
              </a>
            ) : null}
          </div>

          {socials.length ? (
            <div className="tm-member-contacts tm-member-socials">
              {socials.map((social) => {
                const Icon = SOCIAL_ICONS[social.id];
                if (!Icon) return null;
                return (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(social.ariaKey, locale)}
                  >
                    <Icon size={15} />
                    {t(social.labelKey, locale)}
                    <ArrowUpRight size={13} className={ar ? 'tm-flip' : ''} />
                  </a>
                );
              })}
            </div>
          ) : null}

          <Link className="tm-text-link" href={`/${locale}/team`}>
            {ar ? 'العودة إلى الفريق' : 'Back to Team'}
          </Link>
        </div>
      </div>
    </section>
  );
}
