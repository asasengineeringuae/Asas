'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {adminText} from '@/lib/admin/translate';
import MediaPicker from '@/components/admin/media/MediaPicker';

function newLink(index) {
  return {
    id: `link-${Date.now()}`,
    titleEn: '',
    titleAr: '',
    href: '',
    thumb: '',
    hidden: false,
    order: (index + 1) * 10,
    clicks: 0,
  };
}

export default function LinkInBioEditor({initialValue, canWrite}) {
  const router = useRouter();
  const [doc, setDoc] = useState(initialValue || {links: []});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const links = Array.isArray(doc.links) ? doc.links : [];

  function patch(partial) {
    setDoc((current) => ({...current, ...partial}));
  }

  function patchLink(index, partial) {
    setDoc((current) => {
      const next = [...(current.links || [])];
      next[index] = {...next[index], ...partial};
      return {...current, links: next};
    });
  }

  function moveLink(index, dir) {
    setDoc((current) => {
      const next = [...(current.links || [])];
      const target = index + dir;
      if (target < 0 || target >= next.length) return current;
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return {
        ...current,
        links: next.map((link, i) => ({...link, order: (i + 1) * 10})),
      };
    });
  }

  async function onSave(event) {
    event.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({resource: 'link-in-bio', document: doc}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setDoc(data.document);
      setMessage(adminText('Saved.'));
      router.refresh();
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSave} className="admin-stack">
      {error ? <p className="admin-error">{error}</p> : null}
      {message ? <p className="admin-ok">{message}</p> : null}

      <section className="admin-card">
        <h2>{adminText('Profile')}</h2>
        <label>
          {adminText('Handle')}
          <input
            value={doc.handle || ''}
            onChange={(e) => patch({handle: e.target.value})}
            disabled={!canWrite}
          />
        </label>
        <label>
          {adminText('Title (EN)')}
          <input
            value={doc.titleEn || ''}
            onChange={(e) => patch({titleEn: e.target.value})}
            disabled={!canWrite}
          />
        </label>
        <label>
          {adminText('Title (AR)')}
          <input
            dir="rtl"
            value={doc.titleAr || ''}
            onChange={(e) => patch({titleAr: e.target.value})}
            disabled={!canWrite}
          />
        </label>
        <label>
          {adminText('Bio (EN)')}
          <textarea
            rows={2}
            value={doc.bioEn || ''}
            onChange={(e) => patch({bioEn: e.target.value})}
            disabled={!canWrite}
          />
        </label>
        <label>
          {adminText('Bio (AR)')}
          <textarea
            dir="rtl"
            rows={2}
            value={doc.bioAr || ''}
            onChange={(e) => patch({bioAr: e.target.value})}
            disabled={!canWrite}
          />
        </label>
        <MediaPicker
          label={adminText('Avatar')}
          value={doc.avatar || ''}
          onChange={(avatar) => patch({avatar})}
          canWrite={canWrite}
          enableFocal={false}
        />
        <label>
          {adminText('Background colour')}
          <input
            value={doc.background || '#e8e8e8'}
            onChange={(e) => patch({background: e.target.value})}
            disabled={!canWrite}
          />
        </label>
        <label className="admin-check">
          <input
            type="checkbox"
            checked={doc.published !== false}
            onChange={(e) => patch({published: e.target.checked})}
            disabled={!canWrite}
          />
          {adminText('Published')}
        </label>
      </section>

      <section className="admin-card">
        <div className="admin-row-head">
          <h2>{adminText('Links')}</h2>
          {canWrite ? (
            <button
              type="button"
              className="admin-btn"
              onClick={() => patch({links: [...links, newLink(links.length)]})}
            >
              {adminText('Add link')}
            </button>
          ) : null}
        </div>
        {links.map((link, index) => (
          <article key={link.id || index} className="admin-link-row">
            <label>
              {adminText('Title (EN)')}
              <input
                value={link.titleEn || ''}
                onChange={(e) => patchLink(index, {titleEn: e.target.value})}
                disabled={!canWrite}
              />
            </label>
            <label>
              {adminText('Title (AR)')}
              <input
                dir="rtl"
                value={link.titleAr || ''}
                onChange={(e) => patchLink(index, {titleAr: e.target.value})}
                disabled={!canWrite}
              />
            </label>
            <label>
              {adminText('URL')}
              <input
                value={link.href || ''}
                onChange={(e) => patchLink(index, {href: e.target.value})}
                disabled={!canWrite}
                placeholder="https://… or mailto:… or tel:…"
              />
            </label>
            <MediaPicker
              label={adminText('Thumbnail (optional)')}
              value={link.thumb || ''}
              onChange={(thumb) => patchLink(index, {thumb})}
              canWrite={canWrite}
              enableFocal={false}
            />
            <div className="admin-row-actions">
              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={Boolean(link.hidden)}
                  onChange={(e) => patchLink(index, {hidden: e.target.checked})}
                  disabled={!canWrite}
                />
                {adminText('Hidden')}
              </label>
              <span>
                {adminText('Clicks')}: {Number(link.clicks) || 0}
              </span>
              {canWrite ? (
                <>
                  <button type="button" onClick={() => moveLink(index, -1)}>
                    ↑
                  </button>
                  <button type="button" onClick={() => moveLink(index, 1)}>
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => patch({links: links.filter((_, i) => i !== index)})}
                  >
                    {adminText('Remove')}
                  </button>
                </>
              ) : null}
            </div>
          </article>
        ))}
      </section>

      {canWrite ? (
        <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
          {saving ? adminText('Saving…') : adminText('Save link page')}
        </button>
      ) : null}
    </form>
  );
}
