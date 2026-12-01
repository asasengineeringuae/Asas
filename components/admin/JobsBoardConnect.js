'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {adminText} from '@/lib/admin/translate';

const JOB_BOARD_PROVIDERS = [
  {id: 'auto', label: 'Auto-detect from URL'},
  {id: 'indeed', label: 'Indeed XML feed'},
  {id: 'greenhouse', label: 'Greenhouse job board'},
  {id: 'lever', label: 'Lever job board'},
  {id: 'workable', label: 'Workable job board'},
  {id: 'rss', label: 'RSS / Atom'},
  {id: 'json', label: 'JSON feed'},
];

export default function JobsBoardConnect({config: initial}) {
  const router = useRouter();
  const [config, setConfig] = useState(initial || {});
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function setField(key, value) {
    setConfig((current) => ({...current, [key]: value}));
  }

  async function post(action) {
    setBusy(action);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/admin/jobs-board', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({action, config}),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Request failed');
      if (data.config) setConfig(data.config);
      if (action === 'sync') {
        setMessage(
          adminText(
            `Synced ${data.count || 0} roles (${data.created || 0} new, ${data.updated || 0} updated, ${data.closed || 0} closed).`,
          ),
        );
        router.refresh();
      } else {
        setMessage(adminText('Connection saved.'));
      }
    } catch (err) {
      setError(err.message || 'Failed');
    } finally {
      setBusy('');
    }
  }

  return (
    <section className="cms-card" style={{marginBottom: 24}}>
      <h2 style={{marginTop: 0}}>{adminText('Job board connection')}</h2>
      <p className="ecs-help">
        {adminText(
          'Indeed does not give a public “pull my ads” API. Use an Indeed XML feed from your ATS, or connect Greenhouse, Lever, or Workable — those boards can post to Indeed and this site at the same time.',
        )}
      </p>

      <div className="adm-field">
        <label>
          <input
            type="checkbox"
            checked={Boolean(config.enabled)}
            onChange={(event) => setField('enabled', event.target.checked)}
          />{' '}
          {adminText('Enable sync')}
        </label>
      </div>

      <div className="adm-field">
        <label>{adminText('Source')}</label>
        <select value={config.provider || 'auto'} onChange={(event) => setField('provider', event.target.value)}>
          {JOB_BOARD_PROVIDERS.map((item) => (
            <option key={item.id} value={item.id}>
              {adminText(item.label)}
            </option>
          ))}
        </select>
      </div>

      <div className="adm-field">
        <label>{adminText('Feed URL (Indeed XML, RSS, or JSON)')}</label>
        <input
          dir="ltr"
          value={config.feedUrl || ''}
          onChange={(event) => setField('feedUrl', event.target.value)}
          placeholder="https://…/indeed.xml"
        />
      </div>

      <div className="adm-field">
        <label>{adminText('Greenhouse board token')}</label>
        <input
          dir="ltr"
          value={config.greenhouseBoard || ''}
          onChange={(event) => setField('greenhouseBoard', event.target.value)}
          placeholder="your-company"
        />
      </div>
      <div className="adm-field">
        <label>{adminText('Lever company slug')}</label>
        <input
          dir="ltr"
          value={config.leverCompany || ''}
          onChange={(event) => setField('leverCompany', event.target.value)}
          placeholder="your-company"
        />
      </div>
      <div className="adm-field">
        <label>{adminText('Workable account')}</label>
        <input
          dir="ltr"
          value={config.workableAccount || ''}
          onChange={(event) => setField('workableAccount', event.target.value)}
          placeholder="your-account"
        />
      </div>

      <div className="adm-field">
        <label>
          <input
            type="checkbox"
            checked={config.closeMissing !== false}
            onChange={(event) => setField('closeMissing', event.target.checked)}
          />{' '}
          {adminText('Close imported roles that disappeared from the feed')}
        </label>
      </div>

      {config.lastSyncAt ? (
        <p className="ecs-help">
          {adminText('Last sync:')} {config.lastSyncAt}
          {config.lastSyncCount != null ? ` · ${config.lastSyncCount}` : ''}
        </p>
      ) : null}
      {config.lastSyncError ? <p className="ecs-help">{config.lastSyncError}</p> : null}
      {message ? <p className="ecs-help">{message}</p> : null}
      {error ? <p className="ecs-help">{error}</p> : null}

      <div style={{display: 'flex', gap: 10, flexWrap: 'wrap'}}>
        <button type="button" className="adm-btn-ghost" disabled={Boolean(busy)} onClick={() => post('save')}>
          {busy === 'save' ? adminText('Saving…') : adminText('Save connection')}
        </button>
        <button type="button" className="adm-btn" disabled={Boolean(busy)} onClick={() => post('sync')}>
          {busy === 'sync' ? adminText('Syncing…') : adminText('Sync jobs now')}
        </button>
      </div>
    </section>
  );
}
