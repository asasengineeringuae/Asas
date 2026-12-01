'use client';

import {useMemo, useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight, Briefcase, MapPin} from 'lucide-react';
import {resolveJobHeroImage} from '@/data/image-manifest';
import {ActionButton} from '@/components/ActionButton';
import {
  careerDepartments,
  employmentTypes,
  getDepartment,
  getOpenJobs,
} from '@/data/careers';

function NextArrow({ar}) {
  return <ArrowRight size={15} className={ar ? 'reverse-arrow' : ''} />;
}

export default function CareersBoard({locale, jobs: jobsProp}) {
  const ar = locale === 'ar';
  const [filter, setFilter] = useState('all');
  const openJobs = Array.isArray(jobsProp)
    ? jobsProp.filter((job) => job.status === 'open' || job.status == null)
    : getOpenJobs();

  const filtered = useMemo(() => {
    if (filter === 'all') return openJobs;
    return openJobs.filter((job) => job.department === filter);
  }, [filter, openJobs]);

  const counts = useMemo(() => {
    const map = {all: openJobs.length};
    careerDepartments.forEach((dept) => {
      map[dept.id] = openJobs.filter((job) => job.department === dept.id).length;
    });
    return map;
  }, [openJobs]);

  return (
    <div className="careers-board">
      <div className="careers-board-head">
        <div>
          <p className="atlas-kicker">{ar ? 'الوظائف المفتوحة' : 'Open positions'}</p>
          <h2>{ar ? 'الشواغر الحالية' : 'Current openings'}</h2>
          <p>
            {ar
              ? 'تصفّح الأدوار حسب التخصص داخل المكتب وقدّم طلبك عبر النموذج.'
              : 'Browse roles by in-house discipline and apply through the on-site form.'}
          </p>
        </div>
        <ActionButton variant="outline" href={`/${locale}/careers#apply`}>
          {ar ? 'طلب عام' : 'General application'}
        </ActionButton>
      </div>

      <nav className="careers-filters" aria-label={ar ? 'تصفية حسب التخصص' : 'Filter by department'}>
        <button
          type="button"
          className={filter === 'all' ? 'is-active' : undefined}
          onClick={() => setFilter('all')}
        >
          {ar ? 'الكل' : 'All'}
          <span>{counts.all}</span>
        </button>
        {careerDepartments.map((dept) => (
          <button
            key={dept.id}
            type="button"
            className={filter === dept.id ? 'is-active' : undefined}
            onClick={() => setFilter(dept.id)}
          >
            {ar ? dept.labelAr : dept.label}
            <span>{counts[dept.id]}</span>
          </button>
        ))}
      </nav>

      {filtered.length === 0 ? (
        <div className="careers-empty">
          <Briefcase size={28} aria-hidden="true" />
          <h3>
            {ar
              ? 'لا توجد شواغر مفتوحة حالياً في هذا التخصص'
              : filter === 'all'
                ? 'No open positions right now'
                : 'No open positions in this discipline'}
          </h3>
          <p>
            {ar
              ? 'تحقّق لاحقاً، أو قدّم طلباً عاماً أدناه ليبقى ملفك ضمن اعتبارات التوظيف عند توفر احتياج مناسب.'
              : 'Check back soon, or submit a general application below so your CV can be considered when a suitable need arises.'}
          </p>
          <ActionButton variant="primary" href={`/${locale}/careers#apply`}>
            {ar ? 'تقديم طلب عام' : 'Submit a general application'}
          </ActionButton>
        </div>
      ) : (
        <div className="careers-grid">
          {filtered.map((job) => {
            const dept = getDepartment(job.department);
            const type = employmentTypes[job.type];
            return (
              <Link className="careers-card" key={job.slug} href={`/${locale}/careers/${job.slug}`}>
                <span className="careers-card-photo">
                  <Image
                    src={resolveJobHeroImage(job)}
                    alt=""
                    fill
                    sizes="(max-width: 900px) 100vw, 46vw"
                    style={{objectFit: 'cover', objectPosition: job.coverFocal || '50% 40%'}}
                  />
                </span>
                <div className="careers-card-meta">
                  <span>{ar ? dept?.labelAr || dept?.label : dept?.label}</span>
                  <span>{type ? (ar ? type.ar : type.en) : job.type}</span>
                </div>
                <h3>{ar ? job.titleAr || job.title : job.title}</h3>
                <p>{ar ? job.summaryAr || job.summary : job.summary}</p>
                <div className="careers-card-foot">
                  <span>
                    <MapPin size={14} aria-hidden="true" />
                    {ar ? job.locationAr || job.location : job.location}
                  </span>
                  <span className="atlas-link">
                    {ar ? 'التفاصيل والتقديم' : 'Details & apply'}
                    <NextArrow ar={ar} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
