import {
  deleteCollectionItem,
  ensureCollection,
  upsertCollectionItem,
} from './json-store';
import {
  countPortfolioRows,
  deletePortfolioRow,
  getPortfolioRow,
  listPortfolioRows,
  replacePortfolioRows,
  upsertPortfolioRow,
} from './project-database';

const LEGACY_PROJECT_SLUGS = new Set([
  'traffic-access-studies',
  'culture-private-school',
  'emirates-private-school',
  'american-international-school',
  'compound-villas-portfolio',
  'reception-hall-private-villa',
  'residential-villa-al-shamkha-sh3',
  'majlis-and-dining',
  'hotel-lobby-interior',
]);

function slugish(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKC')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function nowIso() {
  return new Date().toISOString();
}

function matchSectorSlug(value, sectors = []) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const slug = slugish(raw);
  const found = sectors.find(
    (sector) =>
      sector.slug === raw ||
      sector.slug === slug ||
      sector.projectCategory === raw ||
      (Array.isArray(sector.relatedCategories) && sector.relatedCategories.includes(raw)),
  );
  return found?.slug || '';
}

function matchServiceSlug(value, services = []) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const slug = slugish(raw);
  const found = services.find(
    (service) =>
      service.slug === raw ||
      service.slug === slug ||
      slugish(service.title) === slug ||
      slugish(service.titleAr) === slug,
  );
  return found?.slug || '';
}

function trimString(value) {
  return value == null ? '' : String(value).trim();
}

function asStringList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => trimString(item)).filter(Boolean);
}

function asObjectList(value, keys = []) {
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => {
      if (!row || typeof row !== 'object') return null;
      const next = {};
      for (const key of keys) next[key] = trimString(row[key]);
      return Object.values(next).some(Boolean) ? next : null;
    })
    .filter(Boolean);
}

function syncImageAsset(project = {}) {
  const image = trimString(project.image);
  const images = Array.isArray(project.images)
    ? project.images
        .map((entry) => {
          if (typeof entry === 'string') return {src: trimString(entry), crop: '50% 40%', altEn: '', altAr: ''};
          if (!entry || typeof entry !== 'object') return null;
          return {
            src: trimString(entry.src),
            crop: trimString(entry.crop) || '50% 40%',
            altEn: trimString(entry.altEn),
            altAr: trimString(entry.altAr),
            captionEn: trimString(entry.captionEn),
            captionAr: trimString(entry.captionAr),
          };
        })
        .filter((entry) => entry?.src)
    : [];
  const gallerySrcs = images.map((entry) => entry.src);
  const asset = {...(project.imageAsset && typeof project.imageAsset === 'object' ? project.imageAsset : {})};
  if (image) {
    asset.portfolio = image;
    if (!asset.card) asset.card = image;
    if (!asset.mobile) asset.mobile = image;
  }
  if (gallerySrcs.length) asset.gallery = gallerySrcs;
  const gallery = Array.isArray(project.gallery) && project.gallery.length
    ? project.gallery
    : gallerySrcs;
  return {
    ...project,
    image,
    images,
    gallery,
    imageAsset: asset,
  };
}

export function sanitizeProjectFields(project = {}) {
  const sectionsIn = project.sections && typeof project.sections === 'object' ? project.sections : {};
  const sections = {
    design: sectionsIn.design !== false,
    philosophy: sectionsIn.philosophy !== false,
    technical: sectionsIn.technical !== false,
    gallery: sectionsIn.gallery !== false,
    related: sectionsIn.related !== false,
  };
  return syncImageAsset({
    ...project,
    typeLabel: trimString(project.typeLabel),
    typeLabelAr: trimString(project.typeLabelAr),
    locationShort: trimString(project.locationShort),
    locationShortAr: trimString(project.locationShortAr),
    scope: trimString(project.scope),
    scopeAr: trimString(project.scopeAr),
    configurationLevels: trimString(project.configurationLevels),
    approach: trimString(project.approach),
    approachAr: trimString(project.approachAr),
    approachSupport: trimString(project.approachSupport),
    approachSupportAr: trimString(project.approachSupportAr),
    seoTitle: trimString(project.seoTitle),
    seoTitleAr: trimString(project.seoTitleAr),
    seoDescription: trimString(project.seoDescription),
    seoDescriptionAr: trimString(project.seoDescriptionAr),
    ogImage: trimString(project.ogImage),
    scopeOfWork: asStringList(project.scopeOfWork),
    scopeOfWorkAr: asStringList(project.scopeOfWorkAr),
    relatedProjectSlugs: asStringList(project.relatedProjectSlugs),
    disciplines: asObjectList(project.disciplines, ['title', 'titleAr', 'text', 'textAr']),
    technicalDetails: asObjectList(project.technicalDetails, ['label', 'labelAr', 'value', 'valueAr']),
    videos: asObjectList(project.videos, ['src', 'poster', 'title', 'titleAr']),
    hideDisciplines: Boolean(project.hideDisciplines),
    featured: Boolean(project.featured),
    displayOrder: Number.isFinite(Number(project.displayOrder)) ? Number(project.displayOrder) : project.displayOrder,
    sections,
  });
}

