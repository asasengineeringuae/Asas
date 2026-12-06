'use client';

import {adminText} from '@/lib/admin/translate';
import {useEffect, useState} from 'react';
import AdminPortal from '@/components/admin/ui/AdminPortal';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  confirmPhrase = '',
  onConfirm,
  onCancel,
}) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    const clearId = window.setTimeout(() => setTyped(''), 0);
    function onKey(event) {
      if (event.key === 'Escape') onCancel?.();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(clearId);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onCancel]);

  if (!open) return null;

  const needsPhrase = Boolean(confirmPhrase);
  const canConfirm = !needsPhrase || typed.trim() === confirmPhrase;

  return (
    <AdminPortal>
      <div className="cms-overlay" role="presentation" onClick={onCancel}>
        <div
          className="cms-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cms-confirm-title"
          onClick={(event) => event.stopPropagation()}
        >
          <h2 id="cms-confirm-title">{adminText(title)}</h2>
          {description ? <p>{adminText(description)}</p> : null}
          {needsPhrase ? (
            <>
              <p>
                {adminText('Type')} <strong>{confirmPhrase}</strong> {adminText('to confirm.')}
              </p>
              <input
                className="cms-dialog-confirm-input"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                aria-label={adminText('Confirmation text')}
                autoFocus
              />
            </>
          ) : null}
          <div className="cms-dialog-actions">
            <button type="button" className="cms-btn-ghost" onClick={onCancel}>
              {adminText(cancelLabel)}
            </button>
            <button
              type="button"
              className={danger ? 'cms-btn-danger' : 'cms-btn'}
              disabled={!canConfirm}
              onClick={onConfirm}
            >
              {adminText(confirmLabel)}
            </button>
          </div>
        </div>
      </div>
    </AdminPortal>
  );
}
