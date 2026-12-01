import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft, MapPin} from 'lucide-react';
import {Container} from '@/components/UI';
import ApplicationForm from '@/components/careers/ApplicationForm';
import {
  employmentTypes,
  getDepartment,
} from '@/data/careers';
import {
  getPublicJobBySlug,
  getPublicJobs,
  getPublicOpenJobs,
} from '@/lib/cms/public-data';
import {buildRouteMetadata} from '@/lib/cms/seo/build-metadata';
import {buildJobPostingJsonLd, buildBreadcrumbJsonLd} from '@/lib/cms/seo/schema-builders';
import JsonLd from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const jobs = await getPublicJobs();
  return ['en', 'ar'].flatMap((locale) =>
    jobs
      .filter((job) => job.status === 'open')
      .map((job) => ({locale, slug: job.slug})),
  );
}

export async function generateMetadata({params}) {
  const {locale, slug} = await params;
  const job = await getPublicJobBySlug(slug);
  if (!job || job.status !== 'open') {
    return {title: locale === 'ar' ? 'وظيفة غير متاحة' : 'Role unavailable'};
  }
  return buildRouteMetadata({
    locale,
    path: `careers/${slug}`,
    type: 'job',
    fallbackTitle: job.title,
    fallbackTitleAr: job.titleAr,
    fallbackDescription: job.summary || job.description || '',
    fallbackDescriptionAr: job.summaryAr || job.descriptionAr || '',
    fallbackImage: job.cover || job.image || '',
    schemaType: 'JobPosting',
  });
}


export default async function CareerDetail({params}) {
  const {locale, slug} = await params;
  const ar = locale === 'ar';
  const job = await getPublicJobBySlug(slug);

  if (!job || job.status !== 'open') notFound();

  const dept = getDepartment(job.department);
  const type = employmentTypes[job.type];
  const openCount = (await getPublicOpenJobs()).length;

  const pageUrl = `https://www.asasengg.ae/${locale}/careers/${job.slug}`;

  return (
    <div className="careers-page">
      <JsonLd
        id="asas-job-schema"
        data={buildJobPostingJsonLd({
          title: job.title,
          titleAr: job.titleAr,
          description: job.summary || job.description,
          descriptionAr: job.summaryAr || job.descriptionAr,
          url: `https://www.asasengg.ae/apply/${job.slug}`,
          datePosted: job.date || job.postedAt,
          employmentType: String(job.type || 'FULL_TIME').toUpperCase().replace(/-/g, '_'),
          jobLocation: `${job.location || 'Abu Dhabi'}, AE`,
          identifier: job.slug,
        })}
      />
      <JsonLd
        id="asas-job-crumbs"
        data={buildBreadcrumbJsonLd([
          {name: ar ? 'الرئيسية' : 'Home', url: `https://www.asasengg.ae/${locale}`},
          {name: ar ? 'الوظائف' : 'Careers', url: `https://www.asasengg.ae/${locale}/careers`},
          {name: ar ? job.titleAr : job.title, url: pageUrl},
        ])}
      />
      <section className="careers-detail-hero">
        <Container>
          <span className="breadcrumb">
            {ar ? 'أساس للاستشارات الهندسية وإدارة المشاريع' : 'ASAS'} / {ar ? 'الوظائف' : 'Careers'} / {ar ? job.titleAr : job.title}
          </span>
          <h1>{ar ? job.titleAr : job.title}</h1>
          <p>{ar ? job.summaryAr : job.summary}</p>
        </Container>
      </section>

      <section className="careers-detail">
        <Container className="careers-detail-layout">
          <div className="careers-detail-copy">
            <Link className="careers-back" href={`/${locale}/careers#openings`}>
              <ArrowLeft size={16} aria-hidden="true" />
              {ar ? 'العودة إلى الشواغر' : 'Back to openings'}
            </Link>

            <div className="careers-detail-meta">
              <span>{ar ? dept?.labelAr : dept?.label}</span>
              <span>{type ? (ar ? type.ar : type.en) : job.type}</span>
              <span>
                <MapPin size={12} aria-hidden="true" style={{marginInlineEnd: 4, verticalAlign: '-1px'}} />
                {ar ? job.locationAr : job.location}
              </span>
            </div>

            <p>{ar ? job.descriptionAr || job.description : job.description}</p>

            {(ar ? job.responsibilitiesAr : job.responsibilities)?.length ? (
              <>
                <h2>{ar ? 'المسؤوليات' : 'Responsibilities'}</h2>
                <ul>
                  {(ar ? job.responsibilitiesAr : job.responsibilities).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            ) : null}

            {(ar ? job.requirementsAr : job.requirements)?.length ? (
              <>
                <h2>{ar ? 'المتطلبات' : 'Requirements'}</h2>
                <ul>
                  {(ar ? job.requirementsAr : job.requirements).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            ) : null}

            <p className="careers-detail-note">
              {ar
                ? `${openCount} شواغر مفتوحة حالياً عبر تخصصات المكتب.`
                : `${openCount} open roles currently listed across ASAS disciplines.`}
            </p>
          </div>

          <aside className="careers-detail-aside" id="apply">
            <h2>{ar ? 'قدّم الآن' : 'Apply now'}</h2>
            <p>
              {ar
                ? 'أرفق سيرتك الذاتية وقدّم مباشرة لهذه الوظيفة على موقع أساس.'
                : 'Attach your CV and apply directly on the ASAS website.'}
            </p>
            <ApplicationForm
              locale={locale}
              defaultPosition={job.slug}
              lockedPosition
              jobs={[job]}
            />
          </aside>
        </Container>
      </section>
    </div>
  );
}
