import React, { useState } from 'react';
import { Search, Filter, Download, AlertCircle, CheckCircle, User, ShieldAlert } from 'lucide-react';

const mockAudits = [
  { id: 1, action: 'LOGIN_SUCCESS', actor: 'alice@example.com', ip: '192.168.1.1', timestamp: '2023-10-27 10:00:00', status: 'success' },
  { id: 2, action: 'PLAN_UPGRADE', actor: 'bob@example.com', ip: '10.0.0.5', timestamp: '2023-10-27 11:30:00', status: 'success' },
  { id: 3, action: 'DELETE_PROJECT', actor: 'charlie@admin.com', ip: '172.16.0.1', timestamp: '2023-10-27 14:15:00', status: 'warning' },
  { id: 4, action: 'LOGIN_FAILED', actor: 'mallory@bad.com', ip: '45.32.11.9', timestamp: '2023-10-27 15:00:00', status: 'error' },
];

export const AuditLogViewer = () => {
  const [search, setSearch] = useState('');

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'success': return <CheckCircle size={16} className="text-green-500" />;
      case 'warning': return <AlertCircle size={16} className="text-yellow-500" />;
      case 'error': return <ShieldAlert size={16} className="text-red-500" />;
      default: return <CheckCircle size={16} className="text-zinc-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-12 text-zinc-900 dark:text-zinc-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">Track security and sensitive actions across your organization.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm">
            <Download size={16} /> <span className="text-sm font-medium">Export CSV</span>
          </button>
        </div>

        <div className="bg-white dark:bg-black rounded-3xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
          {/* Filters Toolbar */}
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex gap-3 bg-zinc-50/50 dark:bg-zinc-900/20">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 text-zinc-400" size={16} />
              <input
                type="text"
                placeholder="Search by actor, action, or IP..."
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm font-medium transition-colors">
              <Filter size={16} /> Filters
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 dark:text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4 w-16">Status</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Actor</th>
                  <th className="px-6 py-4">IP Address</th>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {mockAudits.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors group">
                    <td className="px-6 py-4">
                      {getStatusIcon(log.status)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User size={14} className="text-zinc-400" />
                        <span className="text-zinc-600 dark:text-zinc-300">{log.actor}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 font-mono text-xs">{log.ip}</td>
                    <td className="px-6 py-4 text-zinc-500">{log.timestamp}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-blue-600 dark:text-blue-400 hover:underline font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center text-xs text-zinc-500">
            <span>Showing 1-4 of 124 events</span>
            <div className="flex gap-2">
              <button className="px-3 py-1 border border-zinc-200 dark:border-zinc-700 rounded hover:bg-zinc-50 dark:hover:bg-zinc-800">Previous</button>
              <button className="px-3 py-1 border border-zinc-200 dark:border-zinc-700 rounded hover:bg-zinc-50 dark:hover:bg-zinc-800">Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
