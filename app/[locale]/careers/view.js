import Image from 'next/image';
import {
  Building2,
  Calculator,
  CircuitBoard,
  ClipboardList,
  HardHat,
  Ruler,
} from 'lucide-react';
import {Container} from '@/components/UI';
import {ActionButton, ActionGroup} from '@/components/ActionButton';
import CareersBoard from '@/components/careers/CareersBoard';
import ApplicationForm from '@/components/careers/ApplicationForm';
import {careerDepartments} from '@/data/careers';
import {ctaBandImages, roleImages} from '@/data/image-manifest';
import {getPublicCompany, getPublicOpenJobs, getPublicPageCopy} from '@/lib/cms/public-data';
import {resolvePageChromeForLocale} from '@/lib/cms/page-chrome';
import {staticPageMetadata} from '@/lib/cms/seo/page-meta';

export const dynamic = 'force-dynamic';

const departmentIcons = {
  architecture: Building2,
  structural: Ruler,
  mep: CircuitBoard,
  'quantity-surveying': Calculator,
  'construction-management': HardHat,
  'admin-support': ClipboardList,
};

export const generateMetadata = staticPageMetadata({
  path: 'careers',
  titleEn: 'Careers at ASAS',
  titleAr: 'العمل لدى أساس للاستشارات الهندسية وإدارة المشاريع',
  descriptionEn: 'Engineering disciplines working as one team in Abu Dhabi.',
  descriptionAr: 'تخصصات هندسية تعمل ضمن فريق واحد في أبوظبي.',
});

