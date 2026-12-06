
import {adminText} from '@/lib/admin/translate';
import {requireAdminPage} from '@/lib/cms/guard';
import {hasPermission, PERMS} from '@/lib/cms/permissions';
import {getJobs} from '@/lib/cms/content-service';
import {getJobsBoardConfig} from '@/lib/cms/jobs-board';
import AdminShell from '@/components/admin/AdminShell';
import CollectionTable from '@/components/admin/CollectionTable';
import JobsBoardConnect from '@/components/admin/JobsBoardConnect';
import JobApplyLinks from '@/components/admin/JobApplyLinks';
import './careers-studio.css';

export const dynamic = 'force-dynamic';

const FIELDS = [
  {key: 'title', label: 'Title (EN)', type: 'text'},
  {key: 'titleAr', label: 'Title (AR)', type: 'text', dir: 'rtl'},
  {key: 'slug', label: 'Slug', type: 'text'},
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      {value: 'open', label: 'Open'},
      {value: 'closed', label: 'Closed'},
    ],
  },
  {key: 'department', label: 'Department', type: 'text'},
  {key: 'location', label: 'Location (EN)', type: 'text'},
  {key: 'locationAr', label: 'Location (AR)', type: 'text', dir: 'rtl'},
  {key: 'type', label: 'Employment type', type: 'text'},
  {key: 'cover', label: 'Hero image', type: 'image'},
  {key: 'summary', label: 'Summary (EN)', type: 'textarea'},
  {key: 'summaryAr', label: 'Summary (AR)', type: 'textarea', dir: 'rtl'},
  {key: 'description', label: 'Description (EN)', type: 'textarea', rows: 6},
  {key: 'descriptionAr', label: 'Description (AR)', type: 'textarea', rows: 6, dir: 'rtl'},
  {key: 'responsibilities', label: 'Responsibilities (EN)', type: 'list', hint: 'One per line.'},
  {key: 'responsibilitiesAr', label: 'Responsibilities (AR)', type: 'list', dir: 'rtl'},
  {key: 'requirements', label: 'Requirements (EN)', type: 'list', hint: 'One per line.'},
  {key: 'requirementsAr', label: 'Requirements (AR)', type: 'list', dir: 'rtl'},
  {key: 'applyUrl', label: 'External apply URL (Indeed / ATS)', type: 'text'},
  {key: 'source', label: 'Source', type: 'text'},
];

export default async function AdminCareersPage() {
  const {user, navItems, session} = await requireAdminPage(PERMS.CAREERS_READ);
  const [items, board] = await Promise.all([getJobs(), getJobsBoardConfig()]);
  const canWrite = hasPermission(session.role, PERMS.CAREERS_WRITE);

  return (
    <AdminShell
      user={user}
      navItems={navItems}
      title={adminText('Careers')}
      subtitle={adminText(`${items.length} roles`)}
    >
      <div className="careers-studio">
        <JobApplyLinks jobs={items} />
        {canWrite ? <JobsBoardConnect config={board} /> : null}
        <CollectionTable
          resource="jobs"
          basePath="/admin/careers"
          items={items}
          titleKey="title"
          slugKey="slug"
          canWrite={canWrite}
          fields={FIELDS}
          createDefaults={{
            status: 'open',
            type: 'full-time',
            responsibilities: [],
            responsibilitiesAr: [],
            requirements: [],
            requirementsAr: [],
          }}
        />
        <p className="careers-note">
          {adminText(
            'Each saved job gets its own public page at /en/careers/{slug} with the details and apply form.',
          )}
        </p>
      </div>
    </AdminShell>
  );
}
