'use client';

import {adminText} from '@/lib/admin/translate';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import FocalPointPicker from '@/components/admin/media/FocalPointPicker';
import ImageCropDialog from '@/components/admin/media/ImageCropDialog';
import AdminCloseButton from '@/components/admin/ui/AdminCloseButton';
import EmptyState from '@/components/admin/ui/EmptyState';
import ConfirmDialog from '@/components/admin/ui/ConfirmDialog';
import {
  FormButton,
  FormInput,
  FormSelect,
  FormTextarea,
} from '@/components/admin/ui/form/FormControls';
import {formatAdminDateTime} from '@/lib/admin/locale';
import {Image} from 'lucide-react';

function isImageItem(item) {
  return String(item?.mime || '').startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(item?.url || '');
}

function formatBytes(size) {
  const n = Number(size) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaLibraryPage({initialItems = [], canWrite = false}) {
  const [items, setItems] = useState(initialItems);
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState('');
  const [usageFilter, setUsageFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [selected, setSelected] = useState(null);
  const [savingMeta, setSavingMeta] = useState(false);
  const [usageConflict, setUsageConflict] = useState(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const inputRef = useRef(null);
  const replaceRef = useRef(null);

  const load = useCallback(async (q = '', usage = '') => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      params.set('includeUsage', '1');
      if (usage) params.set('usage', usage);
      const res = await fetch(`/api/admin/media?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load media');
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message || 'Failed to load media');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => load(query, usageFilter), 250);
    return () => clearTimeout(handle);
  }, [query, usageFilter, load]);

  const filtered = useMemo(() => {
    const list = [...items];
    if (sort === 'oldest') list.sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    else if (sort === 'name') {
      list.sort((a, b) =>
        String(a.titleEn || a.filename || '').localeCompare(String(b.titleEn || b.filename || '')),
      );
    } else if (sort === 'size') list.sort((a, b) => (Number(b.size) || 0) - (Number(a.size) || 0));
    else list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return list;
  }, [items, sort]);

  async function uploadFiles(fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!canWrite || !files.length) return;
    setUploading(true);
    setProgress(10);
    setError('');
    setMessage('');
    try {
      const body = new FormData();
      files.forEach((file) => body.append('file', file));
      setProgress(45);
      const res = await fetch('/api/admin/media', {method: 'POST', body});
      setProgress(90);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      const uploaded = Array.isArray(data.items) ? data.items : data.item ? [data.item] : [];
      setItems((current) => {
        const ids = new Set(uploaded.map((item) => item.id));
        return [...uploaded, ...current.filter((entry) => !ids.has(entry.id))];
      });
      if (uploaded[0]) setSelected({...uploaded[0], usages: [], usageCount: 0});
      setMessage(uploaded.length > 1 ? `Uploaded ${uploaded.length} files.` : 'Uploaded.');
      setProgress(100);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 400);
    }
  }

  async function replaceFile(file) {
    if (!canWrite || !selected?.id || !file) return;
    setUploading(true);
    setError('');
    setMessage('');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('replaceId', selected.id);
      const res = await fetch('/api/admin/media', {method: 'POST', body});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Replace failed');
      setItems((current) =>
        current.map((entry) => (entry.id === data.item.id ? {...entry, ...data.item} : entry)),
      );
      setSelected((cur) => ({...cur, ...data.item}));
      setMessage('File replaced. Existing references keep working.');
    } catch (err) {
      setError(err.message || 'Replace failed');
    } finally {
      setUploading(false);
    }
  }

  async function saveMeta(event) {
    event?.preventDefault?.();
    if (!canWrite || !selected?.id) return;
    setSavingMeta(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/media', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          id: selected.id,
          altEn: selected.altEn || '',
          altAr: selected.altAr || '',
          titleEn: selected.titleEn || '',
          titleAr: selected.titleAr || '',
          captionEn: selected.captionEn || '',
          captionAr: selected.captionAr || '',
          folder: selected.folder || '',
          focalPoint: selected.focalPoint || '50% 50%',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setItems((current) =>
        current.map((entry) => (entry.id === data.item.id ? {...entry, ...data.item} : entry)),
      );
      setSelected((cur) => ({...cur, ...data.item}));
      setMessage('Metadata saved.');
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSavingMeta(false);
    }
  }

  async function onDelete(item, {force = false, skipConfirm = false} = {}) {
    if (!canWrite || !item?.id) return;
    if (!force && !skipConfirm) {
      setConfirmDelete({item, force: false});
      return;
    }
    setError('');
    setMessage('');
    setUsageConflict(null);
    try {
      const params = new URLSearchParams({id: item.id});
      if (force) params.set('force', '1');
      const res = await fetch(`/api/admin/media?${params.toString()}`, {method: 'DELETE'});
      const data = await res.json();
      if (res.status === 409 && data.code === 'MEDIA_IN_USE') {
        setUsageConflict({item, usages: data.usages || [], message: data.error});
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (selected?.id === item.id) setSelected(null);
      setMessage(force ? 'Deleted (forced).' : 'Deleted.');
    } catch (err) {
      setError(err.message || 'Delete failed');
    }
  }

  async function copyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('URL copied.');
    } catch {
      setError('Could not copy URL.');
    }
  }

  return (
    <div className="adm-media-page">
      {error ? <p className="adm-error">{adminText(error)}</p> : null}
      {message ? <p className="adm-success">{adminText(message)}</p> : null}

      {usageConflict ? (
        <div className="adm-card" style={{marginBottom: 16, borderColor: '#A02315'}}>
          <strong>{adminText(usageConflict.message)}</strong>
          <ul style={{margin: '10px 0', paddingLeft: 18}}>
            {usageConflict.usages.map((usage, index) => (
              <li key={`${usage.path}-${index}`} style={{fontSize: 13, marginBottom: 4}}>
                <strong>{adminText(usage.module)}</strong>
                {adminText(usage.label ? ` → ${usage.label}` : '')}
                {usage.href ? (
                  <>
                    {adminText(' ')}
                    <a href={usage.href}>{adminText("Open")}</a>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
          <p style={{fontSize: 13, color: 'var(--cms-muted)'}}>{adminText("Prefer Replace File to update the binary without breaking pages, or remove references first. Force delete only if you accept broken images.")}</p>
          <div className="adm-actions">
            <FormButton variant="ghost" onClick={() => setUsageConflict(null)}>
              {adminText('Cancel')}
            </FormButton>
            <FormButton
              variant="danger"
              onClick={() => onDelete(usageConflict.item, {force: true, skipConfirm: true})}
            >
              {adminText('Force delete')}
            </FormButton>
          </div>
        </div>
      ) : null}

      <div className="adm-card" style={{marginBottom: 16}}>
        <div className="adm-media-toolbar" style={{flexWrap: 'wrap', gap: 12, alignItems: 'end'}}>
          <div style={{flex: 1, minWidth: 180}}>
            <FormInput
              id="media-page-search"
              label="Search"
              type="search"
              value={query}
              placeholder="Search media…"
              onChange={(value) => setQuery(value)}
            />
          </div>
          <div style={{minWidth: 140}}>
            <FormSelect
              id="media-usage-filter"
              label="Usage"
              value={usageFilter}
              onChange={(value) => setUsageFilter(value)}
              options={[
                {value: '', label: 'All'},
                {value: 'used', label: 'Used'},
                {value: 'unused', label: 'Unused'},
              ]}
            />
          </div>
          <div style={{minWidth: 140}}>
            <FormSelect
              id="media-sort"
              label="Sort"
              value={sort}
              onChange={(value) => setSort(value)}
              options={[
                {value: 'newest', label: 'Newest'},
                {value: 'oldest', label: 'Oldest'},
                {value: 'name', label: 'Name'},
                {value: 'size', label: 'Size'},
              ]}
            />
          </div>
          <div className="adm-actions" style={{alignSelf: 'end', marginBottom: 4}}>
            <FormButton
              variant={view === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setView('grid')}
            >
              {adminText('Grid')}
            </FormButton>
            <FormButton
              variant={view === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setView('list')}
            >
              {adminText('List')}
            </FormButton>
          </div>
        </div>

        {canWrite ? (
          <div
            className={`adm-media-dropzone${dragOver ? ' is-dragover' : ''}`}
            style={{marginTop: 16}}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              uploadFiles(e.dataTransfer?.files);
            }}
          >
            <p>
              {adminText(
                uploading
                  ? `Uploading… ${progress}%`
                  : 'Drop multiple files here (JPEG, PNG, WebP, GIF, PDF · max 12 MB each).',
              )}
            </p>
            <FormButton
              variant="primary"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {adminText('Browse files')}
            </FormButton>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
              hidden
              onChange={(e) => {
                uploadFiles(e.target.files);
                e.target.value = '';
              }}
            />
            {uploading ? (
              <div className="adm-media-progress" aria-hidden>
                <span style={{width: `${progress}%`}} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="adm-media-layout">
        <div className="adm-card">
          <strong style={{display: 'block', marginBottom: 12, color: '#070463'}}>
            {adminText(filtered.length)}{adminText(" asset")}{adminText(filtered.length === 1 ? '' : 's')}
            {adminText(loading ? ' · loading…' : '')}
          </strong>

          {filtered.length === 0 ? (
            <EmptyState
              icon={Image}
              title={query ? 'No results' : 'No media yet'}
              description={
                query
                  ? 'Try a different search term.'
                  : 'Upload files to build the library, then pick them from any editor.'
              }
              actions={
                canWrite && !query ? (
                  <FormButton variant="primary" onClick={() => inputRef.current?.click()}>
                    {adminText('Upload media')}
                  </FormButton>
                ) : null
              }
            />
          ) : view === 'grid' ? (
            <div className="adm-media-grid">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`adm-media-tile${selected?.id === item.id ? ' is-selected' : ''}`}
                  onClick={() => setSelected(item)}
                >
                  <div className="adm-media-tile-preview">
                    {isImageItem(item) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={adminText(item.altEn || item.titleEn || '')}
                        style={{objectPosition: item.focalPoint || '50% 50%'}}
                      />
                    ) : (
                      <span className="adm-media-file-badge">{adminText("PDF")}</span>
                    )}
                  </div>
                  <span className="adm-media-tile-label">
                    {item.titleEn || item.filename || item.id}
                  </span>
                  {typeof item.usageCount === 'number' ? (
                    <span style={{fontSize: 11, color: 'var(--cms-muted)'}}>
                      {adminText(item.usageCount ? `Used · ${item.usageCount}` : 'Unused')}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : (
            <table className="adm-table">
              <thead>
                <tr>
                  <th>{adminText("Preview")}</th>
                  <th>{adminText("Title")}</th>
                  <th>{adminText("Type")}</th>
                  <th>{adminText("Size")}</th>
                  <th>{adminText("Usage")}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {isImageItem(item) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="adm-thumb" src={item.url} alt={adminText("")} />
                      ) : (
                        <span className="adm-media-file-badge">{adminText("PDF")}</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="adm-btn-ghost"
                        style={{padding: '4px 8px', minHeight: 0}}
                        onClick={() => setSelected(item)}
                      >
                        {item.titleEn || item.filename || item.id}
                      </button>
                    </td>
                    <td style={{color: '#5b6472', fontSize: 13}}>{adminText(item.mime || '—')}</td>
                    <td style={{color: '#5b6472', fontSize: 13}}>{adminText(formatBytes(item.size))}</td>
                    <td style={{color: '#5b6472', fontSize: 13}}>
                      {adminText(typeof item.usageCount === 'number' ? item.usageCount : '—')}
                    </td>
                    <td style={{textAlign: 'right'}}>
                      {canWrite ? (
                        <FormButton size="sm" variant="danger" onClick={() => onDelete(item)}>
                          {adminText('Delete')}
                        </FormButton>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <aside className={`adm-card adm-media-drawer${selected ? ' is-open' : ''}`}>
          {selected ? (
            <form onSubmit={saveMeta}>
              <div style={{display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 12, alignItems: 'center'}}>
                <h2 className="adm-section-title" style={{margin: 0}}>{adminText("Details")}</h2>
                <AdminCloseButton onClick={() => setSelected(null)} />
              </div>

              <div className="adm-media-drawer-preview">
                {isImageItem(selected) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.url}
                    alt={adminText(selected.altEn || '')}
                    style={{objectPosition: selected.focalPoint || '50% 50%'}}
                  />
                ) : (
                  <span className="adm-media-file-badge">{adminText("PDF")}</span>
                )}
              </div>

              <p style={{fontSize: 12, color: '#5b6472', wordBreak: 'break-all'}}>
                {selected.filename || selected.url}
              </p>
              <p style={{fontSize: 13, color: '#5b6472'}}>
                {adminText(selected.mime || '—')} · {adminText(formatBytes(selected.size))}
                {adminText(selected.uploadedBy ? ` · ${selected.uploadedBy}` : '')}
              </p>
              {selected.createdAt ? (
                <p style={{fontSize: 12, color: '#5b6472'}}>{adminText("Uploaded ")}{selected.createdAt ? formatAdminDateTime(selected.createdAt) : '—'}
                </p>
              ) : null}

              <FormInput
                id="media-title-en"
                label="Title (EN)"
                value={selected.titleEn || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, titleEn: value}))}
              />
              <FormInput
                id="media-title-ar"
                label="Title (AR)"
                dir="rtl"
                value={selected.titleAr || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, titleAr: value}))}
              />
              <FormInput
                id="media-alt-en"
                label="Alt text (EN)"
                value={selected.altEn || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, altEn: value}))}
              />
              <FormInput
                id="media-alt-ar"
                label="Alt text (AR)"
                dir="rtl"
                value={selected.altAr || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, altAr: value}))}
              />
              <FormTextarea
                id="media-caption-en"
                label="Caption (EN)"
                rows={2}
                value={selected.captionEn || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, captionEn: value}))}
              />
              <FormTextarea
                id="media-caption-ar"
                label="Caption (AR)"
                rows={2}
                dir="rtl"
                value={selected.captionAr || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, captionAr: value}))}
              />
              <FormInput
                id="media-folder"
                label="Folder"
                value={selected.folder || ''}
                disabled={!canWrite}
                onChange={(value) => setSelected((cur) => ({...cur, folder: value}))}
              />

              {isImageItem(selected) ? (
                <>
                  <FocalPointPicker
                    src={selected.url}
                    value={selected.focalPoint || '50% 50%'}
                    disabled={!canWrite}
                    onChange={(focalPoint) => setSelected((cur) => ({...cur, focalPoint}))}
                  />
                  {canWrite ? (
                    <div className="adm-actions" style={{marginTop: 4}}>
                      <FormButton variant="ghost" onClick={() => setCropOpen(true)}>
                        {adminText('Crop as new file')}
                      </FormButton>
                    </div>
                  ) : null}
                </>
              ) : null}

              <div style={{marginTop: 8}}>
                <strong style={{fontSize: 13}}>{adminText("Used in")}</strong>
                {Array.isArray(selected.usages) && selected.usages.length ? (
                  <ul style={{margin: '8px 0 0', paddingLeft: 18}}>
                    {selected.usages.map((usage, index) => (
                      <li key={`${usage.path}-${index}`} style={{fontSize: 12, marginBottom: 4}}>
                        {adminText(usage.module)}
                        {adminText(usage.label ? ` → ${usage.label}` : '')}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{margin: '6px 0 0', fontSize: 12, color: 'var(--cms-muted)'}}>{adminText("Not referenced in CMS content yet.")}</p>
                )}
              </div>

              {canWrite ? (
                <div className="adm-actions" style={{flexWrap: 'wrap'}}>
                  <FormButton type="submit" variant="primary" loading={savingMeta}>
                    {adminText('Save')}
                  </FormButton>
                  <FormButton
                    variant="ghost"
                    onClick={() => replaceRef.current?.click()}
                    disabled={uploading}
                  >
                    {adminText('Replace file')}
                  </FormButton>
                  <FormButton variant="ghost" onClick={() => copyUrl(selected.url)}>
                    {adminText('Copy URL')}
                  </FormButton>
                  <a className="fk-btn ghost" href={selected.url} download>
                    {adminText('Download')}
                  </a>
                  <FormButton variant="danger" onClick={() => onDelete(selected)}>
                    {adminText('Delete')}
                  </FormButton>
                  <input
                    ref={replaceRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) replaceFile(file);
                    }}
                  />
                </div>
              ) : null}
            </form>
          ) : (
            <EmptyState
              title="Select an asset"
              description="Edit metadata, focal point, and usage from the details panel."
            />
          )}
        </aside>
      </div>

      <ImageCropDialog
        open={cropOpen}
        src={selected?.url || ''}
        onClose={() => setCropOpen(false)}
        onCropped={async (url, item) => {
          setMessage('Cropped image saved to Media Library.');
          await load(query, usageFilter);
          if (item) setSelected(item);
          else if (url) {
            setSelected((cur) => (cur ? {...cur, url} : cur));
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        danger
        title="Delete media?"
        description={
          confirmDelete?.item
            ? `This will remove “${confirmDelete.item.titleEn || confirmDelete.item.filename || confirmDelete.item.id}” from the library.`
            : ''
        }
        confirmLabel="Delete"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          const target = confirmDelete?.item;
          setConfirmDelete(null);
          if (target) await onDelete(target, {skipConfirm: true});
        }}
      />
    </div>
  );
}