export function normalizeProjectRelations(project = {}, sectors = [], services = []) {
  const sectorValues = Array.isArray(project.sectors) && project.sectors.length
    ? project.sectors
    : project.category
      ? [project.category]
      : [];
  const serviceValues = Array.isArray(project.services) ? project.services : [];
  const sectorSlugs = [...new Set(sectorValues.map((value) => matchSectorSlug(value, sectors)).filter(Boolean))];
  const serviceSlugs = [...new Set(serviceValues.map((value) => matchServiceSlug(value, services)).filter(Boolean))];
  const primarySector = sectors.find((sector) => sector.slug === sectorSlugs[0]);
  const currentCategory = String(project.category || '').trim();
  const category =
    project.slug === 'labor-community-meg'
      ? 'labour-community'
      : project.slug === 'hotel-abu-dhabi-island-e10'
        ? 'hospitality'
        : currentCategory || primarySector?.projectCategory || '';
  const legacySector = trimString(project.sector) || category || primarySector?.projectCategory || '';
  return sanitizeProjectFields({
    ...project,
    sectors: sectorSlugs,
    services: serviceSlugs,
    category,
    sector: legacySector,
  });
}

async function seedProjects() {
  const {readFile} = await import('fs/promises');
  const path = await import('path');
  const file = path.join(process.cwd(), 'content', 'cms', 'projects.json');
  try {
    const parsed = JSON.parse(await readFile(file, 'utf8'));
    return clone(Array.isArray(parsed) ? parsed : []).map((project) => ({
      status: 'published',
      ...project,
    }));
  } catch {
    return [];
  }
}

export async function loadProjectsCollection() {
  if (countPortfolioRows() === 0) {
    const fromJson = await ensureCollection('projects', seedProjects);
    const clean = fromJson.filter((item) => item?.slug && !LEGACY_PROJECT_SLUGS.has(item.slug));
    const seed = clean.length ? clean : await seedProjects();
    replacePortfolioRows(seed);
  }
  const existing = listPortfolioRows();
  const seed = await seedProjects();
  const have = new Set(existing.map((item) => item.slug));
  const missing = seed.filter((item) => item.slug && !have.has(item.slug) && !LEGACY_PROJECT_SLUGS.has(item.slug));
  for (const item of missing) upsertPortfolioRow(item);
  const seedBySlug = new Map(seed.map((item) => [item.slug, item]));
  for (const row of existing) {
    const next = seedBySlug.get(row.slug);
    if (!next) continue;
    // Soft-merge profile/seed updates into the runtime SQLite row without dropping
    // runtime-only fields. Always keep slug/id stable.
    const merged = {...row, ...next, slug: row.slug, id: row.id || next.id};
    const changed =
      next.category !== row.category
      || next.displayOrder !== row.displayOrder
      || next.image !== row.image
      || next.location !== row.location
      || next.description !== row.description
      || next.scope !== row.scope
      || next.sector !== row.sector
      || JSON.stringify(next.sectors || []) !== JSON.stringify(row.sectors || [])
      || JSON.stringify(next.scopeOfWork || []) !== JSON.stringify(row.scopeOfWork || [])
      || JSON.stringify(next.scopeOfWorkAr || []) !== JSON.stringify(row.scopeOfWorkAr || [])
      || JSON.stringify(next.images || []) !== JSON.stringify(row.images || [])
      || next.configurationLevels !== row.configurationLevels;
    if (changed) {
      upsertPortfolioRow(merged);
    }
  }
  return listPortfolioRows();
}

export async function getProjects() {
  const {getSectors, getServices} = await import('./content-service');
  const [items, sectors, services] = await Promise.all([
    loadProjectsCollection(),
    getSectors(),
    getServices(),
  ]);
  return items
    .map((item) => normalizeProjectRelations(item, sectors, services))
    .sort((a, b) => {
      const ao = Number.isFinite(a.displayOrder) ? a.displayOrder : 999;
      const bo = Number.isFinite(b.displayOrder) ? b.displayOrder : 999;
      if (ao !== bo) return ao - bo;
      return String(a.slug).localeCompare(String(b.slug));
    });
}

export async function getProjectBySlug(slug) {
  await loadProjectsCollection();
  const row = getPortfolioRow(slug);
  if (!row) return null;
  const {getSectors, getServices} = await import('./content-service');
  const [sectors, services] = await Promise.all([getSectors(), getServices()]);
  return normalizeProjectRelations(row, sectors, services);
}

export async function saveProject(project) {
  if (!project?.slug) {
    const error = new Error('Project slug is required');
    error.status = 400;
    throw error;
  }
  const {getSectors, getServices} = await import('./content-service');
  const [sectors, services] = await Promise.all([getSectors(), getServices()]);
  const linked = normalizeProjectRelations(project, sectors, services);
  const saved = upsertPortfolioRow({
    ...linked,
    id: linked.id || linked.slug,
    status: linked.status || 'published',
    updatedAt: nowIso(),
  });
  await upsertCollectionItem('projects', saved, 'slug');
  return saved;
}

export async function deleteProject(slug) {
  deletePortfolioRow(slug);
  return deleteCollectionItem('projects', slug, 'slug');
}
