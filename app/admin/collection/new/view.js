import {adminText} from '@/lib/admin/translate';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission} from '@/lib/cms/permissions';
import {getCmsCollection} from '@/lib/admin/cms-collections';
import AdminShell from '@/components/admin/AdminShell';
import CollectionItemForm from '@/components/admin/CollectionItemForm';

export const dynamic = 'force-dynamic';

export default async function AdminCollectionNewPage({params}) {
  const {collection: collectionKey} = await params;
  const config = getCmsCollection(collectionKey);
  if (!config) notFound();

  const {user, navItems, session} = await requireAdminPage(config.write);
  const canWrite = hasPermission(session.role, config.write);
  const fields = await config.fields();
  const listHref = `/admin/${config.path}`;

  return (
    <AdminShell
      user={user}
      navItems={navItems}
      title={adminText(`New ${config.label}`)}
      subtitle={adminText('Create a new record')}
      actions={
        <Link className="adm-btn-ghost" href={listHref}>
          {adminText(`Back to ${config.label}`)}
        </Link>
      }
    >
      <CollectionItemForm
        mode="create"
        resource={config.resource}
        fields={fields}
        createDefaults={config.createDefaults || {}}
        canWrite={canWrite}
        listHref={listHref}
      />
    </AdminShell>
  );
}
