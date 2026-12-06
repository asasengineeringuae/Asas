
import {adminText} from '@/lib/admin/translate';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission, PERMS} from '@/lib/cms/permissions';
import {getProjects, getSectors, getServices} from '@/lib/cms/content-service';
import AdminShell from '@/components/admin/AdminShell';
import CollectionTable from '@/components/admin/CollectionTable';

export const dynamic = 'force-dynamic';

const INFRA_SCOPE_EN = [
  'Infrastructure Design',
  'Road Geometry Design',
  'Road Pavement Design',
  'Grading Design',
  'Traffic Signs & Road Markings',
  'Stormwater Drainage Design',
  'Street Lighting Design',
  'Landscape Design',
  'Utilities Coordination & Protection',
  'GIS Drawings',
  'No Objection Certificates (NOCs)',
  'Infrastructure Approvals (IDAS)',
  'Town Planning Approvals (TPD)',
];

const INFRA_SCOPE_AR = [
  'تصميم البنية التحتية',
  'التصميم الهندسي للطرق',
  'تصميم رصف الطرق',
  'تصميم التسوية ومناسيب الأرض',
  'اللوحات المرورية وعلامات الطرق',
  'تصميم تصريف مياه الأمطار',
  'تصميم إنارة الطرق',
  'تصميم تنسيق المواقع (اللاندسكيب)',
  'تنسيق وحماية شبكات المرافق',
  'مخططات نظم المعلومات الجغرافية (GIS)',
  'شهادات عدم الممانعة (NOCs)',
  'اعتمادات البنية التحتية (IDAS)',
  'اعتمادات التخطيط العمراني (TPD)',
];

