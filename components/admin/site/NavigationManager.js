'use client';

import {useMemo, useRef, useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {
  ChevronDown,
  FileText,
  GripVertical,
  Info,
  Plus,
  Rocket,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {adminText} from '@/lib/admin/translate';

const PATH_OPTIONS = [
  {value: '', label: 'Homepage'},
  {value: 'about', label: 'About'},
  {value: 'services', label: 'Services'},
  {value: 'projects', label: 'Projects'},
  {value: 'portfolio', label: 'Portfolio'},
  {value: 'sectors', label: 'Sectors'},
  {value: 'contact', label: 'Contact'},
  {value: 'company-profile', label: 'Company Profile'},
  {value: 'team', label: 'Team'},
  {value: 'gallery', label: 'Gallery'},
  {value: 'videos', label: 'Videos'},
];

function emptyItem() {
  return {
    id: `nav-${Date.now().toString(36)}`,
    label: 'New item',
    labelAr: 'عنصر جديد',
    path: '',
    hidden: false,
    order: 0,
    children: [],
  };
}

function pathHref(path) {
  return path ? `/${path}` : '/';
}

export default function NavigationManager({initialValue, canWrite = false}) {
  const router = useRouter();
  const [baseline, setBaseline] = useState(() => JSON.stringify(initialValue || {items: []}));
  const [doc, setDoc] = useState(initialValue || {items: []});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [previewMode, setPreviewMode] = useState('desktop');
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const dragFrom = useRef(null);

  const items = useMemo(
    () => [...(doc.items || [])].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)),
    [doc.items],
  );
  const visibleItems = items.filter((item) => item.hidden !== true);
  const dirty = JSON.stringify(doc) !== baseline;

  function setItems(next) {
    setDoc((current) => ({
      ...current,
      items: next.map((item, index) => ({...item, order: (index + 1) * 10})),
    }));
    setMessage('');
    setError('');
  }

  function updateItem(index, patch) {
    const copy = [...items];
    copy[index] = {...copy[index], ...patch};
    setItems(copy);
  }

  function addItem() {
    if (!canWrite) return;
    setItems([...items, emptyItem()]);
  }

  function removeItem(index) {
    if (!canWrite) return;
    setItems(items.filter((_, i) => i !== index));
  }

  function moveItem(from, to) {
    if (!canWrite || from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
      return;
    }
    const copy = [...items];
    const [row] = copy.splice(from, 1);
    copy.splice(to, 0, row);
    setItems(copy);
  }

  function onDragStart(index, event) {
    if (!canWrite) return;
    dragFrom.current = index;
    setDragIndex(index);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(index));
  }

  function onDragOver(index, event) {
    if (!canWrite || dragFrom.current == null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (overIndex !== index) setOverIndex(index);
  }

  function onDrop(index, event) {
    event.preventDefault();
    const from = dragFrom.current ?? Number(event.dataTransfer.getData('text/plain'));
    moveItem(from, index);
    dragFrom.current = null;
    setDragIndex(null);
    setOverIndex(null);
  }

  function onDragEnd() {
    dragFrom.current = null;
    setDragIndex(null);
    setOverIndex(null);
  }

  function onDiscard() {
    if (!dirty) return;
    try {
      setDoc(JSON.parse(baseline));
      setMessage(adminText('Discarded'));
      setError('');
    } catch {
      setDoc(initialValue || {items: []});
    }
  }

  async function onPublish() {
    if (!canWrite || !dirty) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({resource: 'navigation', document: doc}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      const next = data.document || doc;
      setDoc(next);
      setBaseline(JSON.stringify(next));
      setMessage(adminText('Menu published'));
      router.refresh();
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="nv-studio">
      <div className="nv-head">
        <div>
          <h1>{adminText('Navigation')}</h1>
          <p>
            {adminText(
              'Build the website menu in English and Arabic. Drag rows to reorder — changes show in the preview.',
            )}
          </p>
        </div>
        <div className="nv-head-actions">
          {dirty ? <span className="nv-pill amber">{adminText('Draft')}</span> : null}
          {!dirty && message ? <span className="nv-pill green">{adminText('Published')}</span> : null}
          <button type="button" className="nv-btn" disabled={!canWrite || !dirty || saving} onClick={onDiscard}>
            <RotateCcw size={16} />
            {adminText('Revert')}
          </button>
          <button
            type="button"
            className="nv-btn primary"
            disabled={!canWrite || !dirty || saving}
            onClick={onPublish}
          >
            <Rocket size={16} />
            {adminText(saving ? 'Publishing…' : 'Publish menu')}
          </button>
        </div>
      </div>

      {error ? <p className="nv-msg is-error">{adminText(error)}</p> : null}
      {message && !error ? <p className="nv-msg is-ok">{adminText(message)}</p> : null}

      <div className="nv-grid">
        <div className="nv-card">
          <div className="nv-card-h">
            <h3>{adminText('Main menu')}</h3>
            <span className="nv-pill navy sm">
              {adminText(items.length)} {adminText('items')} · {adminText(visibleItems.length)}{' '}
              {adminText('visible')}
            </span>
            <div className="nv-seg" aria-label={adminText('Menu surface')}>
              <button type="button" className="is-on">
                {adminText('Main menu')}
              </button>
              <Link href="/admin/footer">{adminText('Footer menu')}</Link>
              <button type="button" onClick={() => setPreviewMode('mobile')}>
                {adminText('Mobile')}
              </button>
            </div>
          </div>

          <div className="nv-cols" aria-hidden>
            <span />
            <span />
            <span>{adminText('Label · EN')}</span>
            <span>{adminText('Label · AR')}</span>
            <span>{adminText('Links to')}</span>
            <span>{adminText('Visible')}</span>
            <span />
            <span />
          </div>

          {items.map((item, index) => {
            const childCount = Array.isArray(item.children) ? item.children.length : 0;
            const pathValue = item.path || '';
            const pathOptions = PATH_OPTIONS.some((opt) => opt.value === pathValue)
              ? PATH_OPTIONS
              : [...PATH_OPTIONS, {value: pathValue, label: pathValue || 'Custom'}];
            return (
              <div
                key={item.id || index}
                className={`nv-row${item.hidden ? ' is-off' : ''}${
                  dragIndex === index ? ' is-drag' : ''
                }${overIndex === index ? ' is-over' : ''}`}
                onDragOver={(e) => onDragOver(index, e)}
                onDrop={(e) => onDrop(index, e)}
              >
                <button
                  type="button"
                  className="nv-grip"
                  aria-label={adminText('Drag to reorder')}
                  disabled={!canWrite}
                  draggable={canWrite}
                  onDragStart={(e) => onDragStart(index, e)}
                  onDragEnd={onDragEnd}
                >
                  <GripVertical size={19} />
                </button>
                <span className="nv-idx">{index + 1}</span>
                <input
                  className="nv-field"
                  value={item.label || ''}
                  disabled={!canWrite}
                  onChange={(e) => updateItem(index, {label: e.target.value})}
                />
                <input
                  className="nv-field"
                  dir="rtl"
                  value={item.labelAr || ''}
                  disabled={!canWrite}
                  onChange={(e) => updateItem(index, {labelAr: e.target.value})}
                />
                <label className="nv-path">
                  <FileText size={15} />
                  <select
                    value={pathValue}
                    disabled={!canWrite}
                    onChange={(e) => updateItem(index, {path: e.target.value})}
                  >
                    {pathOptions.map((opt) => (
                      <option key={opt.value || 'home'} value={opt.value}>
                        {adminText(opt.label)}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="nv-vis">
                  <button
                    type="button"
                    className={`nv-tgl${!item.hidden ? ' is-on' : ''}`}
                    disabled={!canWrite}
                    aria-pressed={!item.hidden}
                    aria-label={adminText(item.hidden ? 'Hidden' : 'Visible')}
                    onClick={() => updateItem(index, {hidden: !item.hidden})}
                  >
                    <i />
                  </button>
                </div>
                <div className="nv-kids">
                  {childCount ? (
                    <span className="nv-pill navy sm">
                      {adminText(childCount)} {adminText('sub')}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="nv-ibtn"
                  disabled={!canWrite || item.home}
                  title={adminText('Remove')}
                  aria-label={adminText('Remove')}
                  onClick={() => removeItem(index)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}

          {canWrite ? (
            <button type="button" className="nv-add" onClick={addItem}>
              <Plus size={16} />
              {adminText('Add menu item')}
            </button>
          ) : null}

          <p className="nv-tips-note">
            {adminText(
              'Submenu children (e.g. About) are kept when you publish. Edit child links in content for now — visibility and order here control the header.',
            )}
          </p>
        </div>

        <div className="nv-card">
          <div className="nv-card-h">
            <h3>{adminText('Header preview')}</h3>
            <span className={`nv-pill ${dirty ? 'amber' : 'green'} sm`}>
              {adminText(dirty ? 'Unsaved' : 'Synced')}
            </span>
            <div className="nv-seg">
              <button
                type="button"
                className={previewMode === 'desktop' ? 'is-on' : ''}
                onClick={() => setPreviewMode('desktop')}
              >
                {adminText('Desktop')}
              </button>
              <button
                type="button"
                className={previewMode === 'mobile' ? 'is-on' : ''}
                onClick={() => setPreviewMode('mobile')}
              >
                {adminText('Mobile')}
              </button>
            </div>
          </div>

          <div className="nv-preview">
            {previewMode === 'desktop' ? (
              <>
                <p className="nv-preview-label">{adminText('English · LTR')}</p>
                <div className="nv-browser">
                  <div className="nv-browser-chrome">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="nv-hbar-wrap">
                    <div className="nv-hbar">
                      <b>ASAS</b>
                      {visibleItems.slice(0, 7).map((item, i) => (
                        <span key={item.id || i} className={i === 0 ? 'is-active' : ''}>
                          {item.label || pathHref(item.path)}
                        </span>
                      ))}
                      <span className="lg">EN</span>
                      <em>{adminText('Contact')}</em>
                    </div>
                  </div>
                </div>

                <p className="nv-preview-label">{adminText('العربية · RTL')}</p>
                <div className="nv-browser" dir="rtl">
                  <div className="nv-browser-chrome">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="nv-hbar-wrap">
                    <div className="nv-hbar" dir="rtl">
                      <b>أساس</b>
                      {visibleItems.slice(0, 7).map((item, i) => (
                        <span key={item.id || i} className={i === 0 ? 'is-active' : ''}>
                          {item.labelAr || item.label || pathHref(item.path)}
                        </span>
                      ))}
                      <span className="lg">ع</span>
                      <em>{adminText('تواصل')}</em>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="nv-phones">
                <div className="nv-phone">
                  <div className="nv-phone-h">
                    ASAS
                    <span>
                      <ChevronDown size={14} />
                    </span>
                  </div>
                  {visibleItems.map((item, i) => (
                    <div key={item.id || i} className={`nv-mi${i === 0 ? ' is-active' : ''}`}>
                      {item.label || pathHref(item.path)}
                      {item.children?.length ? (
                        <ChevronDown size={12} className="chev" />
                      ) : null}
                    </div>
                  ))}
                  <div className="nv-m-cta">{adminText('Contact')}</div>
                </div>
                <div className="nv-tips">
                  <div className="nv-tp">
                    <Info size={16} />
                    <div>
                      <b>{adminText('Hidden items')}</b>
                      {adminText('Rows toggled off stay in the CMS but do not appear in the header.')}
                    </div>
                  </div>
                  <div className="nv-tp">
                    <Info size={16} />
                    <div>
                      <b>{adminText('RTL labels')}</b>
                      {adminText('Arabic labels drive the RTL preview and the /ar header.')}
                    </div>
                  </div>
                  <div className="nv-tp">
                    <Info size={16} />
                    <div>
                      <b>{adminText('Submenus')}</b>
                      {adminText(
                        'Items with children keep their submenu structure when you publish.',
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
