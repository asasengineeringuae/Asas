'use client';

import {adminText} from '@/lib/admin/translate';
import {useState} from 'react';

function normalizeList(value) {
  return Array.isArray(value) ? value.map((item) => String(item || '').trim()).filter(Boolean) : [];
}

export default function TagListField({
  label,
  value = [],
  onChange,
  disabled = false,
  dir,
  hint,
  pasteHint,
  presets = [],
  pairValue,
  onCopyFromPair,
  copyLabel = 'Copy EN order to AR',
}) {
  const items = normalizeList(value);
  const [draft, setDraft] = useState('');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');

  function commit(next) {
    onChange?.(normalizeList(next));
  }

  function addItem(raw) {
    const text = String(raw || '').trim();
    if (!text || disabled) return;
    commit([...items, text]);
    setDraft('');
  }

  function removeAt(index) {
    commit(items.filter((_, i) => i !== index));
  }

  function move(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    commit(next);
  }

  function applyPaste() {
    const lines = String(pasteText || '')
      .split(/\n+/)
      .map((line) => line.replace(/^[-*•\d.\s]+/, '').trim())
      .filter(Boolean);
    if (!lines.length) return;
    commit([...items, ...lines]);
    setPasteText('');
    setPasteOpen(false);
  }

  function handleCopyPair() {
    const pair = normalizeList(pairValue);
    if (!pair.length) return;
    const sameLength = pair.length === items.length || items.length === 0;
    if (!sameLength) {
      const ok = window.confirm(
        adminText(
          `EN has ${pair.length} items and AR has ${items.length}. Copy EN order/labels into this list anyway?`,
        ),
      );
      if (!ok) return;
    }
    onCopyFromPair?.(pair);
  }

  return (
    <div className="adm-field" style={{gridColumn: '1 / -1'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center'}}>
        <label style={{margin: 0}}>{adminText(label)}</label>
        <div style={{display: 'flex', gap: 6, flexWrap: 'wrap'}}>
          {typeof onCopyFromPair === 'function' ? (
            <button type="button" className="adm-btn-ghost" disabled={disabled} onClick={handleCopyPair}>
              {adminText(copyLabel)}
            </button>
          ) : null}
          <button
            type="button"
            className="adm-btn-ghost"
            disabled={disabled}
            onClick={() => setPasteOpen((open) => !open)}
          >
            {adminText(pasteOpen ? 'Hide paste' : 'Paste lines')}
          </button>
        </div>
      </div>
      {hint ? <p className="adm-section-help" style={{marginTop: 4}}>{adminText(hint)}</p> : null}

      {presets.length ? (
        <div style={{display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8}}>
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="adm-btn-ghost"
              disabled={disabled}
              onClick={() => {
                if (items.length) {
                  const ok = window.confirm(adminText(`Replace current list with “${preset.label}”?`));
                  if (!ok) return;
                }
                commit(preset.items || []);
              }}
            >
              {adminText(preset.label)}
            </button>
          ))}
        </div>
      ) : null}

      <div style={{display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10}}>
        {items.map((item, index) => (
          <div
            key={`${item}-${index}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 8px',
              borderRadius: 999,
              border: '1px solid var(--cms-border, #d7dde8)',
              background: 'var(--cms-soft, #f5f7fb)',
              maxWidth: '100%',
            }}
          >
            <span dir={dir} style={{fontSize: 12, fontWeight: 600}}>
              {item}
            </span>
            {disabled ? null : (
              <>
                <button type="button" className="adm-btn-ghost" onClick={() => move(index, -1)} aria-label="Move up">
                  ↑
                </button>
                <button type="button" className="adm-btn-ghost" onClick={() => move(index, 1)} aria-label="Move down">
                  ↓
                </button>
                <button type="button" className="adm-btn-danger" onClick={() => removeAt(index)}>
                  {adminText('Remove')}
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {disabled ? null : (
        <div style={{display: 'flex', gap: 8, marginTop: 10}}>
          <input
            value={draft}
            dir={dir}
            placeholder={adminText('Add item…')}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addItem(draft);
              }
            }}
            style={{flex: 1}}
          />
          <button type="button" className="adm-btn-ghost" onClick={() => addItem(draft)}>
            {adminText('Add')}
          </button>
        </div>
      )}

      {pasteOpen ? (
        <div style={{marginTop: 10}}>
          <textarea
            rows={5}
            dir={dir}
            value={pasteText}
            disabled={disabled}
            placeholder={adminText(pasteHint || 'One item per line')}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <button type="button" className="adm-btn-ghost" style={{marginTop: 8}} disabled={disabled} onClick={applyPaste}>
            {adminText('Add pasted lines')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
