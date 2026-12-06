'use client';

import {useRef, useState} from 'react';
import {FileSpreadsheet, FileText, ListFilter, Printer, Search, Upload} from 'lucide-react';
import {adminText} from '@/lib/admin/translate';
import {
  datedExportName,
  downloadCsv,
  downloadExcel,
  downloadPdf,
  mapImportedRows,
  parseTableFile,
  printTable,
} from '@/lib/admin/table-io';

export default function TableDataBar({
  query,
  onQuery,
  searchPlaceholder = 'Search…',
  filter,
  onFilter,
  filterLabel = 'All',
  filterOptions = [],
  columns = [],
  rows = [],
  filename = 'export',
  title = 'Export',
  canImport = false,
  onImport,
  extra = null,
}) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const exportColumns = columns.filter((column) => column.key !== 'password');

  async function exportExcel() {
    setError('');
    setBusy('excel');
    try {
      await downloadExcel(datedExportName(filename, 'xlsx'), exportColumns, rows);
    } catch (err) {
      setError(err.message || 'Excel export failed');
    } finally {
      setBusy('');
    }
  }

  async function exportCsv() {
    setError('');
    setBusy('csv');
    try {
      downloadCsv(datedExportName(filename, 'csv'), exportColumns, rows);
    } catch (err) {
      setError(err.message || 'CSV export failed');
    } finally {
      setBusy('');
    }
  }

  async function exportPdf() {
    setError('');
    setBusy('pdf');
    try {
      await downloadPdf(datedExportName(filename, 'pdf'), title, exportColumns, rows);
    } catch (err) {
      setError(err.message || 'PDF export failed');
    } finally {
      setBusy('');
    }
  }

  function exportPrint() {
    setError('');
    try {
      printTable(title, exportColumns, rows);
    } catch (err) {
      setError(err.message || 'Print failed');
    }
  }

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onImport) return;
    setError('');
    setBusy('import');
    try {
      const raw = await parseTableFile(file);
      const mapped = mapImportedRows(raw, columns).filter((row) =>
        Object.values(row).some((value) => String(value || '').trim()),
      );
      if (!mapped.length) throw new Error('No matching columns found in the file.');
      await onImport(mapped);
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="table-data-bar">
      <div className="table-data-bar-tools">
        {onQuery ? (
          <label className="table-data-search">
            <span className="table-data-search-icon" aria-hidden="true">
              <Search size={16} strokeWidth={2} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder={adminText(searchPlaceholder)}
              aria-label={adminText('Search')}
            />
          </label>
        ) : null}
        {onFilter ? (
          <label className="table-data-filter">
            <ListFilter size={15} />
            <select aria-label={adminText('Filter')} value={filter} onChange={(e) => onFilter(e.target.value)}>
              <option value="">{adminText(filterLabel)}</option>
              {filterOptions.map((opt) => (
                <option key={String(opt.value)} value={opt.value}>
                  {adminText(opt.label)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <div className="table-data-bar-actions">
        <button type="button" className="table-data-btn table-data-btn-excel" disabled={busy === 'excel'} onClick={exportExcel}>
          <FileSpreadsheet size={15} />
          {adminText(busy === 'excel' ? 'Preparing…' : 'Excel')}
        </button>
        <button
          type="button"
          className="table-data-btn table-data-btn-csv"
          disabled={busy === 'csv'}
          onClick={exportCsv}
        >
          <FileText size={15} />
          {adminText(busy === 'csv' ? 'Preparing…' : 'CSV')}
        </button>
        <button
          type="button"
          className="table-data-btn table-data-btn-pdf"
          disabled={busy === 'pdf'}
          onClick={exportPdf}
        >
          <FileText size={15} />
          {adminText(busy === 'pdf' ? 'Preparing…' : 'PDF')}
        </button>
        <button type="button" className="table-data-btn table-data-btn-print" onClick={exportPrint}>
          <Printer size={15} />
          {adminText('Print')}
        </button>
        {canImport && onImport ? (
          <>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,text/csv" hidden onChange={onFile} />
            <button
              type="button"
              className="table-data-btn table-data-btn-import"
              disabled={busy === 'import'}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={15} />
              {adminText(busy === 'import' ? 'Importing…' : 'Import')}
            </button>
          </>
        ) : null}
        {extra}
      </div>
      {error ? (
        <p className="adm-error" role="alert">
          {adminText(error)}
        </p>
      ) : null}
    </div>
  );
}

export function uniqueFilterOptions(items, key) {
  return [...new Set(items.map((item) => item?.[key]).filter((value) => value != null && value !== ''))]
    .sort()
    .map((value) => ({value, label: String(value)}));
}
