import { useState } from 'react';
import { ChevronUp, ChevronDown, Search, Download, Plus } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
}

interface D365DataGridProps {
  columns: Column[];
  data: any[];
  onAdd?: () => void;
  onExport?: () => void;
  title?: string;
}

export default function D365DataGrid({ columns, data, onAdd, onExport, title }: D365DataGridProps) {
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Sort
  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
    if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Filter
  const filteredData = sortedData.filter(row =>
    Object.values(row).some(value =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Paginate
  const totalPages = Math.ceil(filteredData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  const handleSort = (key: string) => {
    setSortConfig(prev => {
      if (prev?.key === key) {
        return prev.direction === 'asc' ? { key, direction: 'desc' } : null;
      }
      return { key, direction: 'asc' };
    });
  };

  return (
    <div className="d365-card">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-[#E1DFDD]">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-[#323130] text-sm">{title || 'Records'}</h3>
          <span className="text-xs text-[#605E5C]">{filteredData.length} records</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#605E5C]" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 pr-3 py-1.5 text-xs border border-[#8A8886] rounded focus:outline-none focus:border-[#0078D4]"
            />
          </div>
          {onExport && (
            <button onClick={onExport} className="command-button">
              <Download size={14} /> Export
            </button>
          )}
          {onAdd && (
            <button onClick={onAdd} className="command-button primary">
              <Plus size={14} /> New
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              {columns.map(col => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD] cursor-pointer select-none hover:bg-[#E1DFDD]"
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {sortConfig?.key === col.key && (
                      sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-8 text-center text-sm text-[#605E5C]">
                  No records found. Click "New" to create one.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, index) => (
                <tr key={row.id || index} className="hover:bg-[#EFF6FC] transition">
                  {columns.map(col => (
                    <td key={col.key} className="px-3 py-2 text-sm border-b border-[#F3F2F1]">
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
        <div className="flex items-center justify-between p-3 border-t border-[#E1DFDD]">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#605E5C]">Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
              className="border border-[#8A8886] rounded px-1 py-0.5 text-xs"
            >
              {[10, 20, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2 py-1 text-xs border border-[#8A8886] rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-xs">{currentPage} / {totalPages}</span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2 py-1 text-xs border border-[#8A8886] rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
