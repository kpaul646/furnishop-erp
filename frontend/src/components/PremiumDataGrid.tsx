import { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown, Search, Download, Plus, Trash2, CheckSquare, Square, FileText, FileSpreadsheet, FileJson } from 'lucide-react';
import { exportToCSV, exportToExcel, exportToJSON } from '../utils/exportUtils';

export default function PremiumDataGrid({ columns, data, onAdd, title, onBulkDelete }: any) {
  const [sortConfig, setSortConfig] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
    if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredData = sortedData.filter(row =>
    Object.values(row).some(value =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const totalPages = Math.ceil(filteredData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

  const handleSort = (key: string) => {
    setSortConfig((prev: any) => {
      if (prev?.key === key) {
        return prev.direction === 'asc' ? { key, direction: 'desc' } : null;
      }
      return { key, direction: 'asc' };
    });
  };

  return (
    <div className="card-3d overflow-hidden w-full">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 gap-3 border-b border-slate-200">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">{title || 'Records'}</h3>
          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full">
            {filteredData.length}
          </span>
          {selectedRows.size > 0 && (
            <button
              onClick={() => onBulkDelete?.(Array.from(selectedRows))}
              className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 text-xs font-semibold rounded-full hover:bg-red-100"
            >
              <Trash2 size={12} /> {selectedRows.size}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 sm:flex-none">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={isMobile ? "Search" : "Search..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48 bg-white"
            />
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition"
            >
              <Download size={14} /> {!isMobile && "Export"}
            </button>
            {showExportMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <button onClick={() => { exportToCSV(title, columns, filteredData); setShowExportMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-50 text-left text-sm">
                    <FileText size={14} className="text-blue-600" /> CSV
                  </button>
                  <button onClick={() => { exportToExcel(title, columns, filteredData); setShowExportMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-50 text-left text-sm">
                    <FileSpreadsheet size={14} className="text-green-600" /> Excel
                  </button>
                  <button onClick={() => { exportToJSON(title, filteredData); setShowExportMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-50 text-left text-sm">
                    <FileJson size={14} className="text-purple-600" /> JSON
                  </button>
                </div>
              </>
            )}
          </div>

          {onAdd && (
            <button onClick={onAdd} className="btn-premium flex items-center gap-1.5 px-3 py-1.5 text-sm">
              <Plus size={14} /> {!isMobile && "New"}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="table-responsive">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-3 py-2.5 w-8">
                <button onClick={() => setSelectedRows(prev => prev.size === paginatedData.length ? new Set() : new Set(paginatedData.map((r: any) => r.id)))} className="text-slate-400 hover:text-blue-600">
                  {selectedRows.size > 0 ? <CheckSquare size={14} className="text-blue-600" /> : <Square size={14} />}
                </button>
              </th>
              {columns.map((col: any) => (
                <th key={col.key} onClick={() => col.sortable !== false && handleSort(col.key)} className="px-3 py-2.5 text-left text-xs font-bold text-slate-600 uppercase tracking-wider cursor-pointer select-none hover:text-blue-600">
                  <div className="flex items-center gap-1">
                    {col.label}
                    {sortConfig?.key === col.key && (sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-12 text-center text-slate-500 text-sm">
                  No records found
                </td>
              </tr>
            ) : (
              paginatedData.map((row: any, index: number) => (
                <tr key={row.id || index} className="border-b border-slate-100 hover:bg-blue-50/30 transition">
                  <td className="px-3 py-2.5 w-8">
                    <button onClick={() => setSelectedRows(prev => { const next = new Set(prev); next.has(row.id) ? next.delete(row.id) : next.add(row.id); return next; })} className="text-slate-400 hover:text-blue-600">
                      {selectedRows.has(row.id) ? <CheckSquare size={14} className="text-blue-600" /> : <Square size={14} />}
                    </button>
                  </td>
                  {columns.map((col: any) => (
                    <td key={col.key} className="px-3 py-2.5 text-sm text-slate-700">
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-3 border-t border-slate-200 bg-slate-50 text-xs">
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }} className="border border-slate-300 rounded px-2 py-1 bg-white">
            {[10, 20, 50, 100].map(s => <option key={s} value={s}>{s}/page</option>)}
          </select>
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-2 py-1 border border-slate-300 rounded disabled:opacity-50">Prev</button>
            <span>{currentPage}/{totalPages}</span>
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-2 py-1 border border-slate-300 rounded disabled:opacity-50">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