export default async function AdminProjectsPage() {
  const {user, navItems, session} = await requireAdminPage(PERMS.PROJECTS_READ);
  const [items, sectors, services] = await Promise.all([getProjects(), getSectors(), getServices()]);
  const canWrite = hasPermission(session.role, PERMS.PROJECTS_WRITE);

  const kindValues = [...new Set(items.map((item) => item.kind).filter(Boolean))];
  const kindOptions = ['built', 'study', 'interior', ...kindValues.filter((value) => !['built', 'study', 'interior'].includes(value))]
    .map((value) => ({value, label: value}));

  const projectOptions = items
    .filter((item) => item?.slug)
    .map((item) => ({
      value: item.slug,
      label: item.title || item.slug,
    }));

  const fields = [
    // Basics
    {key: 'title', label: 'Title (EN)', type: 'text', section: 'Basics'},
    {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl', section: 'Basics'},
    {key: 'slug', label: 'Slug', type: 'text', section: 'Basics'},
    {
      key: 'sectors',
      label: 'Sectors (primary first)',
      type: 'relations',
      placeholder: 'Search sectors…',
      options: sectors.map((item) => ({
        value: item.slug,
        label: item.title || item.slug,
      })),
      hint: 'First selected sector becomes the primary sector/category.',
      section: 'Basics',
    },
    {
      key: 'services',
      label: 'Services',
      type: 'relations',
      placeholder: 'Search services…',
      options: services.map((item) => ({
        value: item.slug,
        label: item.title || item.slug,
      })),
      section: 'Basics',
    },
    {
      key: 'kind',
      label: 'Kind',
      type: 'select',
      options: kindOptions,
      section: 'Basics',
    },
    {key: 'typeLabel', label: 'Type label override (EN)', type: 'text', hint: 'Empty = Built Project / Planning Study / Interior Fit-out from Kind', section: 'Basics'},
    {key: 'typeLabelAr', label: 'Type label override (AR)', type: 'text', dir: 'rtl', section: 'Basics'},
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        {value: 'draft', label: 'Draft'},
        {value: 'published', label: 'Published'},
      ],
      section: 'Basics',
    },

    // Location
    {key: 'location', label: 'Location (EN)', type: 'text', section: 'Location'},
    {key: 'locationAr', label: 'Location (AR)', type: 'text', dir: 'rtl', section: 'Location'},
    {key: 'locationShort', label: 'Short location (EN)', type: 'text', section: 'Location'},
    {key: 'locationShortAr', label: 'Short location (AR)', type: 'text', dir: 'rtl', section: 'Location'},
    {key: 'description', label: 'Description (EN)', type: 'textarea', section: 'Location'},
    {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', dir: 'rtl', section: 'Location'},

    // Scope
    {key: 'scope', label: 'Configuration / floors (EN)', type: 'text', hint: 'Example: G + 4 Floors', section: 'Scope'},
    {key: 'scopeAr', label: 'Configuration / floors (AR)', type: 'text', dir: 'rtl', section: 'Scope'},
    {key: 'configurationLevels', label: 'Configuration levels', type: 'text', hint: 'Shown when set; falls back to Configuration / floors', section: 'Scope'},
    {
      key: 'scopeOfWork',
      label: 'Scope of work (EN)',
      type: 'tags',
      section: 'Scope',
      presets: [{id: 'infra-en', label: 'Infrastructure (13 items)', items: INFRA_SCOPE_EN}],
    },
    {
      key: 'scopeOfWorkAr',
      label: 'Scope of work (AR)',
      type: 'tags',
      dir: 'rtl',
      section: 'Scope',
      pairKey: 'scopeOfWork',
      copyLabel: 'Copy EN order to AR',
      presets: [{id: 'infra-ar', label: 'Infrastructure AR (13 items)', items: INFRA_SCOPE_AR}],
    },

    // Media
    {key: 'image', label: 'Hero / cover image', type: 'image', section: 'Media'},
    {key: 'images', label: 'Project gallery', type: 'gallery', section: 'Media'},
    {
      key: 'videos',
      label: 'Videos',
      type: 'repeater',
      section: 'Media',
      addLabel: 'Add video',
      columns: [
        {key: 'src', label: 'Video URL / path', type: 'text'},
        {key: 'poster', label: 'Poster image', type: 'image'},
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
      ],
    },

    // Page content overrides
    {key: 'approach', label: 'Design Approach lead (EN)', type: 'textarea', section: 'Page content', hint: 'Empty = auto-generated approach'},
    {key: 'approachAr', label: 'Design Approach lead (AR)', type: 'textarea', dir: 'rtl', section: 'Page content'},
    {key: 'approachSupport', label: 'Design Approach support (EN)', type: 'textarea', section: 'Page content'},
    {key: 'approachSupportAr', label: 'Design Approach support (AR)', type: 'textarea', dir: 'rtl', section: 'Page content'},
    {
      key: 'hideDisciplines',
      label: 'Hide Our Design Philosophy section',
      type: 'checkbox',
      section: 'Page content',
    },
    {
      key: 'disciplines',
      label: 'Philosophy cards override',
      type: 'repeater',
      section: 'Page content',
      addLabel: 'Add discipline',
      hint: 'Empty = default Architecture / Structure / MEP / Coordination cards',
      columns: [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'text', label: 'Text (EN)', type: 'textarea'},
        {key: 'textAr', label: 'Text (AR)', type: 'textarea', dir: 'rtl'},
      ],
    },
    {
      key: 'technicalDetails',
      label: 'Technical details override',
      type: 'repeater',
      section: 'Page content',
      addLabel: 'Add detail',
      hint: 'Empty = auto-computed facts from the project record',
      columns: [
        {key: 'label', label: 'Label (EN)', type: 'text'},
        {key: 'labelAr', label: 'Label (AR)', type: 'text', dir: 'rtl'},
        {key: 'value', label: 'Value (EN)', type: 'text'},
        {key: 'valueAr', label: 'Value (AR)', type: 'text', dir: 'rtl'},
      ],
    },
    {
      key: 'relatedProjectSlugs',
      label: 'Related projects (manual)',
      type: 'relations',
      placeholder: 'Search projects…',
      options: projectOptions,
      hint: 'Empty = automatic related projects by sector',
      section: 'Page content',
    },
    {key: 'sections.design', label: 'Show Design Approach', type: 'checkbox', section: 'Page content'},
    {key: 'sections.philosophy', label: 'Show Philosophy block', type: 'checkbox', section: 'Page content'},
    {key: 'sections.technical', label: 'Show Technical Details', type: 'checkbox', section: 'Page content'},
    {key: 'sections.gallery', label: 'Show Gallery', type: 'checkbox', section: 'Page content'},
    {key: 'sections.related', label: 'Show Related Projects', type: 'checkbox', section: 'Page content'},

    // SEO
    {key: 'seoTitle', label: 'SEO title (EN)', type: 'text', section: 'SEO'},
    {key: 'seoTitleAr', label: 'SEO title (AR)', type: 'text', dir: 'rtl', section: 'SEO'},
    {key: 'seoDescription', label: 'SEO description (EN)', type: 'textarea', section: 'SEO'},
    {key: 'seoDescriptionAr', label: 'SEO description (AR)', type: 'textarea', dir: 'rtl', section: 'SEO'},
    {key: 'ogImage', label: 'OG image', type: 'image', section: 'SEO'},

    // Display
    {key: 'featured', label: 'Featured project', type: 'checkbox', section: 'Display'},
    {key: 'displayOrder', label: 'Display order', type: 'number', section: 'Display'},
  ];

  return (
    <AdminShell
      user={user}
      navItems={navItems}
      title={adminText('Projects')}
      subtitle={adminText(`${items.length} projects`)}
    >
      <CollectionTable
        resource="projects"
        basePath="/admin/projects"
        items={items}
        titleKey="title"
        slugKey="slug"
        canWrite={canWrite}
        fields={fields}
        createDefaults={{
          status: 'draft',
          sectors: [],
          services: [],
          kind: 'built',
          featured: false,
          displayOrder: 100,
          scopeOfWork: [],
          scopeOfWorkAr: [],
          images: [],
          videos: [],
          disciplines: [],
          technicalDetails: [],
          relatedProjectSlugs: [],
          sections: {
            design: true,
            philosophy: true,
            technical: true,
            gallery: true,
            related: true,
          },
        }}
      />
    </AdminShell>
  );
}
