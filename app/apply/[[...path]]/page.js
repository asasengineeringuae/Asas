import {cookies, headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {getPublicJobBySlug} from '@/lib/cms/public-data';

export const dynamic = 'force-dynamic';

async function resolveLocale() {
  try {
    const jar = await cookies();
    const fromCookie = jar.get('asas-locale')?.value;
    if (fromCookie === 'ar' || fromCookie === 'en') return fromCookie;
  } catch {
    /* ignore */
  }
  try {
    const header = (await headers()).get('accept-language') || '';
    if (/(^|,)\s*ar\b/i.test(header)) return 'ar';
  } catch {
    /* ignore */
  }
  return 'en';
}

export default async function ApplyRedirect({params}) {
  const {path} = await params;
  const slug = Array.isArray(path) ? path[0] : '';
  const locale = await resolveLocale();

  if (!slug) redirect(`/${locale}/careers#apply`);

  const job = await getPublicJobBySlug(slug);
  if (!job || job.status !== 'open') redirect(`/${locale}/careers#apply`);

  redirect(`/${locale}/careers/${job.slug}#apply`);
}
