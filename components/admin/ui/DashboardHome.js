'use client';

import {adminText} from '@/lib/admin/translate';
import Link from 'next/link';
import {useMemo, useState} from 'react';
import {
  Activity,
  ArrowUpRight,
  CloudUpload,
  Download,
  FolderKanban,
  Home,
  ImagePlus,
  Mail,
  Newspaper,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import EmptyState from '@/components/admin/ui/EmptyState';
import {formatAdminDateTime} from '@/lib/admin/locale';

function greetingForNow(lang = 'en') {
  const hour = new Date().getHours();
  if (lang === 'ar') {
    if (hour < 12) return 'صباح الخير';
    if (hour < 18) return 'مساء الخير';
    return 'مساء الخير';
  }
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function activityLabel(entry) {
  return `${entry?.action || 'updated'} ${entry?.entity || 'item'}`.replace(/_/g, ' ');
}

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'A';
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function statusPill(status) {
  const value = String(status || 'new').toLowerCase();
  if (value === 'new') return {cls: 'navy', label: 'New'};
  if (value === 'won' || value === 'qualified' || value === 'contacted') return {cls: 'green', label: value};
  if (value === 'lost' || value === 'spam') return {cls: 'red', label: value};
  if (value === 'proposal') return {cls: 'amber', label: value};
  return {cls: 'gray', label: value};
}

function MiniSpark({values = [], color = 'var(--cms-navy)'}) {
  const nums = values.map((v) => Number(v || 0));
  if (!nums.some((v) => v > 0)) return null;
  const max = Math.max(1, ...nums);
  const w = 118;
  const h = 44;
  const points = nums
    .map((value, index) => {
      const x = nums.length <= 1 ? 0 : (index / (nums.length - 1)) * w;
      const y = h - (value / max) * (h - 10) - 4;
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <svg width="118" height="44" viewBox="0 0 118 44" style={{direction: 'ltr'}} aria-hidden>
      <polyline fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

function ScoreRing({score = 0, max = 100}) {
  const pct = Math.max(0, Math.min(1, Number(score) / Math.max(1, max)));
  const r = 23.5;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" style={{direction: 'ltr'}} aria-hidden>
      <defs>
        <linearGradient id="ov-seo-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#070463" />
          <stop offset="1" stopColor="#A02315" />
        </linearGradient>
      </defs>
      <circle cx="27" cy="27" r={r} fill="none" stroke="var(--cms-border)" strokeWidth="7" />
      <circle
        cx="27"
        cy="27"
        r={r}
        fill="none"
        stroke="url(#ov-seo-ring)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 27 27)"
      />
    </svg>
  );
}

const RANGE_DAYS = { '7D': 7, '30D': 30, '90D': 90 };

export default function DashboardHome({
  firstName = 'Admin',
  reports = null,
  newEnquiries = 0,
  activity = [],
  latestEnquiries = [],
  sectorBreakdown = [],
  seoScore = null,
  lang = 'en',
}) {
  const [range, setRange] = useState('30D');
  const publish = useMemo(() => reports?.publish || {}, [reports]);
  const overview = reports?.overview || {labels: [], values: []};
  const spark = reports?.spark || [];
  const days = RANGE_DAYS[range] || 30;

  const enquiryCount = useMemo(() => {
    if (days === 7) return Number(publish.enquiries7 || 0);
    if (days === 90) return Number(publish.enquiries90 || publish.enquiries30 || 0);
    return Number(publish.enquiries30 || 0);
  }, [days, publish]);

  const publishedProjects = Number(publish.publishedProjects || 0);
  const maxBar = Math.max(1, ...(overview.values || [0]));
  const activeBar = (overview.values || []).indexOf(Math.max(...(overview.values || [0]), 0));
  const donutColors = ['#070463', '#A02315', '#3B5BDB', '#0E9F6E', '#C77700', '#8B91AD'];
  const sectorTotal = sectorBreakdown.reduce((sum, row) => sum + Number(row.count || 0), 0) || 1;

  const chips = [
    {href: '/admin/projects', label: 'New project', icon: Plus},
    {href: '/admin/blog', label: 'Write post', icon: Newspaper},
    {href: '/admin/media', label: 'Upload media', icon: CloudUpload},
    {href: '/admin/homepage', label: 'Edit homepage', icon: Home},
    {href: '/admin/seo', label: 'SEO Control', icon: Search},
    {href: '/admin/users', label: 'Invite user', icon: UserPlus},
  ];

  return (
    <div className="ov-dash">
      <header className="ov-page-h">
        <div>
          <h1>
            {adminText(greetingForNow(lang))}, {adminText(firstName)}
          </h1>
          <p>{adminText('Here is what is happening across asasengg.ae today.')}</p>
        </div>
        <div className="r">
          <div className="ov-seg" role="group" aria-label={adminText('Date range')}>
            {['7D', '30D', '90D'].map((key) => (
              <button
                key={key}
                type="button"
                className={range === key ? 'is-on' : ''}
                onClick={() => setRange(key)}
              >
                {adminText(key)}
              </button>
            ))}
          </div>
          <Link href="/admin/reports" className="ov-btn">
            <Download size={16} aria-hidden />
            {adminText('Export')}
          </Link>
          <Link href="/admin/projects" className="ov-btn primary">
            <Plus size={17} aria-hidden />
            {adminText('New project')}
          </Link>
        </div>
      </header>

      <div className="ov-chips">
        {chips.map((chip) => {
          const Icon = chip.icon;
          return (
            <Link key={chip.href} href={chip.href} className="ov-chip">
              <Icon size={16} aria-hidden />
              {adminText(chip.label)}
            </Link>
          );
        })}
      </div>

      <div className="ov-kpis">
        <article className="card ov-kpi cms-card">
          <div className="ov-kpi-t">
            <span className="ov-kico navy">
              <Mail size={19} aria-hidden />
            </span>
            <span className="kn">{adminText('New enquiries')}</span>
            {newEnquiries > 0 ? <span className="delta">+{adminText(newEnquiries)}</span> : null}
          </div>
          <div className="ov-kpi-b">
            <div>
              <div className="ov-kv num">{adminText(enquiryCount)}</div>
              <div className="ov-kf">{adminText(`Last ${days} days`)}</div>
            </div>
            <MiniSpark values={spark} color="var(--cms-navy)" />
          </div>
        </article>

        <article className="card ov-kpi cms-card">
          <div className="ov-kpi-t">
            <span className="ov-kico red">
              <ImagePlus size={19} aria-hidden />
            </span>
            <span className="kn">{adminText('Website visitors')}</span>
          </div>
          <div className="ov-kpi-b">
            <div>
              <div className="ov-kv num">—</div>
              <div className="ov-kf">{adminText('Analytics not connected')}</div>
            </div>
            {/* TODO: wire website visitors when analytics source exists */}
            <p className="ov-empty-note">{adminText('TODO: visitors')}</p>
          </div>
        </article>

        <article className="card ov-kpi cms-card">
          <div className="ov-kpi-t">
            <span className="ov-kico navy">
              <FolderKanban size={19} aria-hidden />
            </span>
            <span className="kn">{adminText('Published projects')}</span>
          </div>
          <div className="ov-kpi-b">
            <div>
              <div className="ov-kv num">{adminText(publishedProjects)}</div>
              <div className="ov-kf">{adminText('Live on website')}</div>
            </div>
            <MiniSpark values={overview.values || []} color="var(--cms-navy)" />
          </div>
        </article>

        <article className="card ov-kpi cms-card">
          <div className="ov-kpi-t">
            <span className="ov-kico red">
              <Search size={19} aria-hidden />
            </span>
            <span className="kn">{adminText('SEO score')}</span>
          </div>
          <div className="ov-kpi-b">
            <div>
              {seoScore ? (
                <>
                  <div className="ov-kv num">
                    {adminText(seoScore.avg)}
                    <small>/100</small>
                  </div>
                  <div className="ov-kf">
                    {adminText('avg checklist')} {adminText(seoScore.avgChecks)}/{adminText(seoScore.maxChecks)}
                  </div>
                </>
              ) : (
                <>
                  <div className="ov-kv num">—</div>
                  <div className="ov-kf">{adminText('No SEO pages yet')}</div>
                </>
              )}
            </div>
            {seoScore ? <ScoreRing score={seoScore.avg} max={100} /> : null}
          </div>
        </article>
      </div>

      <div className="ov-row2">
        <section className="cms-card">
          <div className="ov-card-h">
            <h3>{adminText('Traffic & enquiries')}</h3>
            <div className="r">
              <span className="ov-pill gray">{adminText(`Last ${days} days`)}</span>
            </div>
          </div>
          <div className="ov-chart-wrap">
            {(overview.values || []).some((v) => Number(v) > 0) ? (
              <div className="ov-bars" role="img" aria-label={adminText('Enquiries activity chart')}>
                {(overview.values || []).map((value, index) => (
                  <div
                    key={`${overview.labels[index]}-${index}`}
                    className={`ov-bar${index === activeBar ? ' is-active' : ''}`}
                  >
                    <span
                      className="ov-bar-fill"
                      style={{height: `${Math.max(8, (Number(value) / maxBar) * 100)}%`}}
                    />
                    <span className="ov-bar-label">{adminText(overview.labels[index])}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ov-empty">
                {adminText('No enquiry volume in this period yet.')}
                {/* TODO: visitors series when analytics exists */}
              </div>
            )}
          </div>
        </section>

        <section className="cms-card">
          <div className="ov-card-h">
            <h3>{adminText('Enquiries by sector')}</h3>
          </div>
          {sectorBreakdown.length ? (
            <div className="ov-donut">
              <svg width="120" height="120" viewBox="0 0 120 120" style={{direction: 'ltr'}} aria-hidden>
                {(() => {
                  let offset = 0;
                  const r = 44;
                  const c = 2 * Math.PI * r;
                  return sectorBreakdown.map((row, index) => {
                    const pct = Number(row.count || 0) / sectorTotal;
                    const dash = c * pct;
                    const el = (
                      <circle
                        key={row.label}
                        cx="60"
                        cy="60"
                        r={r}
                        fill="none"
                        stroke={donutColors[index % donutColors.length]}
                        strokeWidth="16"
                        strokeDasharray={`${dash} ${c - dash}`}
                        strokeDashoffset={-offset}
                        transform="rotate(-90 60 60)"
                      />
                    );
                    offset += dash;
                    return el;
                  });
                })()}
                <circle cx="60" cy="60" r="28" fill="var(--cms-surface)" />
                <text
                  x="60"
                  y="58"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill="var(--cms-text)"
                  fontFamily="Montserrat, Inter"
                >
                  {sectorTotal}
                </text>
                <text x="60" y="74" textAnchor="middle" fontSize="10" fill="var(--cms-muted)">
                  {adminText('total')}
                </text>
              </svg>
              <div className="ov-legs">
                {sectorBreakdown.map((row, index) => (
                  <div key={row.label} className="ov-lg">
                    <i style={{background: donutColors[index % donutColors.length]}} />
                    <span>{adminText(row.label)}</span>
                    <b>{adminText(row.count)}</b>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="ov-empty">{adminText('No sector tags on enquiries yet.')}</div>
          )}
        </section>
      </div>

      <div className="ov-row3">
        <section className="cms-card">
          <div className="ov-card-h">
            <h3>{adminText('Latest enquiries')}</h3>
            <div className="r">
              <Link href="/admin/crm/enquiries" className="ov-pill navy">
                {adminText('View all')}
                <ArrowUpRight size={12} aria-hidden />
              </Link>
            </div>
          </div>
          {latestEnquiries.length ? (
            <div style={{overflowX: 'auto'}}>
              <table className="ov-enq">
                <thead>
                  <tr>
                    <th>{adminText('Contact')}</th>
                    <th>{adminText('Subject')}</th>
                    <th>{adminText('Status')}</th>
                    <th>{adminText('When')}</th>
                  </tr>
                </thead>
                <tbody>
                  {latestEnquiries.map((item) => {
                    const pill = statusPill(item.status);
                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="ov-who">
                            <span className="ov-av">{adminText(initials(item.name))}</span>
                            <div>
                              <b>{adminText(item.name || '—')}</b>
                              <span>{adminText(item.email || '')}</span>
                            </div>
                          </div>
                        </td>
                        <td className="subj">{adminText(item.subject || item.service || 'Enquiry')}</td>
                        <td>
                          <span className={`ov-pill ${pill.cls}`}>{adminText(pill.label)}</span>
                        </td>
                        <td>{item.at ? formatAdminDateTime(item.at) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title={adminText('No enquiries yet')}
              description={adminText('New project enquiries will appear here.')}
            />
          )}
        </section>

        <section className="cms-card">
          <div className="ov-card-h">
            <h3>{adminText('Recent activity')}</h3>
          </div>
          {activity.length === 0 ? (
            <EmptyState
              icon={Activity}
              title={adminText('No activity yet')}
              description={adminText('Publishing and edits will appear here once audit events are recorded.')}
            />
          ) : (
            activity.slice(0, 8).map((entry, index) => {
              const tone = index % 4 === 0 ? 'navy' : index % 4 === 1 ? 'red' : index % 4 === 2 ? 'green' : 'amber';
              return (
                <div key={entry.id} className="ov-act">
                  <span className={`ov-aic ${tone}`} aria-hidden>
                    <Activity size={15} />
                  </span>
                  <div style={{flex: 1, minWidth: 0}}>
                    <p>
                      <b>{adminText(activityLabel(entry))}</b>
                      <br />
                      {adminText(entry.actorEmail || 'System')}
                    </p>
                  </div>
                  <span>{entry.at ? formatAdminDateTime(entry.at) : ''}</span>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
