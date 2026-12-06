
import {adminText} from '@/lib/admin/translate';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission, PERMS} from '@/lib/cms/permissions';
import {getProjects, getSectors, getServices} from '@/lib/cms/content-service';
import {buildProjectAdminFields, PROJECT_CREATE_DEFAULTS} from '@/lib/admin/project-form';
import AdminShell from '@/components/admin/AdminShell';
import CollectionTable from '@/components/admin/CollectionTable';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const {user, navItems, session} = await requireAdminPage(PERMS.PROJECTS_READ);
  const [items, sectors, services] = await Promise.all([getProjects(), getSectors(), getServices()]);
  const canWrite = hasPermission(session.role, PERMS.PROJECTS_WRITE);
  const fields = buildProjectAdminFields({sectors, services, projects: items});

  return (
    <AdminShell
      user={user}
      navItems={navItems}
      title={adminText('Projects')}
      subtitle={adminText(`${items.length} projects`)}
    >
      <CollectionTable
        resource="projects"
        basePath="/admin/projects"
        items={items}
        titleKey="title"
        slugKey="slug"
        canWrite={canWrite}
        fields={fields}
        createDefaults={{...PROJECT_CREATE_DEFAULTS}}
      />
    </AdminShell>
  );
}
