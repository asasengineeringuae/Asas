'use client';

import {useMemo, useState} from 'react';
import TableDataBar, {uniqueFilterOptions} from '@/components/admin/ui/TableDataBar';
import EmptyState from '@/components/admin/ui/EmptyState';
import {FormButton} from '@/components/admin/ui/form/FormControls';
import {adminText} from '@/lib/admin/translate';

export default function ClientDataTable({
  columns,
  rows,
  filename,
  title,
  filterKey,
  searchKeys,
  renderCell,
  canImport = false,
  onImport,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'No rows match this view.',
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const keys = searchKeys || columns.map((c) => c.key);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filterKey && filter && String(row[filterKey] || '') !== String(filter)) return false;
      if (!q) return true;
      return keys.some((key) => String(row[key] ?? '').toLowerCase().includes(q));
    });
  }, [rows, query, filter, filterKey, keys]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize) || 1);
  const currentPage = Math.min(page, pageCount);
  const paged = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return visible.slice(start, start + pageSize);
  }, [visible, currentPage, pageSize]);
  const showingFrom = visible.length ? (currentPage - 1) * pageSize + 1 : 0;
  const showingTo = Math.min(visible.length, currentPage * pageSize);

  return (
    <div className="adm-card p3-collection">
      <div className="adm-list-toolbar">
        <TableDataBar
          query={query}
          onQuery={(value) => {
            setQuery(value);
            setPage(1);
          }}
          filter={filterKey ? filter : undefined}
          onFilter={
            filterKey
              ? (value) => {
                  setFilter(value);
                  setPage(1);
                }
              : undefined
          }
          filterOptions={filterKey ? uniqueFilterOptions(rows, filterKey) : []}
          columns={columns}
          rows={visible}
          filename={filename}
          title={title}
          canImport={canImport}
          onImport={onImport}
        />
      </div>

      {!visible.length ? (
        <EmptyState title={emptyTitle} description={query ? 'No results' : emptyDescription} />
      ) : (
        <>
          <div className="erp-table-scroll cms-table-wrap">
            <table className="erp-table adm-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key}>{adminText(col.label)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((row, index) => (
                  <tr key={row.id || index}>
                    {columns.map((col) => (
                      <td key={col.key}>
                        {renderCell ? renderCell(row, col) : adminText(row[col.key] ?? '—')}
                      </td>
                    ))}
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
