
import {Suspense} from 'react';
import {adminText} from '@/lib/admin/translate';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission, PERMS} from '@/lib/cms/permissions';
import {getSeoSettings} from '@/lib/cms/seo-store';
import AdminShell from '@/components/admin/AdminShell';
import SeoControlCenter from '@/components/admin/seo/SeoControlCenter';
import './seo-studio.css';

export const dynamic = 'force-dynamic';

export default async function AdminSeoPage({searchParams}) {
  const {user, navItems, session} = await requireAdminPage(PERMS.SEO_READ);
  const settings = await getSeoSettings();
  const canWrite = hasPermission(session.role, PERMS.SEO_WRITE);
  const canWriteRedirects = hasPermission(session.role, PERMS.REDIRECTS_WRITE);
  const params = await searchParams;
  const initialTab = typeof params?.tab === 'string' ? params.tab : 'overview';

  return (
    <AdminShell user={user} navItems={navItems}>
      <Suspense
        fallback={
          <div className="seo-card seo-loading">
            {adminText('Loading SEO Control Center…')}
          </div>
        }
      >
        <SeoControlCenter
          canWrite={canWrite}
          canWriteRedirects={canWriteRedirects}
          initialSettings={settings}
          initialTab={initialTab}
        />
      </Suspense>
    </AdminShell>
  );
}
