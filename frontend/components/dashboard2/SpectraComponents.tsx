import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Server, Cpu, HardDrive, Activity, AlertCircle, CheckCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle } from './ui/Card';
import { LogEntry, SystemNode } from './types';

// --- Log Terminal Component ---

interface LogTerminalProps {
  logs: LogEntry[];
}

export const LogTerminal: React.FC<LogTerminalProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <Card className="flex flex-col h-[400px] bg-black border-zinc-800 font-mono text-xs">
      <div className="flex items-center justify-between px-2 py-2 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-zinc-500" />
          <span className="text-zinc-400 font-semibold">Live Logs</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
          <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 hover:bg-zinc-900/30 p-0.5 rounded transition-colors">
            <span className="text-zinc-600 min-w-[90px]">{log.timestamp}</span>
            <span className={`min-w-[50px] font-bold ${
              log.level === 'ERROR' ? 'text-zinc-100' : 
              log.level === 'WARN' ? 'text-zinc-300' : 
              log.level === 'DEBUG' ? 'text-zinc-600' : 'text-zinc-400'
            }`}>
              {log.level}
            </span>
            <span className="text-zinc-500 min-w-[100px]">{log.service}</span>
            <span className={`flex-1 ${log.level === 'ERROR' ? 'text-zinc-300' : 'text-zinc-500'}`}>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </Card>
  );
};

// --- System Node Card ---

interface SystemNodeProps {
  node: SystemNode;
}

export const SystemNodeCard: React.FC<SystemNodeProps> = ({ node }) => {
  return (
    <div className="p-3 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <Server size={14} className="text-zinc-400" />
          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{node.name}</span>
        </div>
        {node.status === 'online' ? (
          <CheckCircle size={14} className="text-zinc-500 dark:text-zinc-400" />
        ) : (
          <AlertCircle size={14} className="text-zinc-900 dark:text-zinc-100" />
        )}
      </div>
      
      <div className="space-y-2">
        <MetricBar label="CPU" icon={<Cpu size={10} />} value={node.cpu} />
        <MetricBar label="MEM" icon={<Activity size={10} />} value={node.memory} />
        <MetricBar label="DISK" icon={<HardDrive size={10} />} value={node.disk} />
      </div>

      <div className="mt-3 pt-2 border-t border-zinc-200 dark:border-zinc-800 flex justify-between text-[10px] text-zinc-500">
        <span>{node.region}</span>
        <span>Up: {node.uptime}</span>
      </div>
    </div>
  );
};

const MetricBar = ({ label, icon, value }: { label: string, icon: any, value: number }) => (
  <div className="flex items-center gap-2 text-[10px]">
    <span className="text-zinc-400 w-12 flex items-center gap-1">{icon} {label}</span>
    <div className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
      <div 
        className={`h-full rounded-full ${value > 85 ? 'bg-zinc-800 dark:bg-zinc-200' : 'bg-zinc-500 dark:bg-zinc-500'}`} 
        style={{ width: `${value}%` }} 
      />
    </div>
    <span className="w-6 text-right text-zinc-600 dark:text-zinc-400">{value}%</span>
  </div>
);

// --- Infrastructure Overview ---

export const InfrastructureOverview: React.FC<{ nodes: SystemNode[] }> = ({ nodes }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {nodes.map(node => (
        <SystemNodeCard key={node.id} node={node} />
      ))}
    </div>
  );
};
