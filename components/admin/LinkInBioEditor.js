'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {adminText} from '@/lib/admin/translate';
import MediaPicker from '@/components/admin/media/MediaPicker';
import {FormButton} from '@/components/admin/ui/form/FormControls';
import {useToast} from '@/components/admin/ui/ToastProvider';

const SITE_ORIGIN = 'https://www.asasengg.ae';

export function toPublicUrl(href) {
  const value = String(href || '').trim();
  if (!value) return '';
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (value.startsWith('/')) return `${SITE_ORIGIN}${value}`;
  return value;
}

function toColorInputValue(value) {
  const raw = String(value || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const [, a, b, c] = raw;
    return `#${a}${a}${b}${b}${c}${c}`.toLowerCase();
  }
  return '#e8e8e8';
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
  const {toast} = useToast();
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
      toast({title: 'Link page saved', variant: 'success'});
      router.refresh();
    } catch (err) {
      setError(err.message || 'Save failed');
      toast({title: 'Save failed', description: err.message, variant: 'error'});
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="adm-stack links-editor" onSubmit={onSave}>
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
          <div className="links-editor-url">
            <input value={publicPage} readOnly />
            <FormButton type="button" variant="ghost" onClick={() => copyUrl(publicPage)}>
              {adminText('Copy')}
            </FormButton>
            <a className="fk-btn ghost" href={publicPage} target="_blank" rel="noreferrer">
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
            <div className="links-editor-color">
              <input
                type="color"
                className="links-editor-color-swatch"
                value={toColorInputValue(doc.background)}
                disabled={!canWrite}
                aria-label={adminText('Pick background colour')}
                onChange={(e) => patch({background: e.target.value})}
              />
              <input
                className="links-editor-color-hex"
                value={doc.background || '#e8e8e8'}
                disabled={!canWrite}
                placeholder="#e8e8e8"
                spellCheck={false}
                onChange={(e) => patch({background: e.target.value})}
              />
            </div>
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
        <label className="links-editor-active links-editor-profile-status">
          <input
            type="checkbox"
            checked={doc.published !== false}
            disabled={!canWrite}
            onChange={(e) => patch({published: e.target.checked})}
          />
          <span>{adminText(doc.published === false ? 'Inactive' : 'Active')}</span>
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
            const active = !link.hidden;
            return (
              <article key={link.id || index} className="links-editor-card">
                <header className="links-editor-toolbar">
                  <label className="links-editor-active">
                    <input
                      type="checkbox"
                      checked={active}
                      disabled={!canWrite}
                      onChange={(e) => patchLink(index, {hidden: !e.target.checked})}
                    />
                    <span>{adminText(active ? 'Active' : 'Inactive')}</span>
                  </label>
                  <span className="links-editor-clicks">
                    {adminText('Clicks')}: {Number(link.clicks) || 0}
                  </span>
                  <div className="links-editor-toolbar-actions">
                    <div className="links-editor-move">
                      <button
                        type="button"
                        className="adm-btn-ghost"
                        disabled={!canWrite}
                        onClick={() => moveLink(index, -1)}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="adm-btn-ghost"
                        disabled={!canWrite}
                        onClick={() => moveLink(index, 1)}
                      >
                        ↓
                      </button>
                    </div>
                    {canWrite ? (
                      <button
                        type="button"
                        className="adm-btn-danger"
                        onClick={() => patch({links: links.filter((_, i) => i !== index)})}
                      >
                        {adminText('Remove')}
                      </button>
                    ) : null}
                  </div>
                </header>

                <div className="adm-grid-2">
                  <div className="adm-field">
                    <label>{adminText('Title (English)')}</label>
                    <input
                      value={link.titleEn || ''}
                      disabled={!canWrite}
                      onChange={(e) => patchLink(index, {titleEn: e.target.value})}
                    />
                  </div>
                  <div className="adm-field">
                    <label>{adminText('Title (Arabic)')}</label>
                    <input
                      dir="rtl"
                      value={link.titleAr || ''}
                      disabled={!canWrite}
                      onChange={(e) => patchLink(index, {titleAr: e.target.value})}
                    />
                  </div>
                </div>

                <div className="adm-field">
                  <label>{adminText('Full URL')}</label>
                  <div className="links-editor-url">
                    <input
                      value={href}
                      disabled={!canWrite}
                      placeholder="https://www.asasengg.ae/downloads/asas-company-profile.pdf"
                      onChange={(e) => patchLink(index, {href: e.target.value})}
                    />
                    <FormButton
                      type="button"
                      variant="ghost"
                      disabled={!href}
                      onClick={() => copyUrl(href)}
                    >
                      {adminText('Copy')}
                    </FormButton>
                  </div>
                </div>

                <MediaPicker
                  label={adminText('Thumbnail (optional)')}
                  value={link.thumb || ''}
                  onChange={(thumb) => patchLink(index, {thumb})}
                  canWrite={canWrite}
                  enableFocal={false}
                  enableCrop={false}
                />
              </article>
            );
          })}
        </div>

        {canWrite ? (
          <FormButton
            type="button"
            variant="ghost"
            className="links-editor-add"
            onClick={() => patch({links: [...links, newLink(links.length)]})}
          >
            {adminText('Add link')}
          </FormButton>
        ) : null}
      </section>

      {canWrite ? (
        <div className="links-editor-foot">
          <FormButton type="submit" variant="primary" loading={saving}>
            {adminText('Save link page')}
          </FormButton>
        </div>
      ) : (
        <p className="adm-section-help">{adminText('Read-only for your role.')}</p>
      )}
    </form>
  );
}
