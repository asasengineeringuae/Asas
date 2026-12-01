import {ensureDocument, writeDocument} from '@/lib/cms/json-store';
import {getJobs, saveJob} from '@/lib/cms/content-service';

const DOC = 'jobs-board';

export const JOB_BOARD_PROVIDERS = [
  {id: 'auto', label: 'Auto-detect from URL'},
  {id: 'indeed', label: 'Indeed XML feed'},
  {id: 'greenhouse', label: 'Greenhouse job board'},
  {id: 'lever', label: 'Lever job board'},
  {id: 'workable', label: 'Workable job board'},
  {id: 'rss', label: 'RSS / Atom'},
  {id: 'json', label: 'JSON feed'},
];

const DEFAULT_CONFIG = {
  enabled: false,
  provider: 'auto',
  feedUrl: '',
  greenhouseBoard: '',
  leverCompany: '',
  workableAccount: '',
  closeMissing: true,
  lastSyncAt: '',
  lastSyncError: '',
  lastSyncCount: 0,
};

export async function getJobsBoardConfig() {
  const raw = await ensureDocument(DOC, () => ({...DEFAULT_CONFIG}));
  return {...DEFAULT_CONFIG, ...(raw || {})};
}

export async function saveJobsBoardConfig(patch = {}) {
  const current = await getJobsBoardConfig();
  const next = {
    ...current,
    ...patch,
    feedUrl: String(patch.feedUrl ?? current.feedUrl ?? '').trim(),
    greenhouseBoard: slugPart(patch.greenhouseBoard ?? current.greenhouseBoard),
    leverCompany: slugPart(patch.leverCompany ?? current.leverCompany),
    workableAccount: slugPart(patch.workableAccount ?? current.workableAccount),
    provider: String(patch.provider || current.provider || 'auto'),
    enabled: patch.enabled != null ? Boolean(patch.enabled) : Boolean(current.enabled),
    closeMissing: patch.closeMissing != null ? Boolean(patch.closeMissing) : Boolean(current.closeMissing),
  };
  await writeDocument(DOC, next);
  return next;
}

function slugPart(value) {
  return String(value || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '')
    .split('/')
    .pop()
    .replace(/[^a-z0-9_-]/gi, '');
}

