'use client';

import {adminText} from '@/lib/admin/translate';
import {useCallback, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import {useRouter, useSearchParams} from 'next/navigation';
import {
  AlertTriangle,
  Check,
  FileText,
  ListChecks,
  Minus,
  RefreshCw,
  Search,
  WandSparkles,
  X,
} from 'lucide-react';
import MediaPicker from '@/components/admin/media/MediaPicker';
import EmptyState from '@/components/admin/ui/EmptyState';
import StatusBadge from '@/components/admin/ui/StatusBadge';
import AdminCloseButton from '@/components/admin/ui/AdminCloseButton';
import {useToast} from '@/components/admin/ui/ToastProvider';
import {emptyPageSeo, seoChecklist} from '@/lib/cms/seo/model';
import SeoBulkEditor from './SeoBulkEditor';
import SeoPanel from './SeoPanel';

const TABS = [
  {id: 'overview', label: 'Overview'},
  {id: 'issues', label: 'Issues'},
  {id: 'pages', label: 'All pages'},
  {id: 'defaults', label: 'Defaults'},
  {id: 'redirects', label: 'Redirects'},
  {id: 'sitemap', label: 'Sitemap'},
  {id: 'robots', label: 'Robots'},
];

function pathLabel(path) {
  return path ? `/${path}` : '/';
}

function metaFieldStatus(value, {goodMin, goodMax} = {}) {
  const text = String(value || '').trim();
  if (!text) return 'bad';
  if (goodMin != null && (text.length < goodMin || text.length > goodMax)) return 'warn';
  return 'ok';
}

function ScoreRing({score = 0}) {
  const pct = Math.max(0, Math.min(100, Number(score) || 0)) / 100;
  const r = 57;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  return (
    <svg width="128" height="128" viewBox="0 0 128 128" style={{direction: 'ltr'}} aria-hidden>
      <defs>
        <linearGradient id="seo-score-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#070463" />
          <stop offset="1" stopColor="#A02315" />
        </linearGradient>
      </defs>
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--cms-border)" strokeWidth="14" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke="url(#seo-score-ring)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 64 64)"
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="38"
        fontWeight="700"
        fill="var(--cms-text)"
        fontFamily="Montserrat, Inter, sans-serif"
      >
        {Math.round(Number(score) || 0)}
      </text>
    </svg>
  );
}

function OkMark({status}) {
  const Icon = status === 'ok' ? Check : status === 'warn' ? Minus : X;
  return (
    <span className={`seo-okk${status === 'ok' ? '' : ` ${status}`}`}>
      <Icon size={15} strokeWidth={status === 'ok' ? 2.6 : 2.2} />
    </span>
  );
}

function issueCountForRow(issues, key) {
  return issues.filter((issue) => issue.key === key).length;
}

function newRedirect() {
  return {
    id: `r_${Date.now().toString(36)}`,
    from: '',
    to: '',
    statusCode: 301,
    enabled: true,
  };
}

function DefaultsForm({initialSettings, canWrite, onSaved}) {
  const {toast} = useToast();
  const [settings, setSettings] = useState(() => initialSettings || {});
  const [saving, setSaving] = useState(false);

  function setField(key, value) {
    setSettings((prev) => ({...prev, [key]: value}));
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!canWrite) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSettings(data.settings);
      onSaved?.(data.settings);
      toast({title: 'SEO defaults saved', variant: 'success'});
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err.message || 'Could not save defaults',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="cms-card cms-stack" onSubmit={onSubmit}>
      <div>
        <h2 className="cms-dash-section-title" style={{marginTop: 0}}>{adminText("Site identity")}</h2>
        <div className="cms-grid-2">
          <div className="cms-field">
            <label htmlFor="siteNameEn">{adminText("Site name (EN)")}</label>
            <input
              id="siteNameEn"
              value={settings.siteNameEn || ''}
              onChange={(e) => setField('siteNameEn', e.target.value)}
              disabled={!canWrite}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="siteNameAr">{adminText("Site name (AR)")}</label>
            <input
              id="siteNameAr"
              value={settings.siteNameAr || ''}
              onChange={(e) => setField('siteNameAr', e.target.value)}
              disabled={!canWrite}
              dir="rtl"
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="cms-dash-section-title">{adminText("Default metadata")}</h2>
        <div className="cms-grid-2">
          <div className="cms-field">
            <label htmlFor="defaultTitleEn">{adminText("Default title (EN)")}</label>
            <input
              id="defaultTitleEn"
              value={settings.defaultTitleEn || ''}
              onChange={(e) => setField('defaultTitleEn', e.target.value)}
              disabled={!canWrite}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="defaultTitleAr">{adminText("Default title (AR)")}</label>
            <input
              id="defaultTitleAr"
              value={settings.defaultTitleAr || ''}
              onChange={(e) => setField('defaultTitleAr', e.target.value)}
              disabled={!canWrite}
              dir="rtl"
            />
          </div>
          <div className="cms-field">
            <label htmlFor="titleTemplateEn">{adminText("Title template (EN)")}</label>
            <input
              id="titleTemplateEn"
              value={settings.titleTemplateEn || ''}
              onChange={(e) => setField('titleTemplateEn', e.target.value)}
              disabled={!canWrite}
              placeholder={adminText("%page% | ASAS Engineering")}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="titleTemplateAr">{adminText("Title template (AR)")}</label>
            <input
              id="titleTemplateAr"
              value={settings.titleTemplateAr || ''}
              onChange={(e) => setField('titleTemplateAr', e.target.value)}
              disabled={!canWrite}
              dir="rtl"
              placeholder={adminText("%page% | أساس للهندسة")}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="defaultDescriptionEn">{adminText("Default description (EN)")}</label>
            <textarea
              id="defaultDescriptionEn"
              value={settings.defaultDescriptionEn || ''}
              onChange={(e) => setField('defaultDescriptionEn', e.target.value)}
              disabled={!canWrite}
              rows={3}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="defaultDescriptionAr">{adminText("Default description (AR)")}</label>
            <textarea
              id="defaultDescriptionAr"
              value={settings.defaultDescriptionAr || ''}
              onChange={(e) => setField('defaultDescriptionAr', e.target.value)}
              disabled={!canWrite}
              dir="rtl"
              rows={3}
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="cms-dash-section-title">{adminText("Technical SEO")}</h2>
        <div className="cms-grid-2">
          <div className="cms-field">
            <label htmlFor="canonicalBase">{adminText("Canonical base URL")}</label>
            <input
              id="canonicalBase"
              value={settings.canonicalBase || ''}
              onChange={(e) => setField('canonicalBase', e.target.value)}
              disabled={!canWrite}
            />
          </div>
          <MediaPicker
            label={adminText("Default OG image")}
            value={settings.defaultOgImage || ''}
            onChange={(url) => setField('defaultOgImage', url)}
            mode="IMAGE"
            canWrite={canWrite}
            cropAspect={1.91}
          />
          <div className="cms-field">
            <label htmlFor="googleAnalyticsId">{adminText("Google Analytics ID")}</label>
            <input
              id="googleAnalyticsId"
              value={settings.googleAnalyticsId || ''}
              onChange={(e) => setField('googleAnalyticsId', e.target.value)}
              disabled={!canWrite}
              placeholder={adminText("G-XXXXXXXX")}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="googleTagManagerId">{adminText("Google Tag Manager")}</label>
            <textarea
              id="googleTagManagerId"
              rows={4}
              value={settings.googleTagManagerId || ''}
              onChange={(e) => setField('googleTagManagerId', e.target.value)}
              disabled={!canWrite}
              placeholder={adminText("GTM-MQM3NPBB or paste the full GTM script")}
            />
            <small>
              {adminText(
                'Admin → SEO. Paste GTM-XXXXXXX or the full Google script. Saved as the container ID and loaded on every public page.',
              )}
            </small>
          </div>
          <div className="cms-field">
            <label htmlFor="searchConsoleVerification">{adminText("Search Console verification")}</label>
            <input
              id="searchConsoleVerification"
              value={settings.searchConsoleVerification || ''}
              onChange={(e) => setField('searchConsoleVerification', e.target.value)}
              disabled={!canWrite}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="metaPixelId">{adminText("Meta Pixel ID")}</label>
            <input
              id="metaPixelId"
              value={settings.metaPixelId || ''}
              onChange={(e) => setField('metaPixelId', e.target.value)}
              disabled={!canWrite}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="twitterHandle">{adminText("Twitter / X handle")}</label>
            <input
              id="twitterHandle"
              value={settings.twitterHandle || ''}
              onChange={(e) => setField('twitterHandle', e.target.value)}
              disabled={!canWrite}
              placeholder={adminText("@asas")}
            />
          </div>
          <div className="cms-field">
            <label htmlFor="twitterCardType">{adminText("Twitter card type")}</label>
            <select
              id="twitterCardType"
              value={settings.twitterCardType || 'summary_large_image'}
              onChange={(e) => setField('twitterCardType', e.target.value)}
              disabled={!canWrite}
            >
              <option value="summary_large_image">{adminText("summary_large_image")}</option>
              <option value="summary">{adminText("summary")}</option>
            </select>
          </div>
        </div>

        <div className="cms-grid-3" style={{marginTop: 12}}>
          <label className="cms-check">
            <input
              type="checkbox"
              checked={Boolean(settings.robotsIndex)}
              onChange={(e) => setField('robotsIndex', e.target.checked)}
              disabled={!canWrite}
            />{adminText("Allow indexing")}</label>
          <label className="cms-check">
            <input
              type="checkbox"
              checked={Boolean(settings.robotsFollow)}
              onChange={(e) => setField('robotsFollow', e.target.checked)}
              disabled={!canWrite}
            />{adminText("Allow follow")}</label>
          <label className="cms-check">
            <input
              type="checkbox"
              checked={Boolean(settings.organizationJsonLd)}
              onChange={(e) => setField('organizationJsonLd', e.target.checked)}
              disabled={!canWrite}
            />{adminText("Organization JSON-LD")}</label>
        </div>
      </div>

      {canWrite ? (
        <div>
          <button className="cms-btn" type="submit" disabled={saving}>
            {adminText(saving ? 'Saving…' : 'Save SEO defaults')}
          </button>
        </div>
      ) : (
        <p style={{margin: 0, color: 'var(--cms-muted)'}}>{adminText("You have read-only access to SEO.")}</p>
      )}
    </form>
  );
}

