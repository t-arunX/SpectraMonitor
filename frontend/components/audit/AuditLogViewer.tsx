import React, { useState } from 'react';
import { Search, Filter, Download } from 'lucide-react';

const mockAudits = [
  { id: 1, action: 'LOGIN_SUCCESS', actor: 'alice@example.com', ip: '192.168.1.1', timestamp: '2023-10-27 10:00:00' },
  { id: 2, action: 'PLAN_UPGRADE', actor: 'bob@example.com', ip: '10.0.0.5', timestamp: '2023-10-27 11:30:00' },
  { id: 3, action: 'DELETE_PROJECT', actor: 'charlie@admin.com', ip: '172.16.0.1', timestamp: '2023-10-27 14:15:00' },
];

export const AuditLogViewer = () => {
  const [search, setSearch] = useState('');

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded hover:bg-gray-200">
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-gray-200 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by actor, action, or IP..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50">
            <Filter size={16} /> Filters
          </button>
        </div>

        {/* Table */}
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-600 text-sm">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Action</th>
              <th className="p-4">Actor</th>
              <th className="p-4">IP Address</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {mockAudits.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="p-4 text-gray-600">{log.timestamp}</td>
                <td className="p-4 font-mono text-sm font-semibold">{log.action}</td>
                <td className="p-4">{log.actor}</td>
                <td className="p-4 text-gray-500">{log.ip}</td>
                <td className="p-4 text-blue-600 hover:underline cursor-pointer">View</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
