'use client';

import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {Building2, CheckCircle2, ClipboardCheck, Layers3, Ruler, Sofa, Waypoints} from 'lucide-react';
import {ActionButton} from '@/components/ActionButton';
import {homeDisciplineImages} from '@/data/image-manifest';

const shortTitles = {
  'architectural-design': {en: 'Architecture', ar: 'العمارة'},
  'civil-structural-engineering': {en: 'Structural', ar: 'الإنشائي'},
  'mep-engineering-design': {en: 'MEP', ar: 'MEP'},
  'quantities-cost': {en: 'Quantity Surveying', ar: 'حصر الكميات'},
  'project-management': {en: 'Project Management', ar: 'إدارة المشاريع'},
  'infrastructure-urban-planning': {en: 'Infrastructure', ar: 'البنية التحتية'},
  'interior-design': {en: 'Interior Design', ar: 'التصميم الداخلي'},
};

const shortCopy = {
  'architectural-design': {
    en: 'Building design from houses to towers, schools and public work.',
    ar: 'تصميم مباني من المساكن إلى الأبراج والمدارس والأعمال العامة.',
  },
  'civil-structural-engineering': {
    en: 'Structure for buildings and towers, coordinated with architecture and MEP.',
    ar: 'تصميم إنشائي للمباني والأبراج بالتنسيق مع العمارة وMEP.',
  },
  'mep-engineering-design': {
    en: 'Electrical, mechanical and plumbing design for efficient buildings.',
    ar: 'تصميم كهربائي وميكانيكي وصحي لكفاءة المبنى.',
  },
  'quantities-cost': {
    en: 'Quantities, cost checks and value engineering against the budget.',
    ar: 'حصر كميات ومراجعة تكلفة وهندسة قيمة وفق الميزانية.',
  },
  'project-management': {
    en: 'One cycle from design and tender through construction.',
    ar: 'دورة واحدة من التصميم والعطاء حتى التنفيذ.',
  },
  'infrastructure-urban-planning': {
    en: 'Roads, access, parking and urban-planning support.',
    ar: 'طرق ومداخل ومواقف ودعم التخطيط الحضري.',
  },
  'interior-design': {
    en: 'Interior work for residential, hospitality and retail spaces.',
    ar: 'تصميم داخلي للسكني والضيافة والتجزئة.',
  },
};

const icons = {
  'architectural-design': Building2,
  'civil-structural-engineering': Ruler,
  'mep-engineering-design': Layers3,
  'quantities-cost': ClipboardCheck,
  'project-management': ClipboardCheck,
  'infrastructure-urban-planning': Waypoints,
  'interior-design': Sofa,
};

export default function ServicesTabs({locale, services}) {
  const ar = locale === 'ar';
  const disciplines = services.filter((service) => shortTitles[service.slug]);
  const [active, setActive] = useState(disciplines[0]?.slug);
  const current = disciplines.find((service) => service.slug === active) || disciplines[0];
  if (!current) return null;

  const Icon = icons[current.slug] || Building2;
  const points = (ar ? current.capabilitiesAr : current.capabilities).slice(0, 3);

  return (
    <section className="insp-services hp-disciplines" id="disciplines">
      <div className="home-shell">
        <div className="insp-center-head">
          <p className="atlas-kicker center">{ar ? 'تخصصاتنا' : 'Our disciplines'}</p>
          <h2>{ar ? 'تخصصات هندسية في مكتب واحد' : 'One consultancy, seven core disciplines'}</h2>
          <p>{ar
            ? 'تغطي أساس العمارة والهندسة الإنشائية والكهروميكانيكية وحصر الكميات وإدارة المشاريع والبنية التحتية والتصميم الداخلي ضمن عمل منسق.'
            : 'Architecture, structural engineering, electromechanical engineering, quantity surveying, project management, infrastructure and interior design checked together before issue.'}</p>
        </div>

        <div className="insp-tabs" role="tablist">
          {disciplines.map((service) => {
            const TabIcon = icons[service.slug] || Building2;
            return (
              <button
                key={service.slug}
                type="button"
                role="tab"
                aria-selected={active === service.slug}
                className={active === service.slug ? 'active' : ''}
                onClick={() => setActive(service.slug)}
              >
                <TabIcon size={16} />
                <span>{shortTitles[service.slug][ar ? 'ar' : 'en']}</span>
              </button>
            );
          })}
        </div>

        <div className="insp-tab-panel hp-card">
          <div className="insp-tab-media">
            {homeDisciplineImages[current.slug] ? (
              <Image src={homeDisciplineImages[current.slug]} alt="" width={900} height={700} />
            ) : null}
          </div>
          <div className="insp-tab-copy">
            <Icon className="insp-tab-icon" />
            <h3>{shortTitles[current.slug]?.[ar ? 'ar' : 'en'] || (ar ? current.titleAr : current.title)}</h3>
            <p>
              {shortCopy[current.slug]?.[ar ? 'ar' : 'en'] ||
                (ar ? current.descriptionAr : current.description)}
            </p>
            <ul>
              {points.slice(0, 2).map((point) => (
                <li key={point}><CheckCircle2 size={18} /><span>{point}</span></li>
              ))}
            </ul>
            <ActionButton variant="outline" href={`/${locale}/services/${current.slug}`}>
              {ar ? 'تفاصيل الخدمة' : 'View this service'}
            </ActionButton>
          </div>
        </div>
      </div>
    </section>
  );
}
