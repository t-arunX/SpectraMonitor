import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Search, Download, Trash2, Filter, AlertCircle, Info, Bug } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { config } from '../../src/config';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  metadata?: any;
}

const LiveLogViewer: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const socketRef = useRef<Socket | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    socketRef.current = io(config.SOCKET_URL);

    socketRef.current.on('log_entry', (newLog: LogEntry) => {
      if (isPlaying) {
        setLogs(prev => [...prev.slice(-999), newLog]); // Keep last 1000 logs
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isPlaying]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = filterLevel === 'ALL' || log.level === filterLevel;
    return matchesSearch && matchesLevel;
  });

  const getLevelStyles = (level: string) => {
    switch (level) {
      case 'ERROR': return { color: 'text-red-500', icon: <AlertCircle size={14} className="text-red-500" /> };
      case 'WARN': return { color: 'text-yellow-500', icon: <AlertCircle size={14} className="text-yellow-500" /> };
      case 'DEBUG': return { color: 'text-zinc-400', icon: <Bug size={14} className="text-zinc-400" /> };
      default: return { color: 'text-green-500', icon: <Info size={14} className="text-green-500" /> };
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-sm overflow-hidden font-mono text-sm">

      {/* Toolbar */}
      <div className="flex items-center p-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 gap-3">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-2 rounded-lg transition-colors ${isPlaying ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>

        <button onClick={() => setLogs([])} className="p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors">
          <Trash2 size={16} />
        </button>

        <div className="h-5 w-[1px] bg-zinc-300 dark:bg-zinc-700 mx-2" />

        <div className="flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 flex-1">
          <Search size={14} className="text-zinc-400 mr-2" />
          <input
            type="text"
            placeholder="Search logs..."
            className="bg-transparent border-none outline-none text-zinc-700 dark:text-zinc-200 w-full placeholder:text-zinc-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs rounded-lg px-3 py-2 outline-none cursor-pointer"
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
        >
          <option value="ALL">All Levels</option>
          <option value="INFO">INFO</option>
          <option value="WARN">WARN</option>
          <option value="ERROR">ERROR</option>
        </select>

        <button className="p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors">
          <Download size={16} />
        </button>
      </div>

      {/* Log List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5 bg-zinc-50 dark:bg-[#0d0d0d]">
        {filteredLogs.map((log, idx) => {
          const { color, icon } = getLevelStyles(log.level);
          return (
            <div key={idx} className="flex items-start p-1.5 hover:bg-zinc-200 dark:hover:bg-zinc-800/50 rounded transition-colors group text-xs">
              <span className="text-zinc-400 w-24 shrink-0 font-mono select-none">{new Date(log.timestamp).toLocaleTimeString()}</span>
              <span className={`w-20 font-bold shrink-0 flex items-center gap-1.5 ${color}`}>
                {icon} {log.level}
              </span>
              <span className="text-zinc-700 dark:text-zinc-300 break-all flex-1 font-mono leading-relaxed">
                {log.message}
                {log.metadata && (
                  <span className="block mt-1 text-zinc-500 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 p-1.5 rounded border border-zinc-200 dark:border-zinc-800 font-mono whitespace-pre-wrap">
                    {JSON.stringify(log.metadata, null, 2)}
                  </span>
                )}
              </span>
            </div>
          );
        })}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};

export default LiveLogViewer;
