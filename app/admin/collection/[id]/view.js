import {adminText} from '@/lib/admin/translate';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission} from '@/lib/cms/permissions';
import {findCollectionItem, getCmsCollection} from '@/lib/admin/cms-collections';
import AdminShell from '@/components/admin/AdminShell';
import CollectionItemForm from '@/components/admin/CollectionItemForm';

export const dynamic = 'force-dynamic';

export default async function AdminCollectionEditPage({params}) {
  const {collection: collectionKey, id} = await params;
  const config = getCmsCollection(collectionKey);
  if (!config) notFound();

  const {user, navItems, session} = await requireAdminPage(config.read);
  const canWrite = hasPermission(session.role, config.write);
  const [items, fields] = await Promise.all([config.list(), config.fields()]);
  const item = findCollectionItem(items, id, {
    idKey: config.idKey || 'id',
    slugKey: config.slugKey || 'slug',
  });
  if (!item) notFound();

  const listHref = `/admin/${config.path}`;
  const title =
    item[config.titleKey] || item[config.slugKey] || item[config.idKey] || `Edit ${config.label}`;

  return (
    <AdminShell
      user={user}
      navItems={navItems}
      title={adminText(String(title))}
      subtitle={adminText(item[config.slugKey] || item[config.idKey] || config.label)}
      actions={
        <Link className="adm-btn-ghost" href={listHref}>
          {adminText(`Back to ${config.label}`)}
        </Link>
      }
    >
      <CollectionItemForm
        mode="edit"
        resource={config.resource}
        fields={fields}
        initialItem={item}
        createDefaults={config.createDefaults || {}}
        canWrite={canWrite}
        listHref={listHref}
      />
    </AdminShell>
  );
}
