import {notFound} from 'next/navigation';
import {getPublicLinkInBio} from '@/lib/cms/public-data';
import {staticPageMetadata} from '@/lib/cms/seo/page-meta';
import LinkPageClient from '@/components/links/LinkPageClient';

export const dynamic = 'force-dynamic';

export const generateMetadata = staticPageMetadata({
  path: 'links',
  titleEn: 'ASAS links',
  titleAr: 'روابط أساس',
  descriptionEn: 'Official ASAS Engineering links — website, social profiles and contact.',
  descriptionAr: 'روابط أساس الرسمية — الموقع وحسابات التواصل والاتصال.',
  image: '/brand/asas-links-share.png',
  schemaType: 'ProfilePage',
});

export default async function LinksPage({params}) {
  const {locale} = await params;
  const doc = await getPublicLinkInBio();
  if (!doc || doc.published === false) notFound();
  return <LinkPageClient locale={locale} doc={doc} />;
}
