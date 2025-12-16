import React, { useState, useEffect } from 'react';
import { GlassCard, Button, Input, TerminalBlock, Badge } from '../components/GlassUI';
import { Search, Pause, Play, Download, Trash2, Filter, WifiOff } from 'lucide-react';
import { useMqttStore } from '../services/MqttClient';
import { LogEntry } from '../types';

export const LiveLogsPage: React.FC = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [filter, setFilter] = useState('');
  const [displayedLogs, setDisplayedLogs] = useState<string[]>([]);

  // Use the restored MQTT hook
  const mqttStore = useMqttStore();
  // Safe access if context is missing (though we wrap App, it might be null initially)
  const connected = mqttStore?.connected || false;
  const messages = mqttStore?.messages || [];
  const error = mqttStore?.error;

  useEffect(() => {
    if (isPaused) return;

    // Convert LogEntry objects to string format for the terminal view
    const formattedLogs = messages.map((m: LogEntry) => {
       const ts = new Date(m.timestamp).toISOString().split('T')[1].slice(0, -1);
       // Prefer new fields service/message, fallback to legacy
       const level = m.level || 'INFO';
       const service = m.service || m.tag || 'UNKNOWN';
       const msg = m.message || m.data || m.raw || '';
       return `[${ts}] [${level.toUpperCase()}] [${service}] :: ${msg}`;
    });

    // We only want the last 100 for performance in the UI
    setDisplayedLogs(formattedLogs.slice(-100));
  }, [messages, isPaused]);

  const handleClear = () => {
    if (mqttStore?.setMessages) {
        mqttStore.setMessages([]);
    }
    setDisplayedLogs([]);
  };

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col gap-4 animate-fade-in pb-4">
       <div className="flex justify-between items-center">
        <div>
           <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Live_Console</h2>
                {connected ? (
                    <Badge variant="outline" className="text-brand-cyan border-brand-cyan bg-brand-cyan/10">ONLINE</Badge>
                ) : (
                    <Badge variant="outline" className="text-brand-pink border-brand-pink bg-brand-pink/10">OFFLINE {error ? `(${error})` : ''}</Badge>
                )}
           </div>
           <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Real-time Stream • MQTT Protocol</p>
        </div>
        <div className="flex gap-2">
           <Button
             variant={isPaused ? 'warning' : 'outline'}
             size="sm"
             icon={isPaused ? Play : Pause}
             onClick={() => setIsPaused(!isPaused)}
           >
             {isPaused ? 'Resume' : 'Pause'}
           </Button>
           <Button variant="outline" size="sm" icon={Trash2} onClick={handleClear}>Clear</Button>
           <Button variant="primary" size="sm" icon={Download}>Dump</Button>
        </div>
      </div>

      <GlassCard className="flex flex-col md:flex-row gap-4 p-2" noPadding>
          <div className="flex-1 p-2">
             <Input
                icon={Search}
                placeholder="REGEX_FILTER..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border-none bg-transparent h-10 focus:shadow-none"
             />
          </div>
          <div className="flex items-center gap-2 border-l-2 border-border pl-4 pr-2 bg-surface/50">
             <Badge variant="outline">LEVEL: ALL</Badge>
             <Badge variant="outline">SVC: ALL</Badge>
             <button className="text-brand-cyan hover:bg-brand-cyan/10 p-2"><Filter size={16}/></button>
          </div>
      </GlassCard>

      <div className="flex-1 relative">
         <div className="absolute inset-0">
            {connected || displayedLogs.length > 0 ? (
                 <TerminalBlock
                    lines={displayedLogs.filter(l => l.toLowerCase().includes(filter.toLowerCase()))}
                />
            ) : (
                <div className="h-full flex items-center justify-center text-gray-500 font-bold uppercase tracking-widest flex-col gap-4">
                    <WifiOff size={48} className="opacity-50"/>
                    <span>Waiting for stream...</span>
                </div>
            )}

         </div>
      </div>
    </div>
  );
};
