'use client';

import {adminText} from '@/lib/admin/translate';
import {useMemo, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {Archive, Pencil, RotateCcw, Trash2} from 'lucide-react';
import EmptyState from '@/components/admin/ui/EmptyState';
import ConfirmDialog from '@/components/admin/ui/ConfirmDialog';
import TableDataBar, {uniqueFilterOptions} from '@/components/admin/ui/TableDataBar';
import {useToast} from '@/components/admin/ui/ToastProvider';
import {FormButton} from '@/components/admin/ui/form/FormControls';
import {datedExportName, downloadCsv, downloadExcel, downloadPdf} from '@/lib/admin/table-io';
import {blankItem, draftToPayload, getValue} from '@/components/admin/collection-form-utils';

function isArchived(item) {
  return Boolean(item?.archivedAt);
}

function itemKey(item, idKey, slugKey) {
  return item?.[idKey] ?? item?.[slugKey];
}

export default function CollectionTable({
  resource,
  items: initialItems = [],
  titleKey = 'title',
  slugKey = 'slug',
  idKey = 'id',
  statusKey = 'status',
  fields = [],
  canWrite = false,
  readOnly = false,
  createDefaults = {},
  emptyLabel = 'No items yet.',
  allowDelete = true,
  basePath = '',
}) {
  const router = useRouter();
  const {toast} = useToast();
  const [items, setItems] = useState(initialItems);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [listMode, setListMode] = useState('active');
  const [selected, setSelected] = useState(() => new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [confirm, setConfirm] = useState(null);

  const writable = canWrite && !readOnly;

  const archiveCount = useMemo(() => items.filter(isArchived).length, [items]);
  const activeCount = items.length - archiveCount;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (listMode === 'archive' ? !isArchived(item) : isArchived(item)) return false;
      if (statusKey && statusFilter && String(item?.[statusKey] || '') !== statusFilter) return false;
      if (!q) return true;
      const name = String(getValue(item, titleKey) || '').toLowerCase();
      const slug = String(getValue(item, slugKey) || item?.[idKey] || '').toLowerCase();
      const status = String(item?.[statusKey] || '').toLowerCase();
      return name.includes(q) || slug.includes(q) || status.includes(q);
    });
  }, [items, query, titleKey, slugKey, idKey, statusKey, statusFilter, listMode]);

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize) || 1);
  const currentPage = Math.min(page, pageCount);
  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const allPageSelected =
    pagedItems.length > 0 && pagedItems.every((item) => selected.has(String(itemKey(item, idKey, slugKey))));
  const somePageSelected =
    pagedItems.some((item) => selected.has(String(itemKey(item, idKey, slugKey)))) && !allPageSelected;

  const tableColumns = useMemo(() => {
    const cols = [
      {key: titleKey, label: 'Name'},
      {key: slugKey, label: 'Web address'},
    ];
    if (statusKey) cols.push({key: statusKey, label: 'Status'});
    for (const field of fields) {
      if (!cols.some((c) => c.key === field.key)) cols.push({key: field.key, label: field.label || field.key});
    }
    return cols;
  }, [fields, titleKey, slugKey, statusKey]);

  function itemHref(item) {
    const key = item?.[idKey] ?? item?.[slugKey];
    if (!basePath || key == null || key === '') return basePath || '#';
    return `${basePath}/${encodeURIComponent(String(key))}`;
  }

  function openCreate() {
    if (basePath) {
      router.push(`${basePath}/new`);
      return;
    }
  }

  function openEdit(item) {
    if (basePath) {
      router.push(itemHref(item));
      return;
    }
  }

  async function importExcel(mapped) {
    if (!writable) return;
    setSaving(true);
    setError('');
    try {
      for (const row of mapped) {
        const payload = draftToPayload({...blankItem(fields, createDefaults), ...row}, fields);
        const res = await fetch('/api/admin/content', {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({resource, item: payload}),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Import failed');
      }
      const list = await fetch(`/api/admin/content?resource=${encodeURIComponent(resource)}`);
      if (list.ok) {
        const data = await list.json();
        if (Array.isArray(data.items)) setItems(data.items);
      }
      setMessage('Import completed.');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setSaving(false);
    }
  }

  async function upsertItem(payload) {
    const res = await fetch('/api/admin/content', {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({resource, item: payload}),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Update failed');
    return data.item;
  }

  function replaceItem(saved) {
    const key = itemKey(saved, idKey, slugKey);
    setItems((current) => {
      const index = current.findIndex((entry) => itemKey(entry, idKey, slugKey) === key);
      if (index < 0) return [...current, saved];
      const copy = [...current];
      copy[index] = saved;
      return copy;
    });
  }

  async function archiveItems(targets) {
    if (!writable || !allowDelete || !targets.length) return;
    setError('');
    const stamped = new Date().toISOString();
    const previous = targets.map((item) => ({...item}));
    try {
      for (const item of targets) {
        const saved = await upsertItem({...item, archivedAt: stamped});
        replaceItem(saved);
      }
      setSelected(new Set());
      toast({
        title: targets.length === 1 ? 'Moved to archive' : 'Items archived',
        description: `${targets.length} item(s)`,
        variant: 'success',
        duration: 6000,
        action: {
          label: 'Undo',
          onClick: async () => {
            for (const item of previous) {
              const restored = await upsertItem({...item, archivedAt: null});
              replaceItem(restored);
            }
            router.refresh();
          },
        },
      });
      router.refresh();
    } catch (err) {
      setError(err.message || 'Archive failed');
      toast({title: 'Archive failed', description: err.message, variant: 'error'});
    }
  }

  async function restoreItems(targets) {
    if (!writable || !targets.length) return;
    setError('');
    try {
      for (const item of targets) {
        const saved = await upsertItem({...item, archivedAt: null});
        replaceItem(saved);
      }
      setSelected(new Set());
      toast({title: 'Restored', variant: 'success'});
      router.refresh();
    } catch (err) {
      setError(err.message || 'Restore failed');
      toast({title: 'Restore failed', description: err.message, variant: 'error'});
    }
  }

  async function purgeItems(targets) {
    if (!writable || !allowDelete || !targets.length) return;
    setError('');
    try {
      for (const item of targets) {
        const params = new URLSearchParams({resource, purge: '1'});
        if (item?.[slugKey]) params.set('slug', String(item[slugKey]));
        else if (item?.[idKey] != null) params.set('id', String(item[idKey]));
        const res = await fetch(`/api/admin/content?${params.toString()}`, {method: 'DELETE'});
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Delete failed');
        const key = itemKey(item, idKey, slugKey);
        setItems((current) => current.filter((entry) => itemKey(entry, idKey, slugKey) !== key));
      }
      setSelected(new Set());
      toast({title: 'Permanently deleted', variant: 'success'});
      router.refresh();
    } catch (err) {
      setError(err.message || 'Delete failed');
      toast({title: 'Delete failed', description: err.message, variant: 'error'});
    }
  }

  function toggleSelect(key, checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(String(key));
      else next.delete(String(key));
      return next;
    });
  }

  function toggleSelectPage(checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const item of pagedItems) {
        const key = String(itemKey(item, idKey, slugKey));
        if (checked) next.add(key);
        else next.delete(key);
      }
      return next;
    });
  }

  function selectedItems() {
    return items.filter((item) => selected.has(String(itemKey(item, idKey, slugKey))));
  }

  async function exportSelected(kind) {
    const rows = selectedItems();
    if (!rows.length) return;
    const cols = tableColumns.filter((column) => column.key !== 'password');
    const stamp = datedExportName(resource, kind === 'pdf' ? 'pdf' : kind === 'csv' ? 'csv' : 'xlsx');
    if (kind === 'csv') downloadCsv(stamp, cols, rows);
    else if (kind === 'pdf') await downloadPdf(stamp, resource, cols, rows);
    else await downloadExcel(stamp, cols, rows);
    toast({title: 'Export ready', variant: 'success'});
  }

  const showingFrom = filteredItems.length ? (currentPage - 1) * pageSize + 1 : 0;
  const showingTo = Math.min(filteredItems.length, currentPage * pageSize);

  return (
    <div>
      {error ? <p className="adm-error">{adminText(error)}</p> : null}
      {message ? <p className="adm-success">{adminText(message)}</p> : null}

      <div className="adm-card p3-collection">
        <div className="adm-list-toolbar">
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              width: '100%',
            }}
          >
            <div>
              <strong className="adm-list-count">
                {adminText(filteredItems.length)}{' '}
                {adminText(filteredItems.length === 1 ? 'item' : 'items')}
              </strong>
              <p className="adm-section-help" style={{margin: '4px 0 0'}}>
                {adminText('Search, edit, and publish content for the website.')}
              </p>
            </div>
            <div className="dt-tabs" role="tablist" aria-label={adminText('List mode')}>
              <button
                type="button"
                className={listMode === 'active' ? 'is-on' : ''}
                onClick={() => {
                  setListMode('active');
                  setPage(1);
                  setSelected(new Set());
                }}
              >
                {adminText('Active')} ({adminText(activeCount)})
              </button>
              <button
                type="button"
                className={listMode === 'archive' ? 'is-on' : ''}
                onClick={() => {
                  setListMode('archive');
                  setPage(1);
                  setSelected(new Set());
                }}
              >
                {adminText('Archive')} ({adminText(archiveCount)})
              </button>
            </div>
          </div>
          <TableDataBar
            query={query}
            onQuery={(value) => {
              setQuery(value);
              setPage(1);
            }}
            filter={statusKey ? statusFilter : undefined}
            onFilter={
              statusKey
                ? (value) => {
                    setStatusFilter(value);
                    setPage(1);
                  }
                : undefined
            }
            filterLabel="All statuses"
            filterOptions={
              statusKey
                ? uniqueFilterOptions(
                    items.filter((item) => (listMode === 'archive' ? isArchived(item) : !isArchived(item))),
                    statusKey,
                  )
                : []
            }
            columns={tableColumns}
            rows={filteredItems}
            filename={resource}
            title={resource}
            canImport={writable && listMode === 'active'}
            onImport={importExcel}
            extra={
              writable && listMode === 'active' ? (
                <FormButton variant="primary" onClick={openCreate}>
                  {adminText('Add new')}
                </FormButton>
              ) : null
            }
          />
        </div>

        {selected.size ? (
          <div className="dt-bulk" role="status">
            <b>
              {adminText(selected.size)} {adminText('selected')}
            </b>
            {listMode === 'active' && writable && allowDelete ? (
              <FormButton size="sm" variant="danger" onClick={() => archiveItems(selectedItems())}>
                <Archive size={14} />
                {adminText('Archive selected')}
              </FormButton>
            ) : null}
            {listMode === 'archive' && writable ? (
              <>
                <FormButton size="sm" onClick={() => restoreItems(selectedItems())}>
                  <RotateCcw size={14} />
                  {adminText('Restore selected')}
                </FormButton>
                {allowDelete ? (
                  <FormButton
                    size="sm"
                    variant="danger"
                    onClick={() => setConfirm({kind: 'purge', items: selectedItems(), phrase: 'DELETE'})}
                  >
                    <Trash2 size={14} />
                    {adminText('Delete permanently')}
                  </FormButton>
                ) : null}
              </>
            ) : null}
            <FormButton size="sm" variant="ghost" onClick={() => exportSelected('xlsx')}>
              {adminText('Export selected')}
            </FormButton>
            <FormButton size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              {adminText('Clear selection')}
            </FormButton>
          </div>
        ) : null}

        {filteredItems.length === 0 ? (
          <EmptyState
            title={
              query ? 'No results' : listMode === 'archive' ? 'Archive is empty' : emptyLabel
            }
            description={
              query
                ? 'Try a different search term.'
                : listMode === 'archive'
                  ? 'Archived items will appear here.'
                  : 'Create your first item to get started.'
            }
            actions={
              writable && listMode === 'active' && !query ? (
                <FormButton variant="primary" onClick={openCreate}>
                  {adminText('Add first item')}
                </FormButton>
              ) : null
            }
          />
        ) : (
          <>
            <div className="cms-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th style={{width: 42}}>
                      <input
                        className="dt-check"
                        type="checkbox"
                        checked={allPageSelected}
                        ref={(node) => {
                          if (node) node.indeterminate = somePageSelected;
                        }}
                        onChange={(e) => toggleSelectPage(e.target.checked)}
                        aria-label={adminText('Select all on this page')}
                      />
                    </th>
                    <th>{adminText('Name')}</th>
                    <th>{adminText('Web address')}</th>
                    {statusKey ? <th>{adminText('Status')}</th> : null}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {pagedItems.map((item) => {
                    const key = String(itemKey(item, idKey, slugKey));
                    return (
                      <tr key={key}>
                        <td>
                          <input
                            className="dt-check"
                            type="checkbox"
                            checked={selected.has(key)}
                            onChange={(e) => toggleSelect(key, e.target.checked)}
                            aria-label={adminText('Select row')}
                          />
                        </td>
                        <td>
                          <strong>{getValue(item, titleKey) || '—'}</strong>
                        </td>
                        <td style={{color: 'var(--cms-muted)', fontSize: 13}}>
                          {getValue(item, slugKey) || item?.[idKey] || '—'}
                        </td>
                        {statusKey ? (
                          <td>
                            {item?.[statusKey] ? (
                              <span className={`adm-badge ${item[statusKey]}`}>{adminText(item[statusKey])}</span>
                            ) : (
                              '—'
                            )}
                          </td>
                        ) : null}
                        <td>
                          <div className="cms-row-actions">
                            {basePath ? (
                              <Link className="fk-btn ghost sm" href={itemHref(item)}>
                                <Pencil size={14} />
                                {adminText(writable ? 'Edit' : 'View')}
                              </Link>
                            ) : (
                              <FormButton size="sm" variant="ghost" onClick={() => openEdit(item)}>
                                <Pencil size={14} />
                                {adminText(writable ? 'Edit' : 'View')}
                              </FormButton>
                            )}
                            {writable && allowDelete && listMode === 'active' ? (
                              <FormButton size="sm" variant="ghost" onClick={() => archiveItems([item])} aria-label={adminText('Archive')}>
                                <Archive size={14} />
                              </FormButton>
                            ) : null}
                            {writable && listMode === 'archive' ? (
                              <FormButton size="sm" variant="ghost" onClick={() => restoreItems([item])} aria-label={adminText('Restore')}>
                                <RotateCcw size={14} />
                              </FormButton>
                            ) : null}
                            {writable && allowDelete && listMode === 'archive' ? (
                              <FormButton
                                size="sm"
                                variant="icon"
                                onClick={() => setConfirm({kind: 'purge', items: [item], phrase: 'DELETE'})}
                                aria-label={adminText('Delete permanently')}
                              >
                                <Trash2 size={14} />
                              </FormButton>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="dt-card-list">
              {pagedItems.map((item) => {
                const key = String(itemKey(item, idKey, slugKey));
                return (
                  <div key={key} className="dt-card">
                    <label style={{display: 'flex', gap: 10, alignItems: 'center'}}>
                      <input
                        className="dt-check"
                        type="checkbox"
                        checked={selected.has(key)}
                        onChange={(e) => toggleSelect(key, e.target.checked)}
                      />
                      <strong>{getValue(item, titleKey) || '—'}</strong>
                    </label>
                    <div style={{color: 'var(--cms-muted)', fontSize: 12, marginTop: 6}}>
                      {getValue(item, slugKey) || item?.[idKey] || '—'}
                    </div>
                    <div className="cms-row-actions" style={{marginTop: 10}}>
                      {basePath ? (
                        <Link className="fk-btn ghost sm" href={itemHref(item)}>
                          {adminText(writable ? 'Edit' : 'View')}
                        </Link>
                      ) : (
                        <FormButton size="sm" variant="ghost" onClick={() => openEdit(item)}>
                          {adminText(writable ? 'Edit' : 'View')}
                        </FormButton>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="dt-pager">
              <span>
                {adminText('Showing')} {adminText(showingFrom)}–{adminText(showingTo)} {adminText('of')}{' '}
                {adminText(filteredItems.length)}
              </span>
              <label>
                {adminText('Rows')}{' '}
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value) || 25);
                    setPage(1);
                  }}
                >
                  {[10, 25, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <span className="spacer" />
              <FormButton size="sm" variant="ghost" disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                {adminText('Previous')}
              </FormButton>
              <span>
                {adminText(currentPage)} / {adminText(pageCount)}
              </span>
              <FormButton
                size="sm"
                variant="ghost"
                disabled={currentPage >= pageCount}
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              >
                {adminText('Next')}
              </FormButton>
            </div>
          </>
        )}
      </div>


      <ConfirmDialog
        open={Boolean(confirm)}
        danger
        title="Delete permanently?"
        description={
          confirm?.items?.length
            ? `This will permanently remove ${confirm.items.length} item(s). This cannot be undone.`
            : ''
        }
        confirmLabel="Delete permanently"
        confirmPhrase={confirm?.phrase || ''}
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          const targets = confirm?.items || [];
          setConfirm(null);
          await purgeItems(targets);
        }}
      />
    </div>
  );
}
