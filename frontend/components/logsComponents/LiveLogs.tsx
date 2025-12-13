import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Search, Download, Trash2, Filter } from 'lucide-react';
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

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'ERROR': return 'text-red-500';
      case 'WARN': return 'text-yellow-500';
      case 'DEBUG': return 'text-gray-400';
      default: return 'text-green-500';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-white font-mono text-sm rounded-lg overflow-hidden shadow-xl border border-gray-700">
      {/* Toolbar */}
      <div className="flex items-center p-2 bg-[#2d2d2d] border-b border-gray-700 gap-2">
        <button onClick={() => setIsPlaying(!isPlaying)} className="p-1 hover:bg-gray-600 rounded">
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button onClick={() => setLogs([])} className="p-1 hover:bg-gray-600 rounded">
          <Trash2 size={16} />
        </button>
        <div className="h-4 w-[1px] bg-gray-600 mx-2" />
        <div className="flex items-center bg-gray-800 rounded px-2 py-1 flex-1">
          <Search size={14} className="text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Search logs..."
            className="bg-transparent border-none outline-none text-white w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className="bg-gray-800 border-none text-white text-xs rounded p-1"
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
        >
          <option value="ALL">All Levels</option>
          <option value="INFO">INFO</option>
          <option value="WARN">WARN</option>
          <option value="ERROR">ERROR</option>
        </select>
        <button className="p-1 hover:bg-gray-600 rounded ml-auto">
          <Download size={16} />
        </button>
      </div>

      {/* Log List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-gray-600">
        {filteredLogs.map((log, idx) => (
          <div key={idx} className="flex hover:bg-[#2a2a2a] p-1 rounded group">
            <span className="text-gray-500 w-32 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
            <span className={`w-16 font-bold shrink-0 ${getLevelColor(log.level)}`}>{log.level}</span>
            <span className="break-all">{log.message}</span>
            {log.metadata && (
               <span className="ml-2 text-gray-500 text-xs hidden group-hover:inline">{JSON.stringify(log.metadata)}</span>
            )}
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};

export default LiveLogViewer;