function decodeXml(value) {
  return String(value || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function xmlTag(block, tag) {
  const re = new RegExp(
    `<${tag}[^>]*>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([\\s\\S]*?))</${tag}>`,
    'i',
  );
  const match = String(block || '').match(re);
  return decodeXml(match?.[1] ?? match?.[2] ?? '');
}

function slugify(value, fallback = 'role') {
  const ascii = String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii || fallback;
}

function mapEmploymentType(value) {
  const hay = String(value || '').toLowerCase();
  if (hay.includes('part')) return 'part-time';
  if (hay.includes('contract') || hay.includes('temp')) return 'contract';
  return 'full-time';
}

function guessDepartment(title = '', extra = '') {
  const hay = `${title} ${extra}`.toLowerCase();
  if (/architect/.test(hay)) return 'architecture';
  if (/structur|civil/.test(hay)) return 'structural';
  if (/\bmep\b|electromechan|electrical|mechanical|hvac/.test(hay)) return 'mep';
  if (/quantity|qs\b|cost/.test(hay)) return 'quantity-surveying';
  if (/supervis|project manager|construction/.test(hay)) return 'construction-management';
  return 'admin-support';
}

function toJob(raw) {
  const title = String(raw.title || '').trim();
  if (!title) return null;
  const description = stripHtml(raw.description || raw.summary || '');
  const summary = stripHtml(raw.summary || description).slice(0, 280);
  const sourceId = String(raw.sourceId || raw.slug || title).trim();
  const slug = slugify(raw.slug || title, slugify(sourceId, 'role'));
  return {
    slug,
    status: 'open',
    department: raw.department || guessDepartment(title, description),
    location: raw.location || 'Abu Dhabi',
    locationAr: raw.locationAr || '',
    type: mapEmploymentType(raw.type),
    title,
    titleAr: raw.titleAr || '',
    summary,
    summaryAr: raw.summaryAr || '',
    description,
    descriptionAr: raw.descriptionAr || '',
    responsibilities: Array.isArray(raw.responsibilities) ? raw.responsibilities : [],
    responsibilitiesAr: [],
    requirements: Array.isArray(raw.requirements) ? raw.requirements : [],
    requirementsAr: [],
    applyUrl: raw.applyUrl || '',
    source: raw.source || 'import',
    sourceId,
    postedAt: raw.postedAt || '',
  };
}

function parseIndeedXml(xml) {
  const blocks = String(xml).match(/<job\b[\s\S]*?<\/job>/gi) || [];
  return blocks
    .map((block) =>
      toJob({
        source: 'indeed',
        sourceId: xmlTag(block, 'referencenumber') || xmlTag(block, 'title'),
        title: xmlTag(block, 'title'),
        description: xmlTag(block, 'description'),
        location: xmlTag(block, 'city') || xmlTag(block, 'location'),
        type: xmlTag(block, 'jobtype') || xmlTag(block, 'type'),
        applyUrl: xmlTag(block, 'url') || xmlTag(block, 'applyurl'),
        postedAt: xmlTag(block, 'date'),
        department: xmlTag(block, 'category'),
      }),
    )
    .filter(Boolean);
}

function parseRss(xml) {
  const blocks = String(xml).match(/<item\b[\s\S]*?<\/item>/gi) || String(xml).match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  return blocks
    .map((block) =>
      toJob({
        source: 'rss',
        sourceId: xmlTag(block, 'guid') || xmlTag(block, 'id') || xmlTag(block, 'link'),
        title: xmlTag(block, 'title'),
        description: xmlTag(block, 'description') || xmlTag(block, 'summary') || xmlTag(block, 'content'),
        applyUrl: xmlTag(block, 'link'),
        postedAt: xmlTag(block, 'pubDate') || xmlTag(block, 'updated'),
      }),
    )
    .filter(Boolean);
}

function parseGreenhouse(data) {
  const list = Array.isArray(data?.jobs) ? data.jobs : [];
  return list
    .map((job) =>
      toJob({
        source: 'greenhouse',
        sourceId: String(job.id || job.internal_job_id || ''),
        title: job.title,
        description: job.content,
        location: job.location?.name,
        applyUrl: job.absolute_url,
        postedAt: job.updated_at || job.first_published,
        department: job.departments?.[0]?.name,
        type: job.metadata?.find?.((item) => /type/i.test(item.name))?.value,
      }),
    )
    .filter(Boolean);
}

function parseLever(data) {
  const list = Array.isArray(data) ? data : [];
  return list
    .map((job) =>
      toJob({
        source: 'lever',
        sourceId: job.id,
        title: job.text,
        description: job.descriptionPlain || job.description,
        location: job.categories?.location,
        department: job.categories?.team,
        type: job.categories?.commitment,
        applyUrl: job.hostedUrl || job.applyUrl,
        postedAt: job.createdAt ? new Date(job.createdAt).toISOString() : '',
      }),
    )
    .filter(Boolean);
}

function parseWorkable(data) {
  const list = Array.isArray(data?.jobs) ? data.jobs : [];
  return list
    .map((job) =>
      toJob({
        source: 'workable',
        sourceId: job.shortcode || job.id,
        title: job.title,
        description: job.description,
        location: job.location?.city || job.city || job.location,
        department: job.department,
        type: job.employment_type,
        applyUrl: job.url || job.application_url,
      }),
    )
    .filter(Boolean);
}

function parseJson(data) {
  const list = Array.isArray(data) ? data : Array.isArray(data?.jobs) ? data.jobs : [];
  return list
    .map((job) =>
      toJob({
        source: job.source || 'json',
        sourceId: job.id || job.referencenumber || job.slug,
        title: job.title || job.name,
        titleAr: job.titleAr,
        description: job.description || job.content,
        summary: job.summary,
        location: job.location || job.city,
        type: job.type || job.jobtype,
        applyUrl: job.applyUrl || job.url,
        department: job.department,
        slug: job.slug,
      }),
    )
    .filter(Boolean);
}

export function detectProvider(config, body, contentType = '') {
  const chosen = String(config.provider || 'auto');
  if (chosen !== 'auto') return chosen;
  const url = String(config.feedUrl || '').toLowerCase();
  const type = String(contentType || '').toLowerCase();
  if (url.includes('greenhouse.io') || config.greenhouseBoard) return 'greenhouse';
  if (url.includes('lever.co') || config.leverCompany) return 'lever';
  if (url.includes('workable.com') || config.workableAccount) return 'workable';
  if (url.includes('indeed.') || /<source[\s>]|<job[\s>]/i.test(body)) return 'indeed';
  if (type.includes('xml') || type.includes('rss') || /<rss[\s>]|<feed[\s>]|<item[\s>]/i.test(body)) return 'rss';
  return 'json';
}

export function resolveFeedUrl(config) {
  const provider = String(config.provider || 'auto');
  if (config.feedUrl) return config.feedUrl;
  if ((provider === 'greenhouse' || provider === 'auto') && config.greenhouseBoard) {
    return `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(config.greenhouseBoard)}/jobs?content=true`;
  }
  if ((provider === 'lever' || provider === 'auto') && config.leverCompany) {
    return `https://api.lever.co/v0/postings/${encodeURIComponent(config.leverCompany)}?mode=json`;
  }
  if ((provider === 'workable' || provider === 'auto') && config.workableAccount) {
    return `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(config.workableAccount)}`;
  }
  return '';
}

export function parseJobsFeed(body, provider, contentType) {
  if (provider === 'indeed') return parseIndeedXml(body);
  if (provider === 'rss') return parseRss(body);
  if (provider === 'greenhouse') return parseGreenhouse(safeJson(body));
  if (provider === 'lever') return parseLever(safeJson(body));
  if (provider === 'workable') return parseWorkable(safeJson(body));
  if (contentType.includes('xml')) {
    const indeed = parseIndeedXml(body);
    return indeed.length ? indeed : parseRss(body);
  }
  return parseJson(safeJson(body));
}

function safeJson(body) {
  try {
    return JSON.parse(body);
  } catch {
    return {};
  }
}

export async function syncJobsBoard() {
  const config = await getJobsBoardConfig();
  const url = resolveFeedUrl(config);
  if (!url) {
    const error = new Error('Add an Indeed XML URL or a Greenhouse / Lever / Workable board.');
    error.status = 400;
    throw error;
  }

  const response = await fetch(url, {
    headers: {Accept: 'application/json, application/xml, text/xml, application/rss+xml, text/plain, */*'},
    cache: 'no-store',
  });
  if (!response.ok) {
    const error = new Error(`Feed request failed (${response.status})`);
    error.status = 502;
    throw error;
  }
  const contentType = response.headers.get('content-type') || '';
  const body = await response.text();
  const provider = detectProvider({...config, feedUrl: url}, body, contentType);
  const incoming = parseJobsFeed(body, provider, contentType);

  const existing = await getJobs();
  const usedSlugs = new Set(existing.map((job) => job.slug));
  let created = 0;
  let updated = 0;
  const seen = new Set();

  for (const job of incoming) {
    const match =
      existing.find((item) => item.source === job.source && item.sourceId && item.sourceId === job.sourceId) ||
      existing.find((item) => item.slug === job.slug && item.source);
    const slug = match?.slug || uniqueSlug(job.slug, usedSlugs);
    const next = {
      ...(match || {}),
      ...job,
      slug,
      id: match?.id || slug,
      status: 'open',
    };
    await saveJob(next);
    seen.add(String(job.sourceId));
    if (match) updated += 1;
    else created += 1;
  }

  let closed = 0;
  if (config.closeMissing) {
    for (const job of existing) {
      if (!job.source || job.source === 'cms') continue;
      if (job.source !== provider && job.source !== 'import') continue;
      if (job.sourceId && !seen.has(String(job.sourceId)) && job.status !== 'closed') {
        await saveJob({...job, status: 'closed'});
        closed += 1;
      }
    }
  }

  const saved = await saveJobsBoardConfig({
    ...config,
    lastSyncAt: new Date().toISOString(),
    lastSyncError: '',
    lastSyncCount: incoming.length,
    enabled: true,
  });

  return {config: saved, created, updated, closed, count: incoming.length, provider};
}

function uniqueSlug(base, used) {
  let slug = base || 'role';
  let index = 2;
  while (used.has(slug)) {
    slug = `${base}-${index}`;
    index += 1;
  }
  used.add(slug);
  return slug;
}
