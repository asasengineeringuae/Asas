import {adminText} from '@/lib/admin/translate';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission, PERMS} from '@/lib/cms/permissions';
import {getLinkInBio} from '@/lib/cms/content-service';
import AdminShell from '@/components/admin/AdminShell';
import LinkInBioEditor from '@/components/admin/LinkInBioEditor';

export const dynamic = 'force-dynamic';

export default async function AdminLinkPage() {
  const {user, navItems, session} = await requireAdminPage(PERMS.SETTINGS_READ);
  const document = await getLinkInBio();
  const canWrite = hasPermission(session.role, PERMS.SETTINGS_WRITE);

  return (
    <AdminShell
      user={user}
      navItems={navItems}
      title={adminText('Link page')}
      subtitle={adminText('Public link-in-bio page at /en/links — same idea as Linktree, fully editable here.')}
    >
      <LinkInBioEditor initialValue={document} canWrite={canWrite} />
    </AdminShell>
  );
}