export default async function Careers({params}) {
  const {locale} = await params;
  const ar = locale === 'ar';
  const [openJobs, pageCopy, company] = await Promise.all([
    getPublicOpenJobs(),
    getPublicPageCopy('careers'),
    getPublicCompany(),
  ]);
  const openCount = openJobs.length;
  const chrome = resolvePageChromeForLocale(pageCopy, locale, {
    heroImage: roleImages.CAREERS_HERO,
    heroImageFocal: '50% 35%',
    heroTitleEn: 'Engineering disciplines working as one team',
    heroTitleAr: 'تخصصات هندسية تعمل ضمن فريق واحد',
    heroLedeEn:
      'Staffing is set according to each project, with external associates supplementing ASAS teams for large-scale work when required.',
    heroLedeAr:
      'تحدد احتياجات التوظيف وفق كل مشروع، مع دعم فرق أساس للاستشارات الهندسية وإدارة المشاريع بخبرات خارجية عند الحاجة للأعمال واسعة النطاق.',
    heroCtaLabelEn: 'Browse openings',
    heroCtaLabelAr: 'عرض الشواغر',
    heroCtaHref: '#openings',
    ctaImage: ctaBandImages.careers,
    ctaImageFocal: '50% 30%',
    ctaKickerEn: 'Contact',
    ctaKickerAr: 'تواصل',
    ctaTitleEn: 'Questions about hiring?',
    ctaTitleAr: 'أسئلة حول التوظيف؟',
    ctaLedeEn: 'For career questions, reach the Abu Dhabi office through the official email.',
    ctaLedeAr: 'للاستفسارات المهنية يمكن التواصل مع مكتب أبوظبي عبر البريد الرسمي.',
    ctaPrimaryLabelEn: company.email,
    ctaPrimaryLabelAr: company.email,
    ctaPrimaryHref: `mailto:${company.email}?subject=${encodeURIComponent('Career enquiry')}`,
    ctaSecondaryLabelEn: 'Contact page',
    ctaSecondaryLabelAr: 'صفحة التواصل',
    ctaSecondaryHref: '/contact',
  });

  const deptCounts = Object.fromEntries(
    careerDepartments.map((dept) => [
      dept.id,
      openJobs.filter((job) => job.department === dept.id).length,
    ]),
  );

  return (
    <div className="careers-page">
      <section className="careers-hero">
        <div className="careers-hero-photo" aria-hidden="true">
          <Image
            src={chrome.heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            style={{objectFit: 'cover', objectPosition: chrome.heroImageFocal}}
          />
        </div>
        <Container>
          <span className="breadcrumb">
            {ar ? 'أساس للاستشارات الهندسية وإدارة المشاريع' : 'ASAS'} / {ar ? 'الوظائف' : 'Careers'}
          </span>
          <h1>{chrome.heroTitle}</h1>
          <p>{chrome.heroLede}</p>
          <div className="careers-hero-meta">
            <span>
              {openCount} {ar ? 'شواغر مفتوحة' : openCount === 1 ? 'open role' : 'open roles'}
            </span>
            <span>
              {ar ? company.cityAr : company.city} · {company.year}
            </span>
            {chrome.heroCtaLabel ? (
              <a href={chrome.heroCtaHref || '#openings'}>{chrome.heroCtaLabel}</a>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="careers-disciplines">
        <Container>
          <header className="careers-section-head">
            <p className="atlas-kicker">{ar ? 'الفريق' : 'The practice'}</p>
            <h2>{ar ? 'التخصصات داخل المكتب' : 'In-house disciplines'}</h2>
            <p>
              {ar
                ? 'فرق أساس للاستشارات الهندسية وإدارة المشاريع تعمل عبر تخصصات منسّقة — من التصميم إلى الإشراف ودعم المشاريع.'
                : 'ASAS teams work across coordinated disciplines — from design through supervision and project support.'}
            </p>
          </header>
          <div className="careers-discipline-grid">
            {careerDepartments.map((dept) => {
              const Icon = departmentIcons[dept.id] || Building2;
              const count = deptCounts[dept.id] || 0;
              return (
                <a className="careers-discipline-card" href="#openings" key={dept.id}>
                  <span className="careers-discipline-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3>{ar ? dept.labelAr : dept.label}</h3>
                    <p>
                      {count > 0
                        ? `${count} ${ar ? 'شاغر مفتوح' : count === 1 ? 'open role' : 'open roles'}`
                        : ar
                          ? 'لا شواغر حالياً — يمكن التقديم العام'
                          : 'No openings now — general applications welcome'}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="careers-openings" id="openings">
        <Container>
          <CareersBoard locale={locale} jobs={openJobs} />
        </Container>
      </section>

      <section className="careers-apply-section" id="apply">
        <Container className="careers-apply-layout">
          <div className="careers-apply-intro">
            <p className="atlas-kicker">{ar ? 'التقديم' : 'Apply'}</p>
            <h2>{ar ? 'قدّم طلبك عبر الموقع' : 'Apply on this site'}</h2>
            <p>
              {ar
                ? 'ارفع سيرتك الذاتية وقدّم لوظيفة محددة أو عبر طلب عام. لا حاجة لإرسال بريد يدوي مع المرفق.'
                : 'Upload your CV and apply for a listed role or as a general application. No need to email your CV separately.'}
            </p>
            <ul className="careers-apply-points">
              <li>{ar ? 'تقديم لوظيفة مدرجة أو طلب عام' : 'Apply to a listed role or generally'}</li>
              <li>{ar ? 'رفع PDF أو DOC بحد أقصى 5 ميجابايت' : 'Upload PDF or DOC up to 5 MB'}</li>
              <li>{ar ? 'تأكيد فوري بعد الإرسال' : 'Instant confirmation after submit'}</li>
            </ul>
            <ActionButton variant="outline" href={`/${locale}/careers#openings`}>
              {ar ? 'العودة إلى الشواغر' : 'Back to openings'}
            </ActionButton>
          </div>
          <div className="careers-apply-panel">
            <ApplicationForm locale={locale} defaultPosition="general" jobs={openJobs} />
          </div>
        </Container>
      </section>

      <section className="careers-cta asas-cta-band">
        <div className="careers-cta-media" aria-hidden="true">
          {chrome.ctaImage ? (
            <Image
              src={chrome.ctaImage}
              alt=""
              fill
              sizes="100vw"
              style={{objectFit: 'cover', objectPosition: chrome.ctaImageFocal}}
            />
          ) : null}
        </div>
        <div className="careers-cta-veil" aria-hidden="true" />
        <Container className="careers-cta-inner">
          <div className="careers-cta-copy">
            <p className="careers-cta-kicker">
              <i />
              {chrome.ctaKicker}
            </p>
            <h2>{chrome.ctaTitle}</h2>
            <p>{chrome.ctaLede}</p>
            <ActionGroup className="careers-cta-actions">
              {chrome.ctaPrimaryLabel ? (
                <ActionButton variant="primary" href={chrome.ctaPrimaryHref} icon={false}>
                  {chrome.ctaPrimaryLabel}
                </ActionButton>
              ) : null}
              {chrome.ctaSecondaryLabel ? (
                <ActionButton variant="ghost" href={chrome.ctaSecondaryHref}>
                  {chrome.ctaSecondaryLabel}
                </ActionButton>
              ) : null}
            </ActionGroup>
          </div>
          <ul className="careers-cta-words" aria-hidden="true">
            <li>{ar ? 'أشخاص' : 'People'}</li>
            <li>{ar ? 'أماكن' : 'Places'}</li>
            <li>{ar ? 'إمكانات' : 'Possibilities'}</li>
            <li>{ar ? 'غدٍ أفضل' : 'A Better Tomorrow'}</li>
          </ul>
        </Container>
      </section>
    </div>
  );
}
