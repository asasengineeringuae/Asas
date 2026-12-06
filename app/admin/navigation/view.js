import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission, PERMS} from '@/lib/cms/permissions';
import {getNavigation} from '@/lib/cms/content-service';
import AdminShell from '@/components/admin/AdminShell';
import NavigationManager from '@/components/admin/site/NavigationManager';
import './navigation-studio.css';

export const dynamic = 'force-dynamic';

export default async function AdminNavigationPage() {
  const {user, navItems, session} = await requireAdminPage(PERMS.NAVIGATION_READ);
  const document = await getNavigation();
  const canWrite = hasPermission(session.role, PERMS.NAVIGATION_WRITE);

  return (
    <AdminShell user={user} navItems={navItems}>
      <NavigationManager initialValue={document} canWrite={canWrite} />
    </AdminShell>
  );
}
