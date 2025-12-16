import React, { useState } from 'react';
import { GlassCard, Button, Input } from '../components/GlassUI';
import { ActivityLog } from '../types';
import { Download, Calendar, Search, Terminal, Filter, MoreHorizontal } from 'lucide-react';

const MOCK_LOGS: ActivityLog[] = [
  { id: '1', action: 'USER_CREATED', user: 'admin', timestamp: '14:30:22', severity: 'low', details: 'Created user [uid:8922] with role: standard' },
  { id: '2', action: 'ROLE_MODIF', user: 'root', timestamp: '12:15:10', severity: 'medium', details: 'Elevated permissions for group "Editors"' },
  { id: '3', action: 'AUTH_FAIL', user: '192.168.1.5', timestamp: '09:42:01', severity: 'high', details: '5 consecutive failed attempts. IP flagged.' },
  { id: '4', action: 'SYS_UPDATE', user: 'deploy_bot', timestamp: '23:00:00', severity: 'low', details: 'Patch v2.1.0 applied successfully' },
  { id: '5', action: 'DATA_EXPORT', user: 'sarah.c', timestamp: '16:20:55', severity: 'medium', details: 'Bulk export: users_table.csv' },
  { id: '6', action: 'API_REVOKE', user: 'admin', timestamp: '15:10:33', severity: 'high', details: 'Revoked leaked API key: sk_live_...992' },
  { id: '7', action: 'ACC_GRANT', user: 'root', timestamp: '14:05:00', severity: 'low', details: 'Granted READ access to uid:102 for /logs' },
  { id: '8', action: 'DB_BACKUP', user: 'cron', timestamp: '04:00:00', severity: 'low', details: 'Snapshot taken: snap-09213' },
  { id: '9', action: 'CONFIG_CHG', user: 'admin', timestamp: '03:15:00', severity: 'medium', details: 'Updated NGINX proxy buffers' },
  { id: '10', action: 'SVC_RESTART', user: 'system', timestamp: '03:15:05', severity: 'medium', details: 'Service restart: web-worker-01' },
];

export const ActivityPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = MOCK_LOGS.filter(log =>
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-2 animate-fade-in pb-4 h-[calc(100vh-60px)] flex flex-col">
       <div className="flex justify-between items-center px-1">
        <div>
           <h2 className="text-base font-bold text-white tracking-tight">System Logs</h2>
        </div>
        <div className="flex gap-2">
           <Button variant="secondary" size="xs" icon={Calendar}>Range</Button>
           <Button variant="outline" size="xs" icon={Download}>Export</Button>
        </div>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
             <Input
                icon={Search}
                placeholder="grep logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="font-mono text-xs bg-black/40"
            />
        </div>
      </div>

      <GlassCard className="flex-1 overflow-hidden p-0 bg-black/40 border-white/10 flex flex-col rounded-2xl">
        {/* Terminal Header */}
        <div className="flex items-center px-4 py-2 border-b border-white/5 bg-white/5">
            <Terminal size={10} className="text-[var(--accent-color)] mr-2" />
            <div className="grid grid-cols-12 gap-2 w-full text-[9px] font-bold text-gray-500 uppercase font-mono tracking-wider">
                <div className="col-span-1">Time</div>
                <div className="col-span-1">Lvl</div>
                <div className="col-span-2">Action</div>
                <div className="col-span-2">User</div>
                <div className="col-span-6">Details</div>
            </div>
        </div>

        {/* Dense List */}
        <div className="overflow-y-auto flex-1 p-0">
            {filteredLogs.length > 0 ? (
                <div className="divide-y divide-white/5">
                    {filteredLogs.map((log) => (
                        <div key={log.id} className="grid grid-cols-12 gap-2 px-4 py-1.5 hover:bg-white/5 transition-colors text-[10px] font-mono group cursor-default items-center">
                            <div className="col-span-1 text-gray-500">{log.timestamp}</div>
                            <div className="col-span-1">
                                <span className={`
                                    ${log.severity === 'high' ? 'text-red-400 font-bold' :
                                      log.severity === 'medium' ? 'text-amber-400' : 'text-gray-600'}
                                `}>
                                    {log.severity.toUpperCase().slice(0,1)}
                                </span>
                            </div>
                            <div className="col-span-2 text-gray-300 group-hover:text-white transition-colors">{log.action}</div>
                            <div className="col-span-2 text-gray-500">{log.user}</div>
                            <div className="col-span-6 text-gray-500 truncate group-hover:text-[var(--accent-color)] transition-colors">{log.details}</div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-gray-700 font-mono text-xs gap-2">
                    <Terminal size={24} strokeWidth={1} />
                    <span>No logs found in buffer</span>
                </div>
            )}
        </div>

        {/* Footer Stats */}
        <div className="px-4 py-1.5 border-t border-white/5 bg-white/5 flex justify-between items-center text-[9px] text-gray-600 font-mono">
            <span>Buffer: {filteredLogs.length} records</span>
            <span className="flex items-center gap-1"><div className="w-1 h-1 rounded-full bg-emerald-500"></div> Stream Active</span>
        </div>
      </GlassCard>
    </div>
  );
};