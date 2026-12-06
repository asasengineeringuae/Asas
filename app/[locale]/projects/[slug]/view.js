import {notFound} from 'next/navigation';
import ProjectDetailView from '@/components/projects/ProjectDetailView';
import {projectCategories} from '@/data/projects';
import {getPublicProjectBySlug, getPublicProjects, getPublicSectors, getPublicServices} from '@/lib/cms/public-data';
import {buildRouteMetadata} from '@/lib/cms/seo/build-metadata';
import {buildBreadcrumbJsonLd} from '@/lib/cms/seo/schema-builders';
import JsonLd from '@/components/seo/JsonLd';

export const dynamic = 'force-dynamic';

const scopeAr = {
  'Architectural design': 'التصميم المعماري',
  'Structural engineering': 'الهندسة الإنشائية',
  'Electromechanical design': 'التصميم الكهروميكانيكي',
  'Traffic studies and analysis': 'دراسات وتحليل المرور',
  Infrastructure: 'البنية التحتية',
  'Urban planning': 'التخطيط الحضري',
  'Interior design': 'التصميم الداخلي',
};

const scopeTagsEn = {
  'Architectural design': 'Architecture',
  'Structural engineering': 'Structure',
  'Electromechanical design': 'MEP',
  'Traffic studies and analysis': 'Traffic',
  Infrastructure: 'Infrastructure',
  'Urban planning': 'Planning',
  'Interior design': 'Interiors',
};

const scopeTagsAr = {
  'Architectural design': 'عمارة',
  'Structural engineering': 'إنشاءات',
  'Electromechanical design': 'MEP',
  'Traffic studies and analysis': 'مرور',
  Infrastructure: 'بنية تحتية',
  'Urban planning': 'تخطيط',
  'Interior design': 'داخلي',
};

export async function generateStaticParams() {
  const projects = await getPublicProjects();
  return projects.flatMap((project) => ['en', 'ar'].map((locale) => ({locale, slug: project.slug})));
}

export async function generateMetadata({params}) {
  const {locale, slug} = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) return {title: 'Project'};
  return buildRouteMetadata({
    locale,
    path: `projects/${slug}`,
    type: 'project',
    fallbackTitle: project.seoTitle || project.title,
    fallbackTitleAr: project.seoTitleAr || project.titleAr,
    fallbackDescription: project.seoDescription || project.description || '',
    fallbackDescriptionAr: project.seoDescriptionAr || project.descriptionAr || '',
    fallbackImage: project.ogImage || project.cover || project.image || project.visual?.src || '',
    schemaType: 'CreativeWork',
  });
}


export default async function Project({params}) {
  const {locale, slug} = await params;
  const [projects, cmsServices, cmsSectors] = await Promise.all([
    getPublicProjects(),
    getPublicServices(),
    getPublicSectors(),
  ]);
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  const ar = locale === 'ar';
  const serviceMap = Object.fromEntries((cmsServices || []).map((item) => [item.slug, item]));
  const sectorMap = Object.fromEntries((cmsSectors || []).map((item) => [item.slug, item]));
  const projectSectors = Array.isArray(project.sectors) ? project.sectors : [];
  const category =
    sectorMap[projectSectors[0]] ||
    projectCategories.find((item) => item.slug === project.category);
  const relatedManual = Array.isArray(project.relatedProjectSlugs)
    ? project.relatedProjectSlugs.map((slug) => projects.find((item) => item.slug === slug)).filter(Boolean)
    : [];
  const relatedAuto = projects
    .filter((item) => {
      if (item.slug === project.slug) return false;
      const otherSectors = Array.isArray(item.sectors) ? item.sectors : [];
      if (projectSectors.length && otherSectors.some((id) => projectSectors.includes(id))) return true;
      return item.category && item.category === project.category;
    })
    .slice(0, 6);
  const related = (relatedManual.length ? relatedManual : relatedAuto)
    .map((item) => ({
      ...item,
      categoryLabel:
        sectorMap[(item.sectors || [])[0]] ||
        projectCategories.find((entry) => entry.slug === item.category),
    }));

  const peers = projects
    .filter((item) => {
      const otherSectors = Array.isArray(item.sectors) ? item.sectors : [];
      if (projectSectors.length && otherSectors.some((id) => projectSectors.includes(id))) return true;
      return item.category && item.category === project.category;
    })
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      titleAr: item.titleAr,
    }));
  const peerIndex = Math.max(0, peers.findIndex((item) => item.slug === project.slug));

  const linkedServices = (Array.isArray(project.services) ? project.services : [])
    .map((item) => serviceMap[item] || {title: item, titleAr: scopeAr[item] || item, slug: item});
  const profileScope = ar
    ? (Array.isArray(project.scopeOfWorkAr) && project.scopeOfWorkAr.length
        ? project.scopeOfWorkAr
        : null)
    : (Array.isArray(project.scopeOfWork) && project.scopeOfWork.length
        ? project.scopeOfWork
        : null);
  // Prefer profile scope-of-work list when present; fall back to linked CMS services.
  const services = profileScope || linkedServices.map((item) => (ar ? item.titleAr || item.title : item.title));
  const scopeTags = (profileScope || linkedServices.map((item) =>
    ar ? scopeTagsAr[item.title] || item.titleAr || item.title : scopeTagsEn[item.title] || item.title,
  )).slice(0, 6);

  const pageUrl = `https://www.asasengg.ae/${locale}/projects/${project.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: ar ? project.titleAr : project.title,
    description: ar ? project.descriptionAr : project.description,
    url: pageUrl,
    image: project.cover || project.image || project.visual?.src || undefined,
    creator: {'@type': 'Organization', name: 'ASAS Engineering & Project Management Consultancy'},
  };

  return (
    <>
      <JsonLd id="asas-project-schema" data={jsonLd} />
      <JsonLd
        id="asas-project-crumbs"
        data={buildBreadcrumbJsonLd([
          {name: ar ? 'الرئيسية' : 'Home', url: `https://www.asasengg.ae/${locale}`},
          {name: ar ? 'المشاريع' : 'Projects', url: `https://www.asasengg.ae/${locale}/projects`},
          {name: ar ? project.titleAr : project.title, url: pageUrl},
        ])}
      />
    <ProjectDetailView
      locale={locale}
      project={project}
      category={category}
      related={related}
      peers={peers}
      peerIndex={peerIndex}
      title={ar ? project.titleAr : project.title}
      location={ar ? project.locationAr : project.location}
      description={ar ? project.descriptionAr : project.description}
      services={services}
      scopeTags={scopeTags}
      hasBrochure
    />
    </>
  );
}
