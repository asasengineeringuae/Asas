'use client';

import {useMemo, useState} from 'react';
import Link from 'next/link';
import {adminText} from '@/lib/admin/translate';
import TableDataBar, {uniqueFilterOptions} from '@/components/admin/ui/TableDataBar';
import EmptyState from '@/components/admin/ui/EmptyState';
import {FormButton} from '@/components/admin/ui/form/FormControls';
import {datedExportName, downloadExcel} from '@/lib/admin/table-io';
import {useToast} from '@/components/admin/ui/ToastProvider';

export default function TeamMembersTable({members}) {
  const {toast} = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selected, setSelected] = useState(() => new Set());
  const columns = [
    {key: 'name_en', label: 'Name'},
    {key: 'slug', label: 'Slug'},
    {key: 'job_title_en', label: 'Title'},
    {key: 'display_order', label: 'Order'},
    {key: 'status', label: 'Status'},
  ];
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((member) => {
      if (filter && member.status !== filter) return false;
      if (!q) return true;
      return [member.name_en, member.slug, member.job_title_en].join(' ').toLowerCase().includes(q);
    });
  }, [members, query, filter]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize) || 1);
  const currentPage = Math.min(page, pageCount);
  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return visible.slice(start, start + pageSize);
  }, [visible, currentPage, pageSize]);
  const showingFrom = visible.length ? (currentPage - 1) * pageSize + 1 : 0;
  const showingTo = Math.min(visible.length, currentPage * pageSize);
  const allPageSelected =
    paged.length > 0 && paged.every((member) => selected.has(member.id));
  const somePageSelected =
    paged.some((member) => selected.has(member.id)) && !allPageSelected;

  function toggleSelect(id, checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectPage(checked) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const member of paged) {
        if (checked) next.add(member.id);
        else next.delete(member.id);
      }
      return next;
    });
  }

  async function exportSelected() {
    const rows = members.filter((member) => selected.has(member.id));
    if (!rows.length) return;
    await downloadExcel(datedExportName('team-selected', 'xlsx'), columns, rows);
    toast({title: 'Export ready', variant: 'success'});
  }

  return (
    <div className="adm-card p3-collection">
      <div className="adm-list-toolbar">
        <TableDataBar
          query={query}
          onQuery={(value) => {
            setQuery(value);
            setPage(1);
          }}
          filter={filter}
          onFilter={(value) => {
            setFilter(value);
            setPage(1);
          }}
          filterLabel="All statuses"
          filterOptions={uniqueFilterOptions(members, 'status')}
          columns={columns}
          rows={visible}
          filename="team"
          title="Team"
        />
      </div>

      {selected.size ? (
        <div className="dt-bulk" role="status">
          <b>
            {adminText(selected.size)} {adminText('selected')}
          </b>
          <FormButton size="sm" variant="ghost" onClick={exportSelected}>
            {adminText('Export selected')}
          </FormButton>
          <FormButton size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
            {adminText('Clear selection')}
          </FormButton>
        </div>
      ) : null}

      {!visible.length ? (
        <EmptyState
          title={query ? 'No results' : 'No team members yet'}
          description={query ? 'Try a different search term.' : 'Add the first leadership profile.'}
        />
      ) : (
        <>
          <div className="cms-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th style={{width: 42}}>
                    <input
                      className="dt-check"
                      type="checkbox"
                      checked={allPageSelected}
                      ref={(node) => {
                        if (node) node.indeterminate = somePageSelected;
                      }}
                      onChange={(e) => toggleSelectPage(e.target.checked)}
                      aria-label={adminText('Select all on this page')}
                    />
                  </th>
                  <th>{adminText('Photo')}</th>
                  <th>{adminText('Name')}</th>
                  <th>{adminText('Title')}</th>
                  <th>{adminText('Order')}</th>
                  <th>{adminText('Flags')}</th>
                  <th>{adminText('Status')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {paged.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <input
                        className="dt-check"
                        type="checkbox"
                        checked={selected.has(member.id)}
                        onChange={(e) => toggleSelect(member.id, e.target.checked)}
                        aria-label={adminText(`Select ${member.name_en || member.id}`)}
                      />
                    </td>
                    <td>
                      {member.profile_image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="adm-thumb" src={member.profile_image} alt="" />
                      ) : (
                        <div className="adm-thumb" />
                      )}
                    </td>
                    <td>
                      <strong>{member.name_en}</strong>
                      <div style={{color: 'var(--cms-muted)', fontSize: 12}}>{member.slug}</div>
                    </td>
                    <td>{member.job_title_en}</td>
                    <td>{member.display_order}</td>
                    <td>
                      {adminText(
                        [member.leadership ? 'Leadership' : null, member.featured ? 'Featured' : null]
                          .filter(Boolean)
                          .join(' · ') || '—',
                      )}
                    </td>
                    <td>
                      <span className={`adm-badge ${member.status}`}>{adminText(member.status)}</span>
                    </td>
                    <td>
                      <Link className="fk-btn ghost sm" href={`/admin/team/${member.id}`}>
                        {adminText('Edit')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="dt-pager">
            <span>
              {adminText('Showing')} {adminText(showingFrom)}–{adminText(showingTo)} {adminText('of')}{' '}
              {adminText(visible.length)}
            </span>
            <label>
              {adminText('Rows')}{' '}
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value) || 25);
                  setPage(1);
                }}
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
            <span className="spacer" />
            <FormButton
              size="sm"
              variant="ghost"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {adminText('Previous')}
            </FormButton>
            <span>
              {adminText(currentPage)} / {adminText(pageCount)}
            </span>
            <FormButton
              size="sm"
              variant="ghost"
              disabled={currentPage >= pageCount}
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            >
              {adminText('Next')}
            </FormButton>
          </div>
        </>
      )}
    </div>
  );
}