export default function SeoControlCenter({
  canWrite = false,
  canWriteRedirects = false,
  initialSettings = {},
  initialTab = 'overview',
}) {
  const {toast} = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get('tab') || initialTab || 'overview';
  const tab = TABS.some((item) => item.id === rawTab) ? rawTab : 'overview';

  const [audit, setAudit] = useState(null);
  const [pages, setPages] = useState({entries: {}, targets: []});
  const [settings, setSettings] = useState(initialSettings);
  const [redirects, setRedirects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [pageFilter, setPageFilter] = useState('all');
  const [pagesMode, setPagesMode] = useState('table'); // table | bulk
  const [selectedKey, setSelectedKey] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [rescanning, setRescanning] = useState(false);

  const selectTab = useCallback(
    (nextTab) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextTab === 'overview') params.delete('tab');
      else params.set('tab', nextTab);
      const qs = params.toString();
      router.replace(qs ? `/admin/seo?${qs}` : '/admin/seo', {scroll: false});
    },
    [router, searchParams],
  );

  const pageRows = useMemo(() => {
    const byKey = new Map();
    for (const target of pages.targets || []) {
      byKey.set(target.key, {
        ...emptyPageSeo(target),
        ...(pages.entries?.[target.key] || {}),
        key: target.key,
      });
    }
    for (const [key, entry] of Object.entries(pages.entries || {})) {
      if (!byKey.has(key)) {
        byKey.set(key, emptyPageSeo({...entry, key}));
      }
    }
    return Array.from(byKey.values());
  }, [pages]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pageRows.filter((row) => {
      if (pageFilter === 'missingTitle' && String(row.titleEn || '').trim()) return false;
      if (pageFilter === 'noOg' && String(row.ogImage || '').trim()) return false;
      if (pageFilter === 'needsDescription' && String(row.descriptionEn || '').trim()) return false;
      if (!q) return true;
      return [row.key, row.path, row.labelEn, row.labelAr, row.titleEn, row.titleAr]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [pageRows, query, pageFilter]);

  const filterCounts = useMemo(() => {
    let missingTitle = 0;
    let noOg = 0;
    let needsDescription = 0;
    for (const row of pageRows) {
      if (!String(row.titleEn || '').trim()) missingTitle += 1;
      if (!String(row.ogImage || '').trim()) noOg += 1;
      if (!String(row.descriptionEn || '').trim()) needsDescription += 1;
    }
    return {all: pageRows.length, missingTitle, noOg, needsDescription};
  }, [pageRows]);

  const severity = useMemo(() => {
    const list = audit?.issues || [];
    const counts = {critical: 0, high: 0, medium: 0, low: 0};
    for (const issue of list) {
      if (issue.severity === 'error') {
        if (/missing title|canonical/i.test(issue.issue || '')) counts.critical += 1;
        else counts.high += 1;
      } else if (issue.severity === 'warn') {
        counts.medium += 1;
      } else {
        counts.low += 1;
      }
    }
    const total = counts.critical + counts.high + counts.medium + counts.low || 1;
    return {
      ...counts,
      total: counts.critical + counts.high + counts.medium + counts.low,
      pct: {
        critical: (counts.critical / total) * 100,
        high: (counts.high / total) * 100,
        medium: (counts.medium / total) * 100,
        low: (counts.low / total) * 100,
      },
    };
  }, [audit]);

  const openEditor = useCallback(
    (key) => {
      const row = pageRows.find((item) => item.key === key);
      const entry = pages.entries?.[key] || row || emptyPageSeo({key});
      setSelectedKey(key);
      setDraft(emptyPageSeo({...entry, key}));
      if (typeof window !== 'undefined' && window.location.hash !== `#${encodeURIComponent(key)}`) {
        window.history.replaceState(null, '', `#${encodeURIComponent(key)}`);
      }
    },
    [pageRows, pages.entries],
  );

  const closeEditor = useCallback(() => {
    setSelectedKey(null);
    setDraft(null);
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [auditRes, pagesRes, redirectsRes, seoRes] = await Promise.all([
        fetch('/api/admin/seo/audit'),
        fetch('/api/admin/seo/pages'),
        fetch('/api/admin/seo/redirects'),
        fetch('/api/admin/seo'),
      ]);

      const auditData = await auditRes.json();
      if (!auditRes.ok) throw new Error(auditData.error || 'Audit failed');
      setAudit(auditData);

      const pagesData = await pagesRes.json();
      if (!pagesRes.ok) throw new Error(pagesData.error || 'Pages load failed');
      setPages({
        entries: pagesData.entries || {},
        targets: pagesData.targets || [],
      });

      if (redirectsRes.ok) {
        const redirectsData = await redirectsRes.json();
        setRedirects(redirectsData.items || redirectsData.document?.items || []);
      }

      if (seoRes.ok) {
        const seoData = await seoRes.json();
        if (seoData.settings) setSettings(seoData.settings);
      }
    } catch (err) {
      toast({
        title: 'Could not load SEO data',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [auditRes, pagesRes, redirectsRes, seoRes] = await Promise.all([
          fetch('/api/admin/seo/audit'),
          fetch('/api/admin/seo/pages'),
          fetch('/api/admin/seo/redirects'),
          fetch('/api/admin/seo'),
        ]);
        if (cancelled) return;

        const auditData = await auditRes.json();
        if (!auditRes.ok) throw new Error(auditData.error || 'Audit failed');
        setAudit(auditData);

        const pagesData = await pagesRes.json();
        if (!pagesRes.ok) throw new Error(pagesData.error || 'Pages load failed');
        setPages({
          entries: pagesData.entries || {},
          targets: pagesData.targets || [],
        });

        if (redirectsRes.ok) {
          const redirectsData = await redirectsRes.json();
          setRedirects(redirectsData.items || redirectsData.document?.items || []);
        }

        if (seoRes.ok) {
          const seoData = await seoRes.json();
          if (seoData.settings) setSettings(seoData.settings);
        }
      } catch (err) {
        if (!cancelled) {
          toast({
            title: 'Could not load SEO data',
            description: err.message,
            variant: 'error',
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    const keyParam = searchParams.get('key');
    if (!keyParam) return;
    if (!(pageRows.some((row) => row.key === keyParam) || pages.entries?.[keyParam])) return;
    const id = window.setTimeout(() => openEditor(keyParam), 0);
    return () => window.clearTimeout(id);
  }, [searchParams, pageRows, pages.entries, openEditor]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    function onHash() {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      const key = decodeURIComponent(hash);
      if (pageRows.some((row) => row.key === key) || pages.entries?.[key]) {
        openEditor(key);
      }
    }
    window.addEventListener('hashchange', onHash);
    if (window.location.hash) {
      const id = window.setTimeout(onHash, 0);
      return () => {
        window.clearTimeout(id);
        window.removeEventListener('hashchange', onHash);
      };
    }
    return () => window.removeEventListener('hashchange', onHash);
  }, [pages.entries, pageRows, openEditor]);

  async function saveDraft() {
    if (!canWrite || !draft?.key) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/seo/pages', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setPages((prev) => ({
        ...prev,
        entries: {...prev.entries, [data.entry.key]: data.entry},
      }));
      toast({title: 'Page SEO saved', variant: 'success'});
      closeEditor();
      await loadAll();
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  async function saveRedirectsList(nextItems) {
    if (!canWriteRedirects) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/seo/redirects', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({items: nextItems}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Redirects save failed');
      setRedirects(data.items || data.document?.items || nextItems);
      toast({title: 'Redirects saved', variant: 'success'});
    } catch (err) {
      toast({
        title: 'Save failed',
        description: err.message,
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  const summary = audit?.summary || {};
  const issues = audit?.issues || [];
  const disallowAll = settings.robotsIndex === false;
  const sitemapIncluded = pageRows.filter((row) => row.sitemapInclude !== false).length;
  const sitemapExcluded = pageRows.length - sitemapIncluded;
  const maxScore = summary.maxScore || 13;
  const avgScore = summary.avgScore ?? 0;
  const overallScore = maxScore ? Math.round((avgScore / maxScore) * 100) : 0;
  const scoreLabel =
    overallScore >= 80 ? 'Good' : overallScore >= 60 ? 'Fair' : overallScore >= 40 ? 'Needs work' : 'Poor';

  const overviewPages = filteredPages.slice(0, 6);

  async function onRescan() {
    setRescanning(true);
    try {
      await loadAll();
      toast({title: 'Site re-scanned', variant: 'success'});
    } finally {
      setRescanning(false);
    }
  }

  function renderPagesTable(rows, {showActions = true} = {}) {
    return (
      <table className="seo-table">
        <thead>
          <tr>
            <th>{adminText('Page')}</th>
            <th className="ctr">{adminText('Title')}</th>
            <th className="ctr">{adminText('Description')}</th>
            <th className="ctr">{adminText('OG image')}</th>
            <th>{adminText('Checklist')}</th>
            <th>{adminText('Issues')}</th>
            {showActions ? <th /> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const checklist = seoChecklist(row);
            const issueCount = issueCountForRow(issues, row.key);
            const titleStatus = metaFieldStatus(row.titleEn, {goodMin: 30, goodMax: 60});
            const descStatus = metaFieldStatus(row.descriptionEn, {goodMin: 120, goodMax: 160});
            const ogStatus = String(row.ogImage || '').trim() ? 'ok' : 'bad';
            const pct = checklist.max ? Math.round((checklist.score / checklist.max) * 100) : 0;
            return (
              <tr key={row.key} onClick={() => openEditor(row.key)}>
                <td style={{width: '34%'}}>
                  <div className="seo-pg">
                    <span className="seo-pgi">
                      <FileText size={16} />
                    </span>
                    <div>
                      <b>{adminText(row.labelEn || row.key)}</b>
                      <span>{adminText(pathLabel(row.path))}</span>
                    </div>
                  </div>
                </td>
                <td className="ctr">
                  <OkMark status={titleStatus} />
                </td>
                <td className="ctr">
                  <OkMark status={descStatus} />
                </td>
                <td className="ctr">
                  <OkMark status={ogStatus} />
                </td>
                <td style={{width: '19%'}}>
                  <div className="seo-meter">
                    <div className="bar">
                      <i style={{width: `${pct}%`}} />
                    </div>
                    <span className="num">
                      {adminText(checklist.score)}/{adminText(checklist.max)}
                    </span>
                  </div>
                </td>
                <td style={{width: 90}}>
                  <span
                    className={`seo-pill ${
                      issueCount >= 5 ? 'red' : issueCount >= 2 ? 'amber' : issueCount ? 'green' : 'navy'
                    }`}
                  >
                    {adminText(issueCount)} {adminText(issueCount === 1 ? 'issue' : 'issues')}
                  </span>
                </td>
                {showActions ? (
                  <td style={{width: 110, textAlign: 'end'}}>
                    <button
                      type="button"
                      className="seo-btn sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditor(row.key);
                      }}
                    >
                      <WandSparkles size={14} />
                      {adminText('Fix')}
                    </button>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  if (loading && !audit) {
    return (
      <div className="seo-card seo-loading">
        {adminText('Loading SEO Control Center…')}
      </div>
    );
  }

  return (
    <div className="seo-studio">
      <div className="seo-head">
        <div>
          <h1>{adminText('SEO Control Center')}</h1>
          <p>
            {adminText('Search health for all')} {adminText(summary.total ?? pageRows.length)}{' '}
            {adminText('tracked pages on asasengg.ae.')}
          </p>
        </div>
        <div className="seo-head-actions">
          <button type="button" className="seo-btn" onClick={onRescan} disabled={rescanning || loading}>
            <RefreshCw size={16} />
            {adminText(rescanning ? 'Scanning…' : 'Re-scan site')}
          </button>
          <button
            type="button"
            className="seo-btn primary"
            onClick={() => {
              setPageFilter('missingTitle');
              selectTab(issues.length ? 'issues' : 'pages');
            }}
          >
            <WandSparkles size={16} />
            {adminText('Auto-fix issues')}
          </button>
        </div>
      </div>

      <div className="seo-tabs" role="tablist" aria-label={adminText('SEO sections')}>
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'is-active' : ''}
            onClick={() => selectTab(item.id)}
          >
            {adminText(item.label)}
            {item.id === 'issues' && issues.length ? (
              <span className={`seo-tab-count${issues.length > 50 ? ' is-alert' : ''}`}>
                {adminText(issues.length)}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === 'overview' ? (
        <div className="seo-stack">
          <div className="seo-top3">
            <div className="seo-card seo-score-card">
              <div className="seo-score-card-h">
                <b>{adminText('Overall SEO score')}</b>
              </div>
              <div className="seo-ring-wrap">
                <ScoreRing score={overallScore} />
                <div className="seo-ring-text">
                  <b>{adminText(scoreLabel)}</b>
                  <span>
                    {adminText('Avg checklist')} {adminText(avgScore)} / {adminText(maxScore)}
                    <br />
                    {adminText(summary.noindex || 0)} {adminText('noindex')} ·{' '}
                    {adminText(summary.withOg || 0)} {adminText('with OG')}
                  </span>
                </div>
              </div>
            </div>

            <div className="seo-card">
              <div className="seo-card-h">
                <h3>{adminText('Issues by severity')}</h3>
                <span className="seo-pill red sm nodot">
                  {adminText(severity.total)} {adminText('open')}
                </span>
              </div>
              <div className="seo-sevbar" aria-hidden>
                <i style={{width: `${severity.pct.critical}%`, background: '#A02315'}} />
                <i style={{width: `${severity.pct.high}%`, background: '#E0573F'}} />
                <i style={{width: `${severity.pct.medium}%`, background: '#E9A23B'}} />
                <i style={{width: `${severity.pct.low}%`, background: '#9AA0D9'}} />
              </div>
              <div className="seo-sev-row">
                <i style={{background: '#A02315'}} />
                <div>
                  <b>{adminText('Critical')}</b>
                  <span>{adminText('Missing titles, broken canonicals')}</span>
                </div>
                <em>{adminText(severity.critical)}</em>
              </div>
              <div className="seo-sev-row">
                <i style={{background: '#E0573F'}} />
                <div>
                  <b>{adminText('High')}</b>
                  <span>{adminText('Missing meta descriptions')}</span>
                </div>
                <em>{adminText(severity.high)}</em>
              </div>
              <div className="seo-sev-row">
                <i style={{background: '#E9A23B'}} />
                <div>
                  <b>{adminText('Medium')}</b>
                  <span>{adminText('No OG image, short titles')}</span>
                </div>
                <em>{adminText(severity.medium)}</em>
              </div>
              <div className="seo-sev-row">
                <i style={{background: '#9AA0D9'}} />
                <div>
                  <b>{adminText('Low')}</b>
                  <span>{adminText('Alt text, heading order')}</span>
                </div>
                <em>{adminText(severity.low)}</em>
              </div>
            </div>

            <div className="seo-kpi-grid">
              <div className="seo-card seo-kpi">
                <span className="seo-kico navy">
                  <FileText size={19} />
                </span>
                <div>
                  <div className="seo-kpi-label">{adminText('Pages tracked')}</div>
                  <div className="seo-kpi-value">{adminText(summary.total ?? pageRows.length)}</div>
                  <div className="seo-kpi-foot">{adminText('SEO targets')}</div>
                </div>
              </div>
              <div className="seo-card seo-kpi">
                <span className="seo-kico red">
                  <AlertTriangle size={19} />
                </span>
                <div>
                  <div className="seo-kpi-label">{adminText('Open issues')}</div>
                  <div className="seo-kpi-value">{adminText(summary.issues ?? issues.length)}</div>
                  <div className="seo-kpi-foot">
                    {adminText(summary.withIssues || 0)} {adminText('pages affected')}
                  </div>
                </div>
              </div>
              <div className="seo-card seo-kpi">
                <span className="seo-kico red">
                  <X size={19} />
                </span>
                <div>
                  <div className="seo-kpi-label">{adminText('Missing titles')}</div>
                  <div className="seo-kpi-value">{adminText(summary.missingTitle ?? 0)}</div>
                  <div className="seo-kpi-foot">{adminText('Fix with one click')}</div>
                </div>
              </div>
              <div className="seo-card seo-kpi">
                <span className="seo-kico amber">
                  <ListChecks size={19} />
                </span>
                <div>
                  <div className="seo-kpi-label">{adminText('Avg checklist')}</div>
                  <div className="seo-kpi-value">
                    {adminText(avgScore)}/{adminText(maxScore)}
                  </div>
                  <div className="seo-kpi-foot">
                    {adminText(summary.noindex || 0)} {adminText('noindex')} ·{' '}
                    {adminText(summary.withOg || 0)} {adminText('with OG')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {disallowAll ? (
            <div className="seo-alert is-danger">
              <AlertTriangle size={18} />
              <div>
                <strong>{adminText('Site-wide indexing is disabled')}</strong>
                <p>{adminText('Robots currently disallow all crawlers. Review the Robots tab.')}</p>
              </div>
              <button type="button" className="seo-btn sm" onClick={() => selectTab('robots')}>
                {adminText('Open robots')}
              </button>
            </div>
          ) : null}

          <div className="seo-card seo-table-card">
            <div className="seo-toolbar">
              <label className="seo-search">
                <Search size={16} aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={adminText('Filter pages…')}
                />
              </label>
              {[
                ['all', 'All', filterCounts.all],
                ['missingTitle', 'Missing title', filterCounts.missingTitle],
                ['noOg', 'No OG image', filterCounts.noOg],
                ['needsDescription', 'Needs description', filterCounts.needsDescription],
              ].map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  className={`seo-chip${pageFilter === id ? ' on' : ''}`}
                  onClick={() => setPageFilter(id)}
                >
                  {adminText(label)}
                  <span className="c">{adminText(count)}</span>
                </button>
              ))}
              <span className="seo-toolbar-meta">
                {adminText('Showing')} {adminText(overviewPages.length)} {adminText('of')}{' '}
                {adminText(filteredPages.length)}
              </span>
            </div>
            {!overviewPages.length ? (
              <div className="seo-loading">{adminText('No matching pages')}</div>
            ) : (
              renderPagesTable(overviewPages)
            )}
          </div>
        </div>
      ) : null}

      {tab === 'issues' ? (
        <div className="seo-stack">
          {!issues.length ? (
            <EmptyState
              title={adminText('No SEO issues')}
              description={adminText('All tracked pages pass the current audit checks.')}
            />
          ) : (
            <div className="seo-card" style={{padding: 0, overflow: 'hidden'}}>
              <table className="seo-table">
                <thead>
                  <tr>
                    <th>{adminText('Severity')}</th>
                    <th>{adminText('Page')}</th>
                    <th>{adminText('Locale')}</th>
                    <th>{adminText('Issue')}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue, index) => (
                    <tr
                      key={`${issue.key}-${issue.issue}-${index}`}
                      onClick={() => openEditor(issue.key)}
                    >
                      <td>
                        <StatusBadge
                          status={
                            issue.severity === 'error'
                              ? 'rejected'
                              : issue.severity === 'warn'
                                ? 'review'
                                : 'new'
                          }
                        >
                          {adminText(issue.severity)}
                        </StatusBadge>
                      </td>
                      <td>
                        <div className="seo-pg">
                          <span className="seo-pgi">
                            <FileText size={16} />
                          </span>
                          <div>
                            <b>{adminText(issue.path ? pathLabel(issue.path) : issue.key)}</b>
                            <span>{adminText(issue.type)}</span>
                          </div>
                        </div>
                      </td>
                      <td>{adminText(issue.locale || '—')}</td>
                      <td>{adminText(issue.issue)}</td>
                      <td style={{textAlign: 'end'}}>
                        <button
                          type="button"
                          className="seo-btn sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditor(issue.key);
                          }}
                        >
                          <WandSparkles size={14} />
                          {adminText('Fix')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {tab === 'pages' ? (
        <div className="seo-stack">
          <div className="seo-card seo-table-card">
            <div className="seo-toolbar">
              <label className="seo-search">
                <Search size={16} aria-hidden />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={adminText('Search pages, paths, titles…')}
                  disabled={pagesMode === 'bulk'}
                />
              </label>
              {[
                ['all', 'All', filterCounts.all],
                ['missingTitle', 'Missing title', filterCounts.missingTitle],
                ['noOg', 'No OG image', filterCounts.noOg],
                ['needsDescription', 'Needs description', filterCounts.needsDescription],
              ].map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  className={`seo-chip${pageFilter === id ? ' on' : ''}`}
                  onClick={() => setPageFilter(id)}
                  disabled={pagesMode === 'bulk'}
                >
                  {adminText(label)}
                  <span className="c">{adminText(count)}</span>
                </button>
              ))}
              <div className="seo-toggle" role="group" aria-label={adminText('Pages view')}>
                <button
                  type="button"
                  className={pagesMode === 'table' ? 'is-active' : ''}
                  onClick={() => setPagesMode('table')}
                >
                  {adminText('Table')}
                </button>
                <button
                  type="button"
                  className={pagesMode === 'bulk' ? 'is-active' : ''}
                  onClick={() => setPagesMode('bulk')}
                >
                  {adminText('Bulk edit')}
                </button>
              </div>
              {pagesMode === 'table' ? (
                <span className="seo-toolbar-meta">
                  {adminText(filteredPages.length)} {adminText('of')} {adminText(pageRows.length)}
                </span>
              ) : null}
            </div>

            {pagesMode === 'bulk' ? (
              <div style={{padding: '0 22px 22px'}}>
                <SeoBulkEditor
                  key={pageRows.map((r) => `${r.key}:${r.updatedAt || ''}`).join('|')}
                  rows={pageRows}
                  canWrite={canWrite}
                  onSaved={() => loadAll()}
                />
              </div>
            ) : !filteredPages.length ? (
              <div className="seo-loading">{adminText('No matching pages')}</div>
            ) : (
              renderPagesTable(filteredPages)
            )}
          </div>
        </div>
      ) : null}

      {tab === 'defaults' ? (
        <DefaultsForm
          key={settings.updatedAt || 'seo-defaults'}
          initialSettings={settings}
          canWrite={canWrite}
          onSaved={(next) => setSettings(next)}
        />
      ) : null}

      {tab === 'redirects' ? (
        <div className="cms-stack">
          <div className="cms-actions">
            {canWriteRedirects ? (
              <button
                type="button"
                className="cms-btn"
                onClick={() => setRedirects((prev) => [...prev, newRedirect()])}
              >{adminText("Add redirect")}</button>
            ) : null}
            {canWriteRedirects ? (
              <button
                type="button"
                className="cms-btn-ghost"
                disabled={saving}
                onClick={() => saveRedirectsList(redirects)}
              >
                {adminText(saving ? 'Saving…' : 'Save redirects')}
              </button>
            ) : null}
          </div>

          {!redirects.length ? (
            <EmptyState
              title={adminText("No redirects yet")}
              description={adminText("Add 301/302 rules for moved URLs.")}
              actions={
                canWriteRedirects ? (
                  <button
                    type="button"
                    className="cms-btn"
                    onClick={() => setRedirects([newRedirect()])}
                  >{adminText("Add first redirect")}</button>
                ) : null
              }
            />
          ) : (
            <div className="cms-card" style={{padding: 0, overflow: 'hidden'}}>
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>{adminText("From")}</th>
                    <th>{adminText("To")}</th>
                    <th>{adminText("Code")}</th>
                    <th>{adminText("Enabled")}</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {redirects.map((item, index) => (
                    <tr key={item.id || `${item.from}-${index}`}>
                      <td>
                        <input
                          value={item.from || ''}
                          disabled={!canWriteRedirects || saving}
                          placeholder={adminText("/old-path")}
                          onChange={(e) => {
                            const value = e.target.value;
                            setRedirects((prev) =>
                              prev.map((row, i) => (i === index ? {...row, from: value} : row)),
                            );
                          }}
                        />
                      </td>
                      <td>
                        <input
                          value={item.to || ''}
                          disabled={!canWriteRedirects || saving}
                          placeholder={adminText("/new-path")}
                          onChange={(e) => {
                            const value = e.target.value;
                            setRedirects((prev) =>
                              prev.map((row, i) => (i === index ? {...row, to: value} : row)),
                            );
                          }}
                        />
                      </td>
                      <td>
                        <select
                          value={item.statusCode || 301}
                          disabled={!canWriteRedirects || saving}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            setRedirects((prev) =>
                              prev.map((row, i) =>
                                i === index ? {...row, statusCode: value} : row,
                              ),
                            );
                          }}
                        >
                          <option value={301}>301</option>
                          <option value={302}>302</option>
                          <option value={307}>307</option>
                          <option value={308}>308</option>
                        </select>
                      </td>
                      <td>
                        <label className="cms-check">
                          <input
                            type="checkbox"
                            checked={item.enabled !== false}
                            disabled={!canWriteRedirects || saving}
                            onChange={(e) => {
                              const value = e.target.checked;
                              setRedirects((prev) =>
                                prev.map((row, i) =>
                                  i === index ? {...row, enabled: value} : row,
                                ),
                              );
                            }}
                          />
                        </label>
                      </td>
                      <td>
                        {canWriteRedirects ? (
                          <button
                            type="button"
                            className="cms-btn-danger"
                            disabled={saving}
                            onClick={() =>
                              setRedirects((prev) => prev.filter((_, i) => i !== index))
                            }
                          >{adminText("Remove")}</button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {tab === 'sitemap' ? (
        <div className="seo-stack">
          <div className="seo-kpi-grid" style={{gridTemplateColumns: 'repeat(4, minmax(0, 1fr))'}}>
            <div className="seo-card seo-kpi">
              <span className="seo-kico navy">
                <FileText size={19} />
              </span>
              <div>
                <div className="seo-kpi-label">{adminText('Included')}</div>
                <div className="seo-kpi-value">{adminText(sitemapIncluded)}</div>
                <div className="seo-kpi-foot">{adminText('sitemapInclude = true')}</div>
              </div>
            </div>
            <div className="seo-card seo-kpi">
              <span className="seo-kico red">
                <X size={19} />
              </span>
              <div>
                <div className="seo-kpi-label">{adminText('Excluded')}</div>
                <div className="seo-kpi-value">{adminText(sitemapExcluded)}</div>
                <div className="seo-kpi-foot">{adminText('opted out of sitemap')}</div>
              </div>
            </div>
            <div className="seo-card seo-kpi">
              <span className="seo-kico amber">
                <ListChecks size={19} />
              </span>
              <div>
                <div className="seo-kpi-label">{adminText('Locales')}</div>
                <div className="seo-kpi-value">2</div>
                <div className="seo-kpi-foot">{adminText('en · ar')}</div>
              </div>
            </div>
            <a className="seo-card seo-kpi" href="/sitemap.xml" target="_blank" rel="noreferrer">
              <span className="seo-kico navy">
                <Search size={19} />
              </span>
              <div>
                <div className="seo-kpi-label">{adminText('Public file')}</div>
                <div className="seo-kpi-value" style={{fontSize: 18}}>
                  {adminText('/sitemap.xml')}
                </div>
                <div className="seo-kpi-foot">{adminText('Open in new tab')}</div>
              </div>
            </a>
          </div>
          <div className="seo-card" style={{padding: 22}}>
            <p style={{margin: 0, color: 'var(--cms-muted)'}}>
              {adminText('The live sitemap is generated from public routes. Per-page')}{' '}
              <code>sitemapInclude</code> {adminText('flags are managed in the page SEO editor.')}
            </p>
          </div>
        </div>
      ) : null}

      {tab === 'robots' ? (
        <div className="seo-stack">
          {disallowAll ? (
            <div className="seo-alert is-danger">
              <AlertTriangle size={18} />
              <div>
                <strong>{adminText('Disallow all is active')}</strong>
                <p>
                  {adminText('Global')} <code>robotsIndex</code> {adminText('is false — crawlers receive')}{' '}
                  <code>Disallow: /</code>.
                </p>
              </div>
            </div>
          ) : (
            <div className="seo-alert is-ok">
              <div>
                <strong>{adminText('Indexing allowed')}</strong>
                <p>
                  {adminText('Public pages may be crawled; /admin and /api/admin remain disallowed.')}
                </p>
              </div>
            </div>
          )}

          <div className="seo-card" style={{padding: 22}}>
            <h2 className="cms-dash-section-title" style={{marginTop: 0}}>
              {adminText('Effective robots rules')}
            </h2>
            <pre className="seo-robots-pre">
              {disallowAll
                ? `User-agent: *\nDisallow: /\n\nSitemap: ${(settings.canonicalBase || 'https://www.asasengg.ae').replace(/\/$/, '')}/sitemap.xml`
                : `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${(settings.canonicalBase || 'https://www.asasengg.ae').replace(/\/$/, '')}/sitemap.xml`}
            </pre>
            <div className="seo-head-actions" style={{marginTop: 16, marginInlineStart: 0}}>
              <button type="button" className="seo-btn" onClick={() => selectTab('defaults')}>
                {adminText('Edit global robots toggles')}
              </button>
              <Link href="/robots.txt" className="seo-btn" target="_blank">
                {adminText('Open /robots.txt')}
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {selectedKey && draft ? (
        <div
          className="cms-drawer-backdrop"
          role="presentation"
          onClick={() => !saving && closeEditor()}
        >
          <aside
            className="cms-drawer cms-seo-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={adminText("Edit page SEO")}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="cms-drawer-head">
              <div>
                <p className="cms-drawer-kicker">{adminText("Page SEO")}</p>
                <h2>{adminText(draft.labelEn || draft.key)}</h2>
                <p style={{margin: '4px 0 0', color: 'var(--cms-muted)', fontSize: 13}}>
                  {adminText(pathLabel(draft.path))}
                </p>
              </div>
              <AdminCloseButton onClick={closeEditor} disabled={saving} />
            </header>
            <div className="cms-drawer-body">
              <SeoPanel
                value={draft}
                onChange={setDraft}
                canWrite={canWrite}
                path={draft.path}
                fallbackTitle={settings.defaultTitleEn || ''}
                fallbackDescription={settings.defaultDescriptionEn || ''}
              />
              {canWrite ? (
                <div className="cms-drawer-foot">
                  <button type="button" className="cms-btn" onClick={saveDraft} disabled={saving}>
                    {adminText(saving ? 'Saving…' : 'Save')}
                  </button>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
