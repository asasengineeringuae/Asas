'use client';

import {useState} from 'react';
import {adminText} from '@/lib/admin/translate';
import {publicApplyUrl} from '@/lib/cms/apply-urls';

export default function JobApplyLinks({jobs = []}) {
  const [copied, setCopied] = useState('');
  const openJobs = jobs.filter((job) => String(job.status || 'open') === 'open');
  const rows = [
    {slug: 'general', title: 'General application'},
    ...openJobs.map((job) => ({slug: job.slug, title: job.title || job.slug})),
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
    <section className="cms-card" style={{marginBottom: 24}}>
      <h2 style={{marginTop: 0}}>{adminText('Website apply links')}</h2>
      <p className="ecs-help">
        {adminText(
          'Copy this link into Indeed, LinkedIn, Bayt, or any job post. Candidates land on the ASAS careers form, not the other platform.',
        )}
      </p>
      <ul style={{listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10}}>
        {rows.map((row) => {
          const url = publicApplyUrl(row.slug);
          return (
            <li
              key={row.slug}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(140px, 1fr) minmax(0, 2fr) auto',
                gap: 10,
                alignItems: 'center',
              }}
            >
              <strong>{adminText(row.title)}</strong>
              <code dir="ltr" style={{overflowWrap: 'anywhere', fontSize: 12}}>
                {url}
              </code>
              <button type="button" className="adm-btn-ghost" onClick={() => copy(row.slug)}>
                {copied === row.slug ? adminText('Copied') : adminText('Copy')}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
