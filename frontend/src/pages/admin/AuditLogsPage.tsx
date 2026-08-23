import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { Shield, Search, Download, Clock, User, Activity } from 'lucide-react';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: auditData, isLoading } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn: async () => {
      const res = await api.get('/user/audit-logs?page=' + page + '&limit=50');
      return res.data.data || {};
    }
  });

  const logs = auditData?.logs || [];
  const total = auditData?.total || 0;
  const totalPages = Math.ceil(total / 50);

  const filteredLogs = logs.filter((log: any) => {
    const searchStr = (log.action + ' ' + log.entity + ' ' + log.email).toLowerCase();
    return searchStr.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Audit Logs
          </h1>
          <p className="text-slate-600 mt-1">Track all system activities and changes</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 transition">
          <Download size={16} /> Export Logs
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search logs by user, action, or entity..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Logs Table */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="loading-spinner" />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">Action</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">Entity</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">IP Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log: any) => (
                <tr key={log.id} className="border-t border-slate-100 hover:bg-slate-50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-full bg-blue-50">
                        <User size={14} className="text-blue-600" />
                      </div>
                      <span className="text-sm text-slate-700">{log.email || 'System'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    <div className="flex items-center gap-2">
                      <Activity size={14} className="text-slate-400" />
                      {log.entity || '—'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{log.ip_address || '—'}</td>
                  <td className="px-4 py-3 text-sm text-slate-500 flex items-center gap-1">
                    <Clock size={12} />
                    {log.created_at ? new Date(log.created_at).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center">
                    <Shield size={48} className="text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">No audit logs found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-50 transition"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 text-sm border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-50 transition"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
