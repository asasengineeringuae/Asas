'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {RefreshCw, Save} from 'lucide-react';
import {adminText} from '@/lib/admin/translate';
import {
  FormActionBar,
  FormButton,
  FormInput,
  FormSelect,
  FormToggle,
} from '@/components/admin/ui/form/FormControls';

const JOB_BOARD_PROVIDERS = [
  {value: 'auto', label: 'Auto-detect from URL'},
  {value: 'indeed', label: 'Indeed XML feed'},
  {value: 'greenhouse', label: 'Greenhouse job board'},
  {value: 'lever', label: 'Lever job board'},
  {value: 'workable', label: 'Workable job board'},
  {value: 'rss', label: 'RSS / Atom'},
  {value: 'json', label: 'JSON feed'},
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
    <section className="careers-card careers-board">
      <div className="careers-card-head">
        <div>
          <h2>{adminText('Job board connection')}</h2>
          <p>
            {adminText(
              'Connect an Indeed XML feed from your ATS, or sync Greenhouse, Lever, or Workable so open roles stay up to date here.',
            )}
          </p>
        </div>
        <span className={`careers-chip${config.enabled ? ' is-live' : ' is-off'}`}>
          {adminText(config.enabled ? 'Sync on' : 'Sync off')}
        </span>
      </div>

      <div className="careers-board-toggles">
        <FormToggle
          id="jobs-board-enabled"
          checked={Boolean(config.enabled)}
          onChange={(value) => setField('enabled', value)}
          label="Enable sync"
        />
        <FormToggle
          id="jobs-board-close-missing"
          checked={config.closeMissing !== false}
          onChange={(value) => setField('closeMissing', value)}
          label="Close imported roles that disappeared from the feed"
        />
      </div>

      <div className="careers-board-grid">
        <FormSelect
          id="jobs-board-provider"
          label="Source"
          value={config.provider || 'auto'}
          onChange={(value) => setField('provider', value)}
          options={JOB_BOARD_PROVIDERS}
        />
        <div className="careers-board-feed">
          <FormInput
            id="jobs-board-feed"
            label="Feed URL (Indeed XML, RSS, or JSON)"
            dir="ltr"
            value={config.feedUrl || ''}
            onChange={(value) => setField('feedUrl', value)}
            placeholder="https://…/indeed.xml"
          />
        </div>
        <FormInput
          id="jobs-board-greenhouse"
          label="Greenhouse board token"
          dir="ltr"
          value={config.greenhouseBoard || ''}
          onChange={(value) => setField('greenhouseBoard', value)}
          placeholder="your-company"
        />
        <FormInput
          id="jobs-board-lever"
          label="Lever company slug"
          dir="ltr"
          value={config.leverCompany || ''}
          onChange={(value) => setField('leverCompany', value)}
          placeholder="your-company"
        />
        <FormInput
          id="jobs-board-workable"
          label="Workable account"
          dir="ltr"
          value={config.workableAccount || ''}
          onChange={(value) => setField('workableAccount', value)}
          placeholder="your-account"
        />
      </div>

      <div className="careers-board-status" role="status">
        {config.lastSyncAt ? (
          <span>
            {adminText('Last sync:')} {config.lastSyncAt}
            {config.lastSyncCount != null ? ` · ${config.lastSyncCount}` : ''}
          </span>
        ) : (
          <span>{adminText('No sync yet')}</span>
        )}
        {config.lastSyncError ? <span className="is-err">{config.lastSyncError}</span> : null}
        {message ? <span className="is-ok">{message}</span> : null}
        {error ? <span className="is-err">{error}</span> : null}
      </div>

      <FormActionBar>
        <FormButton variant="ghost" disabled={Boolean(busy)} onClick={() => post('save')}>
          <Save size={15} />
          {busy === 'save' ? adminText('Saving…') : adminText('Save connection')}
        </FormButton>
        <FormButton variant="primary" disabled={Boolean(busy)} onClick={() => post('sync')}>
          <RefreshCw size={15} />
          {busy === 'sync' ? adminText('Syncing…') : adminText('Sync jobs now')}
        </FormButton>
      </FormActionBar>
    </section>
  );
}
