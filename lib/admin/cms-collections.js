import {PERMS} from '@/lib/cms/permissions';
import {
  getBlogPosts,
  getClients,
  getDownloads,
  getGalleryItems,
  getJobs,
  getProjects,
  getSectors,
  getServices,
  getTestimonials,
  getVideos,
} from '@/lib/cms/content-service';
import {projectCategories} from '@/data/projects';

const STATUS_DRAFT_PUBLISHED = [
  {value: 'draft', label: 'Draft'},
  {value: 'published', label: 'Published'},
];

export const CMS_COLLECTIONS = {
  blog: {
    path: 'blog',
    resource: 'blog-posts',
    label: 'Blog',
    read: PERMS.BLOG_READ,
    write: PERMS.BLOG_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: 'status',
    list: () => getBlogPosts(),
    createDefaults: {status: 'draft', body: [], bodyAr: []},
    async fields() {
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {key: 'excerpt', label: 'Excerpt (EN)', type: 'textarea'},
        {key: 'excerptAr', label: 'Excerpt (AR)', type: 'textarea', dir: 'rtl'},
        {key: 'category', label: 'Category', type: 'text'},
        {key: 'date', label: 'Date', type: 'text'},
        {key: 'status', label: 'Status', type: 'select', options: STATUS_DRAFT_PUBLISHED},
        {
          key: 'body',
          label: 'Body (EN)',
          type: 'paragraphs',
          rows: 8,
          hint: 'Separate paragraphs with a blank line.',
        },
        {
          key: 'bodyAr',
          label: 'Body (AR)',
          type: 'paragraphs',
          rows: 8,
          dir: 'rtl',
          hint: 'Separate paragraphs with a blank line.',
        },
        {key: 'cover', label: 'Cover image', type: 'image'},
      ];
    },
  },

  projects: {
    path: 'projects',
    resource: 'projects',
    label: 'Projects',
    read: PERMS.PROJECTS_READ,
    write: PERMS.PROJECTS_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: 'status',
    list: () => getProjects(),
    createDefaults: {status: 'draft', sectors: [], services: []},
    async fields() {
      const [sectors, services] = await Promise.all([getSectors(), getServices()]);
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {
          key: 'sectors',
          label: 'Sectors',
          type: 'relations',
          placeholder: 'Search sectors…',
          options: sectors.map((item) => ({
            value: item.slug,
            label: item.title || item.slug,
          })),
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
        },
        {key: 'location', label: 'Location (EN)', type: 'text'},
        {key: 'locationAr', label: 'Location (AR)', type: 'text', dir: 'rtl'},
        {key: 'description', label: 'Description (EN)', type: 'textarea'},
        {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', dir: 'rtl'},
        {key: 'status', label: 'Status', type: 'select', options: STATUS_DRAFT_PUBLISHED},
        {key: 'image', label: 'Hero / cover image', type: 'image'},
        {key: 'images', label: 'Project gallery', type: 'gallery'},
        {key: 'kind', label: 'Kind', type: 'text'},
      ];
    },
  },

  services: {
    path: 'services',
    resource: 'services',
    label: 'Services',
    read: PERMS.SERVICES_READ,
    write: PERMS.SERVICES_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: 'status',
    list: () => getServices(),
    createDefaults: {
      status: 'published',
      featured: false,
      capabilities: [],
      capabilitiesAr: [],
    },
    async fields() {
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {key: 'group', label: 'Group', type: 'text'},
        {
          key: 'image',
          label: 'Listing / hero image',
          type: 'image',
          hint: 'Used on services listing, detail hero, and related cards.',
        },
        {key: 'description', label: 'Description (EN)', type: 'textarea'},
        {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', dir: 'rtl'},
        {
          key: 'capabilities',
          label: 'Capabilities (EN)',
          type: 'list',
          hint: 'One capability per line.',
        },
        {
          key: 'capabilitiesAr',
          label: 'Capabilities (AR)',
          type: 'list',
          dir: 'rtl',
          hint: 'One capability per line.',
        },
        {key: 'status', label: 'Status', type: 'select', options: STATUS_DRAFT_PUBLISHED},
        {key: 'featured', label: 'Featured', type: 'checkbox'},
      ];
    },
  },

  sectors: {
    path: 'sectors',
    resource: 'sectors',
    label: 'Sectors',
    read: PERMS.SECTORS_READ,
    write: PERMS.SECTORS_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: 'status',
    list: () => getSectors(),
    createDefaults: {status: 'published', projects: [], services: []},
    async fields() {
      const [projects, services] = await Promise.all([getProjects(), getServices()]);
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {
          key: 'projectCategory',
          label: 'Project category',
          type: 'select',
          options: projectCategories
            .filter((item) => item.slug !== 'all')
            .map((item) => ({value: item.slug, label: item.title})),
        },
        {
          key: 'projects',
          label: 'Projects in this sector',
          type: 'relations',
          placeholder: 'Search projects…',
          options: projects.map((item) => ({
            value: item.slug,
            label: item.title || item.slug,
          })),
        },
        {
          key: 'services',
          label: 'Services in this sector',
          type: 'relations',
          placeholder: 'Search services…',
          options: services.map((item) => ({
            value: item.slug,
            label: item.title || item.slug,
          })),
        },
        {
          key: 'image',
          label: 'Listing / hero image',
          type: 'image',
          hint: 'Used on sectors listing, detail hero, and related cards.',
        },
        {key: 'description', label: 'Description (EN)', type: 'textarea'},
        {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', dir: 'rtl'},
        {key: 'status', label: 'Status', type: 'select', options: STATUS_DRAFT_PUBLISHED},
      ];
    },
  },

  gallery: {
    path: 'gallery',
    resource: 'gallery',
    label: 'Gallery',
    read: PERMS.GALLERY_READ,
    write: PERMS.GALLERY_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: null,
    list: () => getGalleryItems(),
    createDefaults: {category: 'architecture'},
    async fields() {
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'id', label: 'ID', type: 'text'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {key: 'src', label: 'Image', type: 'image'},
        {key: 'category', label: 'Category', type: 'text'},
        {key: 'folder', label: 'Folder', type: 'text'},
      ];
    },
  },

  videos: {
    path: 'videos',
    resource: 'videos',
    label: 'Videos',
    read: PERMS.VIDEOS_READ,
    write: PERMS.VIDEOS_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: 'status',
    list: () => getVideos(),
    createDefaults: {
      category: 'company',
      status: 'published',
      featured: false,
    },
    async fields() {
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'id', label: 'ID', type: 'text'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {key: 'youtubeId', label: 'YouTube ID', type: 'text'},
        {key: 'embedUrl', label: 'Embed URL', type: 'text'},
        {key: 'watchUrl', label: 'Watch URL', type: 'text'},
        {key: 'thumbnail', label: 'Thumbnail', type: 'image'},
        {key: 'description', label: 'Description (EN)', type: 'textarea'},
        {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', dir: 'rtl'},
        {key: 'category', label: 'Category', type: 'text'},
        {key: 'order', label: 'Order', type: 'text'},
        {key: 'featured', label: 'Featured', type: 'checkbox'},
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            {value: 'published', label: 'Published'},
            {value: 'draft', label: 'Draft'},
          ],
        },
      ];
    },
  },

  clients: {
    path: 'clients',
    resource: 'clients',
    label: 'Clients',
    read: PERMS.CLIENTS_READ,
    write: PERMS.CLIENTS_WRITE,
    titleKey: 'name',
    slugKey: 'id',
    idKey: 'id',
    statusKey: null,
    list: () => getClients(),
    createDefaults: {},
    async fields() {
      return [
        {key: 'name', label: 'Name (EN)', type: 'text'},
        {key: 'nameAr', label: 'Name (AR)', type: 'text', dir: 'rtl'},
        {key: 'id', label: 'ID', type: 'text'},
        {key: 'relationship', label: 'Relationship', type: 'text'},
        {key: 'logo', label: 'Logo', type: 'image'},
      ];
    },
  },

  testimonials: {
    path: 'testimonials',
    resource: 'testimonials',
    label: 'Testimonials',
    read: PERMS.TESTIMONIALS_READ,
    write: PERMS.TESTIMONIALS_WRITE,
    titleKey: 'company',
    slugKey: 'id',
    idKey: 'id',
    statusKey: null,
    list: () => getTestimonials(),
    createDefaults: {rating: 5},
    async fields() {
      return [
        {key: 'quote', label: 'Quote (EN)', type: 'textarea'},
        {key: 'quoteAr', label: 'Quote (AR)', type: 'textarea', dir: 'rtl'},
        {key: 'id', label: 'ID', type: 'text'},
        {key: 'role', label: 'Role (EN)', type: 'text'},
        {key: 'roleAr', label: 'Role (AR)', type: 'text', dir: 'rtl'},
        {key: 'company', label: 'Company (EN)', type: 'text'},
        {key: 'companyAr', label: 'Company (AR)', type: 'text', dir: 'rtl'},
        {key: 'sector', label: 'Sector (EN)', type: 'text'},
        {key: 'sectorAr', label: 'Sector (AR)', type: 'text', dir: 'rtl'},
        {key: 'rating', label: 'Rating', type: 'number'},
      ];
    },
  },

  downloads: {
    path: 'downloads',
    resource: 'downloads',
    label: 'Downloads',
    read: PERMS.DOWNLOADS_READ,
    write: PERMS.DOWNLOADS_WRITE,
    titleKey: 'titleEn',
    slugKey: 'id',
    idKey: 'id',
    statusKey: null,
    list: () => getDownloads(),
    createDefaults: {featured: false, order: 100},
    async fields() {
      return [
        {
          key: 'href',
          label: 'PDF file',
          type: 'media',
          mode: 'DOCUMENT',
          alwaysVisible: true,
          sizeKey: 'size',
        },
        {key: 'size', label: 'Size label', type: 'text', alwaysVisible: true},
        {key: 'featured', label: 'Featured on downloads page', type: 'checkbox', alwaysVisible: true},
        {key: 'titleEn', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'id', label: 'ID', type: 'text'},
        {key: 'order', label: 'Order', type: 'number'},
      ];
    },
  },

  careers: {
    path: 'careers',
    resource: 'jobs',
    label: 'Careers',
    read: PERMS.CAREERS_READ,
    write: PERMS.CAREERS_WRITE,
    titleKey: 'title',
    slugKey: 'slug',
    idKey: 'id',
    statusKey: 'status',
    list: () => getJobs(),
    createDefaults: {
      status: 'open',
      type: 'full-time',
      responsibilities: [],
      responsibilitiesAr: [],
      requirements: [],
      requirementsAr: [],
    },
    async fields() {
      return [
        {key: 'title', label: 'Title (EN)', type: 'text'},
        {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
        {key: 'slug', label: 'Slug', type: 'text'},
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            {value: 'open', label: 'Open'},
            {value: 'closed', label: 'Closed'},
          ],
        },
        {key: 'department', label: 'Department', type: 'text'},
        {key: 'location', label: 'Location (EN)', type: 'text'},
        {key: 'locationAr', label: 'Location (AR)', type: 'text', dir: 'rtl'},
        {key: 'type', label: 'Employment type', type: 'text'},
        {key: 'cover', label: 'Hero image', type: 'image'},
        {key: 'summary', label: 'Summary (EN)', type: 'textarea'},
        {key: 'summaryAr', label: 'Summary (AR)', type: 'textarea', dir: 'rtl'},
        {key: 'description', label: 'Description (EN)', type: 'textarea', rows: 6},
        {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', rows: 6, dir: 'rtl'},
        {key: 'responsibilities', label: 'Responsibilities (EN)', type: 'list', hint: 'One per line.'},
        {key: 'responsibilitiesAr', label: 'Responsibilities (AR)', type: 'list', dir: 'rtl'},
        {key: 'requirements', label: 'Requirements (EN)', type: 'list', hint: 'One per line.'},
        {key: 'requirementsAr', label: 'Requirements (AR)', type: 'list', dir: 'rtl'},
        {key: 'applyUrl', label: 'External apply URL (Indeed / ATS)', type: 'text'},
        {key: 'source', label: 'Source', type: 'text'},
      ];
    },
  },
};

export function getCmsCollection(path) {
  return CMS_COLLECTIONS[path] || null;
}

export function findCollectionItem(items, id, {idKey = 'id', slugKey = 'slug'} = {}) {
  const key = String(id);
  return (
    items.find((item) => String(item?.[idKey] ?? '') === key) ||
    items.find((item) => String(item?.[slugKey] ?? '') === key) ||
    null
  );
}
