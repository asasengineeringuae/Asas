'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {adminText} from '@/lib/admin/translate';
import MediaPicker from '@/components/admin/media/MediaPicker';

const SITE_ORIGIN = 'https://www.asasengg.ae';

export function toPublicUrl(href) {
  const value = String(href || '').trim();
  if (!value) return '';
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (value.startsWith('/')) return `${SITE_ORIGIN}${value}`;
  return value;
}

function newLink(index) {
  return {
    id: `link-${Date.now()}`,
    titleEn: '',
    titleAr: '',
    href: SITE_ORIGIN + '/',
    thumb: '',
    hidden: false,
    order: (index + 1) * 10,
    clicks: 0,
  };
}

export default function LinkInBioEditor({initialValue, canWrite}) {
  const router = useRouter();
  const [doc, setDoc] = useState(() => {
    const next = initialValue || {links: []};
    return {
      ...next,
      links: (next.links || []).map((link) => ({...link, href: toPublicUrl(link.href)})),
    };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const links = Array.isArray(doc.links) ? doc.links : [];
  const publicPage = `${SITE_ORIGIN}/en/links`;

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

  async function copyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(adminText('Link copied.'));
    } catch {
      setError(adminText('Could not copy link.'));
    }
  }

  async function onSave(event) {
    event.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        ...doc,
        links: links.map((link) => ({...link, href: toPublicUrl(link.href)})),
      };
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({resource: 'link-in-bio', document: payload}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      const saved = data.document || payload;
      setDoc({
        ...saved,
        links: (saved.links || []).map((link) => ({...link, href: toPublicUrl(link.href)})),
      });
      setMessage(adminText('Link page saved.'));
      router.refresh();
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="adm-stack" onSubmit={onSave}>
      {error ? <p className="adm-error">{adminText(error)}</p> : null}
      {message ? <p className="adm-success">{adminText(message)}</p> : null}

      <section className="adm-card">
        <h2 className="adm-section-title" style={{marginTop: 0}}>
          {adminText('Public page')}
        </h2>
        <p className="adm-section-help">
          {adminText('This is the live Linktree-style page. Share the full URL below.')}
        </p>
        <div className="adm-field">
          <label>{adminText('Live URL')}</label>
          <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
            <input value={publicPage} readOnly />
            <button type="button" className="adm-btn-ghost" onClick={() => copyUrl(publicPage)}>
              {adminText('Copy')}
            </button>
            <a className="adm-btn-ghost" href={publicPage} target="_blank" rel="noreferrer">
              {adminText('Open')}
            </a>
          </div>
        </div>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title" style={{marginTop: 0}}>
          {adminText('Profile')}
        </h2>
        <p className="adm-section-help">
          {adminText('Name, bio and photo shown at the top of the public links page.')}
        </p>
        <div className="adm-grid-2">
          <div className="adm-field">
            <label>{adminText('Handle')}</label>
            <input
              value={doc.handle || ''}
              disabled={!canWrite}
              onChange={(e) => patch({handle: e.target.value})}
              placeholder="asas_engineering"
            />
          </div>
          <div className="adm-field">
            <label>{adminText('Background colour')}</label>
            <input
              value={doc.background || '#e8e8e8'}
              disabled={!canWrite}
              onChange={(e) => patch({background: e.target.value})}
            />
          </div>
          <div className="adm-field">
            <label>{adminText('Title (English)')}</label>
            <input
              value={doc.titleEn || ''}
              disabled={!canWrite}
              onChange={(e) => patch({titleEn: e.target.value})}
            />
          </div>
          <div className="adm-field">
            <label>{adminText('Title (Arabic)')}</label>
            <input
              dir="rtl"
              value={doc.titleAr || ''}
              disabled={!canWrite}
              onChange={(e) => patch({titleAr: e.target.value})}
            />
          </div>
        </div>
        <div className="adm-field">
          <label>{adminText('Bio (English)')}</label>
          <textarea
            rows={2}
            value={doc.bioEn || ''}
            disabled={!canWrite}
            onChange={(e) => patch({bioEn: e.target.value})}
          />
        </div>
        <div className="adm-field">
          <label>{adminText('Bio (Arabic)')}</label>
          <textarea
            dir="rtl"
            rows={2}
            value={doc.bioAr || ''}
            disabled={!canWrite}
            onChange={(e) => patch({bioAr: e.target.value})}
          />
        </div>
        <MediaPicker
          label={adminText('Avatar')}
          value={doc.avatar || ''}
          onChange={(avatar) => patch({avatar})}
          canWrite={canWrite}
          enableFocal={false}
        />
        <label className="adm-switch" style={{marginTop: 8}}>
          <input
            type="checkbox"
            checked={doc.published !== false}
            disabled={!canWrite}
            onChange={(e) => patch({published: e.target.checked})}
          />
          <span className="adm-switch-track" aria-hidden />
          <span>{adminText(doc.published === false ? 'Unpublished' : 'Published')}</span>
        </label>
      </section>

      <section className="adm-card">
        <h2 className="adm-section-title" style={{marginTop: 0}}>
          {adminText('Links')}
        </h2>
        <p className="adm-section-help">
          {adminText('Use a full URL, for example https://www.asasengg.ae/downloads/asas-company-profile.pdf')}
        </p>

        <div className="adm-link-list">
          {links.map((link, index) => {
            const href = toPublicUrl(link.href);
            return (
              <div key={link.id || index} className="adm-link-row" style={{alignItems: 'flex-start'}}>
                <div className="adm-link-order">
                  <button
                    type="button"
                    className="adm-btn-ghost"
                    disabled={!canWrite}
                    onClick={() => moveLink(index, -1)}
                    aria-label={adminText('Move up')}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="adm-btn-ghost"
                    disabled={!canWrite}
                    onClick={() => moveLink(index, 1)}
                    aria-label={adminText('Move down')}
                  >
                    ↓
                  </button>
                </div>
                <div className="adm-grid-2" style={{flex: 1}}>
                  <div className="adm-field" style={{marginBottom: 0}}>
                    <label>{adminText('Title (English)')}</label>
                    <input
                      value={link.titleEn || ''}
                      disabled={!canWrite}
                      onChange={(e) => patchLink(index, {titleEn: e.target.value})}
                    />
                  </div>
                  <div className="adm-field" style={{marginBottom: 0}}>
                    <label>{adminText('Title (Arabic)')}</label>
                    <input
                      dir="rtl"
                      value={link.titleAr || ''}
                      disabled={!canWrite}
                      onChange={(e) => patchLink(index, {titleAr: e.target.value})}
                    />
                  </div>
                  <div className="adm-field" style={{marginBottom: 0, gridColumn: '1 / -1'}}>
                    <label>{adminText('Full URL')}</label>
                    <div style={{display: 'flex', gap: 8}}>
                      <input
                        value={href}
                        disabled={!canWrite}
                        placeholder="https://www.asasengg.ae/…"
                        onChange={(e) => patchLink(index, {href: e.target.value})}
                      />
                      <button
                        type="button"
                        className="adm-btn-ghost"
                        disabled={!href}
                        onClick={() => copyUrl(href)}
                      >
                        {adminText('Copy')}
                      </button>
                    </div>
                    <small>{href || adminText('Paste the complete https:// link')}</small>
                  </div>
                  <div style={{gridColumn: '1 / -1'}}>
                    <MediaPicker
                      label={adminText('Thumbnail (optional)')}
                      value={link.thumb || ''}
                      onChange={(thumb) => patchLink(index, {thumb})}
                      canWrite={canWrite}
                      enableFocal={false}
                      enableCrop={false}
                    />
                  </div>
                  <div className="adm-field" style={{marginBottom: 0, display: 'flex', alignItems: 'end', gap: 16}}>
                    <label className="adm-switch">
                      <input
                        type="checkbox"
                        checked={!link.hidden}
                        disabled={!canWrite}
                        onChange={(e) => patchLink(index, {hidden: !e.target.checked})}
                      />
                      <span className="adm-switch-track" aria-hidden />
                      <span>{adminText(link.hidden ? 'Hidden' : 'Visible')}</span>
                    </label>
                    <span className="adm-section-help" style={{margin: 0}}>
                      {adminText('Clicks')}: {Number(link.clicks) || 0}
                    </span>
                  </div>
                </div>
                {canWrite ? (
                  <button type="button" className="adm-btn-danger" onClick={() => patch({links: links.filter((_, i) => i !== index)})}>
                    {adminText('Remove')}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        {canWrite ? (
          <button
            type="button"
            className="adm-btn-ghost"
            style={{marginTop: 12}}
            onClick={() => patch({links: [...links, newLink(links.length)]})}
          >
            {adminText('Add link')}
          </button>
        ) : null}
      </section>

      {canWrite ? (
        <div>
          <button type="submit" className="adm-btn" disabled={saving}>
            {adminText(saving ? 'Saving…' : 'Save link page')}
          </button>
        </div>
      ) : (
        <p className="adm-section-help">{adminText('Read-only for your role.')}</p>
      )}
    </form>
  );
}
