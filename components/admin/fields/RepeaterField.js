'use client';

import {adminText} from '@/lib/admin/translate';
import MediaPicker from '@/components/admin/media/MediaPicker';

function blankRow(columns = []) {
  const row = {};
  for (const col of columns) {
    row[col.key] = col.type === 'checkbox' ? false : '';
  }
  return row;
}

export default function RepeaterField({
  label,
  value = [],
  onChange,
  disabled = false,
  columns = [],
  addLabel = 'Add row',
  hint,
}) {
  const rows = Array.isArray(value) ? value : [];

  function commit(next) {
    onChange?.(next);
  }

  function update(index, key, nextValue) {
    commit(rows.map((row, i) => (i === index ? {...row, [key]: nextValue} : row)));
  }

  function remove(index) {
    commit(rows.filter((_, i) => i !== index));
  }

  function move(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    const [row] = next.splice(index, 1);
    next.splice(target, 0, row);
    commit(next);
  }

  return (
    <div className="adm-field" style={{gridColumn: '1 / -1'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8}}>
        <strong>{adminText(label)}</strong>
        {disabled ? null : (
          <button type="button" className="adm-btn-ghost" onClick={() => commit([...rows, blankRow(columns)])}>
            {adminText(addLabel)}
          </button>
        )}
      </div>
      {hint ? <p className="adm-section-help" style={{marginTop: 0}}>{adminText(hint)}</p> : null}
      {rows.length === 0 ? (
        <p style={{margin: 0, color: 'var(--cms-muted)', fontSize: 13}}>
          {adminText('No rows yet. Leave empty to keep the current automatic content.')}
        </p>
      ) : null}
      <div style={{display: 'grid', gap: 12}}>
        {rows.map((row, index) => (
          <div key={`row-${index}`} className="adm-card" style={{padding: 12, display: 'grid', gap: 10}}>
            <div style={{display: 'flex', justifyContent: 'space-between', gap: 8}}>
              <strong style={{fontSize: 13}}>
                {adminText('Row')} {adminText(index + 1)}
              </strong>
              {disabled ? null : (
                <div style={{display: 'flex', gap: 6}}>
                  <button type="button" className="adm-btn-ghost" onClick={() => move(index, -1)}>
                    ↑
                  </button>
                  <button type="button" className="adm-btn-ghost" onClick={() => move(index, 1)}>
                    ↓
                  </button>
                  <button type="button" className="adm-btn-danger" onClick={() => remove(index)}>
                    {adminText('Remove')}
                  </button>
                </div>
              )}
            </div>
            <div className="adm-grid-2">
              {columns.map((col) => {
                if (col.type === 'image') {
                  return (
                    <div key={col.key} style={{gridColumn: '1 / -1'}}>
                      <MediaPicker
                        label={adminText(col.label)}
                        value={row[col.key] || ''}
                        canWrite={!disabled}
                        onChange={(url) => update(index, col.key, url || '')}
                      />
                    </div>
                  );
                }
                if (col.type === 'textarea') {
                  return (
                    <div key={col.key} className="adm-field" style={{gridColumn: '1 / -1'}}>
                      <label>{adminText(col.label)}</label>
                      <textarea
                        rows={col.rows || 3}
                        dir={col.dir}
                        value={row[col.key] || ''}
                        disabled={disabled}
                        onChange={(e) => update(index, col.key, e.target.value)}
                      />
                    </div>
                  );
                }
                return (
                  <div key={col.key} className="adm-field">
                    <label>{adminText(col.label)}</label>
                    <input
                      dir={col.dir}
                      value={row[col.key] || ''}
                      disabled={disabled}
                      onChange={(e) => update(index, col.key, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
