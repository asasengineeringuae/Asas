'use client';

import {useState} from 'react';
import {Copy, Check} from 'lucide-react';
import {adminText} from '@/lib/admin/translate';
import {publicApplyUrl} from '@/lib/cms/apply-urls';
import {FormButton} from '@/components/admin/ui/form/FormControls';

export default function JobApplyLinks({jobs = []}) {
  const [copied, setCopied] = useState('');
  const openJobs = jobs.filter((job) => String(job.status || 'open') === 'open');
  const rows = [
    {slug: 'general', title: 'General application', kind: 'general'},
    ...openJobs.map((job) => ({
      slug: job.slug,
      title: job.title || job.slug,
      kind: 'role',
    })),
  ];

  async function copy(slug) {
    const url = publicApplyUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(slug);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('');
    }
  }

  return (
    <section className="careers-card">
      <div className="careers-card-head">
        <div>
          <h2>{adminText('Website apply links')}</h2>
          <p>
            {adminText(
              'Each role has its own page with details and the apply form. Copy a link into Indeed, LinkedIn, or Bayt.',
            )}
          </p>
        </div>
        <span className="careers-chip">
          {adminText(openJobs.length)} {adminText(openJobs.length === 1 ? 'open role' : 'open roles')}
        </span>
      </div>

      <ul className="careers-links">
        {rows.map((row) => {
          const url = publicApplyUrl(row.slug);
          const isCopied = copied === row.slug;
          return (
            <li key={row.slug} className="careers-link-row">
              <div className="careers-link-meta">
                <strong>{adminText(row.title)}</strong>
                <span>{adminText(row.kind === 'general' ? 'General apply form' : 'Role page')}</span>
              </div>
              <div className="careers-link-url">
                <code dir="ltr" title={url}>
                  {url}
                </code>
                <FormButton
                  size="sm"
                  variant="ghost"
                  className={isCopied ? 'is-copied' : ''}
                  onClick={() => copy(row.slug)}
                  aria-label={adminText(isCopied ? 'Copied' : `Copy ${row.title}`)}
                >
                  {isCopied ? <Check size={14} /> : <Copy size={14} />}
                  {adminText(isCopied ? 'Copied' : 'Copy')}
                </FormButton>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
