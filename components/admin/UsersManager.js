'use client';

import {adminText} from '@/lib/admin/translate';
import Link from 'next/link';
import {useMemo, useRef, useState} from 'react';
import {useRouter} from 'next/navigation';
import {
  FileSpreadsheet,
  FileText,
  Pencil,
  Search,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {ROLE_LABELS, ROLES} from '@/lib/cms/permissions';
import {formatAdminDateTime} from '@/lib/admin/locale';
import {
  datedExportName,
  downloadCsv,
  downloadExcel,
  downloadPdf,
  mapImportedRows,
  parseTableFile,
} from '@/lib/admin/table-io';
import AdminCloseButton from '@/components/admin/ui/AdminCloseButton';
import ConfirmDialog from '@/components/admin/ui/ConfirmDialog';
import {useToast} from '@/components/admin/ui/ToastProvider';
import {FormButton, FormInput} from '@/components/admin/ui/form/FormControls';

const ROLE_OPTIONS = Object.values(ROLES);

const TABLE_COLUMNS = [
  {key: 'name', label: 'Name'},
  {key: 'email', label: 'Email'},
  {key: 'role', label: 'Role'},
  {key: 'status', label: 'Status'},
  {key: 'password', label: 'Password'},
];

function initials(name = '') {
  return (
    String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?'
  );
}

function roleClass(role) {
  if (role === ROLES.SUPER_ADMIN) return 'is-super';
  if (role === ROLES.EDITOR) return 'is-editor';
  if (role === ROLES.SEO_MANAGER) return 'is-seo';
  return '';
}

export default function UsersManager({initialUsers, canWrite}) {
  const router = useRouter();
  const {toast} = useToast();
  const fileRef = useRef(null);
  const [users, setUsers] = useState(initialUsers);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({
    email: '',
    name: '',
    role: ROLES.EDITOR,
    password: '',
  });
  const [roleFilter, setRoleFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(() => new Set());
  const [confirm, setConfirm] = useState(null);

  const roleOptions = useMemo(
    () => ROLE_OPTIONS.map((role) => ({value: role, label: ROLE_LABELS[role]})),
    [],
  );

  const roleCounts = useMemo(() => {
    const counts = {all: users.length};
    for (const role of ROLE_OPTIONS) {
      counts[role] = users.filter((user) => user.role === role).length;
    }
    return counts;
  }, [users]);

  const visibleUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      if (roleFilter !== 'all' && user.role !== roleFilter) return false;
      if (!q) return true;
      return [user.name, user.email, user.role].join(' ').toLowerCase().includes(q);
    });
  }, [users, roleFilter, query]);

  const activeCount = users.filter((user) => user.active !== false).length;
  const exportRows = visibleUsers.map((user) => ({
    ...user,
    status: user.active ? 'Active' : 'Disabled',
  }));
  const allVisibleSelected =
    visibleUsers.length > 0 && visibleUsers.every((user) => selected.has(user.id));
  const someVisibleSelected =
    visibleUsers.some((user) => selected.has(user.id)) && !allVisibleSelected;

  async function refresh() {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    if (res.ok) setUsers(data.users || []);
    router.refresh();
  }

  async function importExcel(mapped) {
    if (!canWrite) return;
    setSaving(true);
    setError('');
    try {
      for (const row of mapped) {
        if (!row.email || !row.password) {
          throw new Error('Each imported user needs email and password columns.');
        }
        const res = await fetch('/api/admin/users', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            email: row.email,
            name: row.name || row.email,
            role: row.role || ROLES.EDITOR,
            password: row.password,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Import failed');
      }
      await refresh();
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setSaving(false);
    }
  }

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy('import');
    setError('');
    try {
      const raw = await parseTableFile(file);
      const mapped = mapImportedRows(raw, TABLE_COLUMNS).filter((row) =>
        Object.values(row).some((value) => String(value || '').trim()),
      );
      if (!mapped.length) throw new Error('No matching columns found in the file.');
      await importExcel(mapped);
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setBusy('');
    }
  }

  const exportCols = TABLE_COLUMNS.filter((column) => column.key !== 'password');

  async function exportExcel() {
    setBusy('excel');
    setError('');
    try {
      await downloadExcel(datedExportName('users', 'xlsx'), exportCols, exportRows);
    } catch (err) {
      setError(err.message || 'Excel export failed');
    } finally {
      setBusy('');
    }
  }

  async function exportCsv() {
    setBusy('csv');
    setError('');
    try {
      downloadCsv(datedExportName('users', 'csv'), exportCols, exportRows);
    } catch (err) {
      setError(err.message || 'CSV export failed');
    } finally {
      setBusy('');
    }
  }

  async function exportPdf() {
    setBusy('pdf');
    setError('');
    try {
      await downloadPdf(datedExportName('users', 'pdf'), 'Users', exportCols, exportRows);
    } catch (err) {
      setError(err.message || 'PDF export failed');
    } finally {
      setBusy('');
    }
  }

  function selectedUsers() {
    return users.filter((user) => selected.has(user.id));
  }

  function toggleSelect(id, checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectVisible(checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const user of visibleUsers) {
        if (checked) next.add(user.id);
        else next.delete(user.id);
      }
      return next;
    });
  }

  async function exportSelected() {
    const rows = selectedUsers().map((user) => ({
      ...user,
      status: user.active ? 'Active' : 'Disabled',
    }));
    if (!rows.length) return;
    setBusy('excel');
    try {
      await downloadExcel(datedExportName('users-selected', 'xlsx'), exportCols, rows);
      toast({title: 'Export ready', variant: 'success'});
    } catch (err) {
      setError(err.message || 'Excel export failed');
    } finally {
      setBusy('');
    }
  }

  async function bulkSetActive(active) {
    if (!canWrite) return;
    const targets = selectedUsers();
    for (const user of targets) {
      await patchUser(user.id, {active});
    }
    setSelected(new Set());
    toast({
      title: active ? 'Users enabled' : 'Users disabled',
      variant: 'success',
    });
  }

  async function onCreate(event) {
    event.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create user');
      setForm({email: '', name: '', role: ROLES.EDITOR, password: ''});
      setInviteOpen(false);
      await refresh();
    } catch (err) {
      setError(err.message || 'Could not create user');
    } finally {
      setSaving(false);
    }
  }

  async function patchUser(id, patch) {
    if (!canWrite) return;
    setError('');
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({id, ...patch}),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Update failed');
      return;
    }
    await refresh();
  }

  async function removeUser(id, {skipConfirm = false, silent = false} = {}) {
    if (!canWrite) return;
    if (!skipConfirm) {
      const user = users.find((entry) => entry.id === id);
      setConfirm({
        kind: 'delete',
        ids: [id],
        phrase: 'DELETE',
        description: user
          ? `This will permanently remove ${user.name || user.email}. This cannot be undone.`
          : 'This will permanently remove this user. This cannot be undone.',
      });
      return;
    }
    setError('');
    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({id}),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Delete failed');
      toast({title: 'Delete failed', description: data.error, variant: 'error'});
      return;
    }
    if (!silent) toast({title: 'User deleted', variant: 'success'});
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    await refresh();
  }

  const chipRoles = roleOptions.filter((option) => (roleCounts[option.value] || 0) > 0);

  return (
    <div className="ur-studio">
      <div className="ur-head">
        <div>
          <h1>{adminText('Users & roles')}</h1>
          <p>{adminText('Control who can edit content and SEO across the ASAS admin.')}</p>
        </div>
        <div className="ur-head-actions">
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            hidden
            onChange={onFile}
          />
          {canWrite ? (
            <button
              type="button"
              className="ur-btn"
              disabled={Boolean(busy) || saving}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={16} />
              {adminText(busy === 'import' ? 'Importing…' : 'Import')}
            </button>
          ) : null}
          <button
            type="button"
            className="ur-btn"
            disabled={Boolean(busy)}
            onClick={exportExcel}
          >
            <FileSpreadsheet size={16} />
            {adminText(busy === 'excel' ? 'Excel…' : 'Excel')}
          </button>
          <button type="button" className="ur-btn" disabled={Boolean(busy)} onClick={exportCsv}>
            <FileText size={16} />
            {adminText(busy === 'csv' ? 'CSV…' : 'CSV')}
          </button>
          <button type="button" className="ur-btn" disabled={Boolean(busy)} onClick={exportPdf}>
            <FileText size={16} />
            {adminText(busy === 'pdf' ? 'PDF…' : 'PDF')}
          </button>
          {canWrite ? (
            <button type="button" className="ur-btn primary" onClick={() => setInviteOpen(true)}>
              <UserPlus size={16} />
              {adminText('Invite user')}
            </button>
          ) : null}
        </div>
      </div>

      {error ? <p className="ur-msg">{adminText(error)}</p> : null}

      <div className="ur-summ">
        <div className="ur-kpi">
          <span className="ur-kico navy">
            <Users size={19} />
          </span>
          <div>
            <div className="ur-kpi-label">{adminText('Team members')}</div>
            <div className="ur-kpi-value">{adminText(users.length)}</div>
            <div className="ur-kpi-foot">{adminText('All accounts')}</div>
          </div>
        </div>
        <div className="ur-kpi">
          <span className="ur-kico green">
            <Shield size={19} />
          </span>
          <div>
            <div className="ur-kpi-label">{adminText('Active')}</div>
            <div className="ur-kpi-value">{adminText(activeCount)}</div>
            <div className="ur-kpi-foot">{adminText('Can sign in')}</div>
          </div>
        </div>
        <div className="ur-kpi">
          <span className="ur-kico amber">
            <UserPlus size={19} />
          </span>
          <div>
            <div className="ur-kpi-label">{adminText('Disabled')}</div>
            <div className="ur-kpi-value">{adminText(users.length - activeCount)}</div>
            <div className="ur-kpi-foot">{adminText('Access revoked')}</div>
          </div>
        </div>
        <div className="ur-kpi">
          <span className="ur-kico red">
            <Shield size={19} />
          </span>
          <div>
            <div className="ur-kpi-label">{adminText('Super admins')}</div>
            <div className="ur-kpi-value">{adminText(roleCounts[ROLES.SUPER_ADMIN] || 0)}</div>
            <div className="ur-kpi-foot">{adminText('Full access')}</div>
          </div>
        </div>
      </div>

      <div className="ur-card">
        <div className="ur-tbr">
          <label className="ur-search">
            <Search size={16} aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={adminText('Search people…')}
            />
          </label>
          <button
            type="button"
            className={`ur-chip${roleFilter === 'all' ? ' on' : ''}`}
            onClick={() => setRoleFilter('all')}
          >
            {adminText('All')}
            <span className="c">{adminText(roleCounts.all)}</span>
          </button>
          {chipRoles.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`ur-chip${roleFilter === option.value ? ' on' : ''}`}
              onClick={() => setRoleFilter(option.value)}
            >
              {adminText(option.label)}
              <span className="c">{adminText(roleCounts[option.value] || 0)}</span>
            </button>
          ))}
        </div>

        {selected.size && canWrite ? (
          <div className="dt-bulk" role="status">
            <b>
              {adminText(selected.size)} {adminText('selected')}
            </b>
            <FormButton size="sm" onClick={() => bulkSetActive(true)}>
              {adminText('Enable')}
            </FormButton>
            <FormButton size="sm" onClick={() => bulkSetActive(false)}>
              {adminText('Disable')}
            </FormButton>
            <FormButton size="sm" variant="ghost" onClick={exportSelected} disabled={Boolean(busy)}>
              {adminText('Export selected')}
            </FormButton>
            <FormButton
              size="sm"
              variant="danger"
              onClick={() =>
                setConfirm({
                  kind: 'bulk-delete',
                  ids: Array.from(selected),
                  phrase: 'DELETE',
                  description: `This will permanently remove ${selected.size} user(s). This cannot be undone.`,
                })
              }
            >
              <Trash2 size={14} />
              {adminText('Delete selected')}
            </FormButton>
            <FormButton size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              {adminText('Clear selection')}
            </FormButton>
          </div>
        ) : null}

        {!visibleUsers.length ? (
          <div className="ur-empty">{adminText('No users in this role.')}</div>
        ) : (
          <table className="ur-table">
            <thead>
              <tr>
                {canWrite ? (
                  <th style={{width: 42}}>
                    <input
                      className="dt-check"
                      type="checkbox"
                      checked={allVisibleSelected}
                      ref={(node) => {
                        if (node) node.indeterminate = someVisibleSelected;
                      }}
                      onChange={(e) => toggleSelectVisible(e.target.checked)}
                      aria-label={adminText('Select all visible users')}
                    />
                  </th>
                ) : null}
                <th>{adminText('User')}</th>
                <th>{adminText('Role')}</th>
                <th>{adminText('Status')}</th>
                <th>{adminText('Last login')}</th>
                {canWrite ? <th /> : null}
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id}>
                  {canWrite ? (
                    <td>
                      <input
                        className="dt-check"
                        type="checkbox"
                        checked={selected.has(user.id)}
                        onChange={(e) => toggleSelect(user.id, e.target.checked)}
                        aria-label={adminText(`Select ${user.name || user.email}`)}
                      />
                    </td>
                  ) : null}
                  <td>
                    <div className="ur-who">
                      {user.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="ur-av" src={user.photoUrl} alt="" />
                      ) : (
                        <span className="ur-av">{initials(user.name)}</span>
                      )}
                      <div>
                        <Link href={`/admin/users/${user.id}`}>
                          <b>{user.name}</b>
                        </Link>
                        <span>{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {canWrite ? (
                      <select
                        className="ur-role-select"
                        value={user.role}
                        onChange={(e) => patchUser(user.id, {role: e.target.value})}
                      >
                        {roleOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {adminText(option.label)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className={`ur-role ${roleClass(user.role)}`}>
                        {adminText(ROLE_LABELS[user.role] || user.role)}
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={`ur-pill ${user.active ? 'green' : 'gray'}`}>
                      {adminText(user.active ? 'Active' : 'Disabled')}
                    </span>
                  </td>
                  <td>{user.lastLoginAt ? formatAdminDateTime(user.lastLoginAt) : '—'}</td>
                  {canWrite ? (
                    <td>
                      <div className="ur-actions">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="ur-ibtn"
                          aria-label={adminText('Edit')}
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          className="ur-btn sm"
                          onClick={() => patchUser(user.id, {active: !user.active})}
                        >
                          {adminText(user.active ? 'Disable' : 'Enable')}
                        </button>
                        <button
                          type="button"
                          className="ur-ibtn"
                          aria-label={adminText('Delete')}
                          onClick={() => removeUser(user.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {inviteOpen ? (
        <div
          className="ur-drawer-backdrop"
          role="presentation"
          onClick={() => !saving && setInviteOpen(false)}
        >
          <aside
            className="ur-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={adminText('Invite team member')}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="ur-drawer-h">
              <div>
                <h2>{adminText('Invite team member')}</h2>
                <p>{adminText('Create an account with a temporary password.')}</p>
              </div>
              <AdminCloseButton onClick={() => setInviteOpen(false)} disabled={saving} />
            </header>
            <form className="ur-drawer-b" onSubmit={onCreate} id="ur-invite-form">
              <FormInput
                id="ur-name"
                label="Full name"
                required
                value={form.name}
                onChange={(value) => setForm((prev) => ({...prev, name: value}))}
              />
              <FormInput
                id="ur-email"
                label="Email"
                type="email"
                required
                value={form.email}
                onChange={(value) => setForm((prev) => ({...prev, email: value}))}
              />
              <FormInput
                id="ur-password"
                label="Temporary password"
                type="password"
                required
                minLength={10}
                hint="At least 10 characters"
                value={form.password}
                onChange={(value) => setForm((prev) => ({...prev, password: value}))}
              />
              <div className="ur-field">
                <label>{adminText('Role')}</label>
                <div className="ur-role-cards">
                  {roleOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`ur-role-card${form.role === option.value ? ' is-on' : ''}`}
                      onClick={() => setForm((prev) => ({...prev, role: option.value}))}
                    >
                      <span className={`ur-role ${roleClass(option.value)}`}>
                        {adminText(option.label)}
                      </span>
                      <div>
                        <b>{adminText(option.label)}</b>
                        <span>{adminText(option.value.replace(/_/g, ' '))}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </form>
            <footer className="ur-drawer-f">
              <FormButton disabled={saving} onClick={() => setInviteOpen(false)}>
                <X size={16} />
                {adminText('Cancel')}
              </FormButton>
              <FormButton type="submit" form="ur-invite-form" variant="primary" loading={saving}>
                <UserPlus size={16} />
                {adminText('Create user')}
              </FormButton>
            </footer>
          </aside>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(confirm)}
        danger
        title="Delete permanently?"
        description={confirm?.description || ''}
        confirmLabel="Delete permanently"
        confirmPhrase={confirm?.phrase || ''}
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          const ids = confirm?.ids || [];
          const kind = confirm?.kind;
          setConfirm(null);
          if (kind === 'bulk-delete') {
            for (const id of ids) {
              await removeUser(id, {skipConfirm: true, silent: true});
            }
            setSelected(new Set());
            toast({title: 'Users deleted', variant: 'success'});
            return;
          }
          for (const id of ids) {
            await removeUser(id, {skipConfirm: true});
          }
        }}
      />
    </div>
  );
}
