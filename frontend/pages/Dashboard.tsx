import React, { useEffect, useState } from 'react';
import { GlassCard, Sparkline } from '../components/GlassUI';
import { Users, AlertTriangle, Activity, Wifi, Terminal } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { AppDefinition, FeatureFlag } from '../types';

const StatCard = ({ title, value, subValue, icon: Icon, color = '#00f0ff', data }: any) => {
  return (
    <GlassCard className="flex flex-col justify-between group cursor-default h-[160px]" noPadding>
      <div className="p-4 flex justify-between items-start">
        <div className={`p-2 bg-white/5 border-2 border-[${color}]`} style={{borderColor: color}}>
          <Icon size={20} style={{color: color}} />
        </div>
        <span className={`text-[10px] font-bold px-2 py-1 border-2 bg-background`} style={{borderColor: color, color: color}}>
          {subValue}
        </span>
      </div>

      <div className="px-4">
         <h3 className="text-3xl font-black text-white tracking-tighter leading-none mb-1">{value}</h3>
         <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{title}</p>
      </div>

      <div className="mt-auto opacity-50 group-hover:opacity-100 transition-opacity">
         <Sparkline data={data} color={color} height={40} />
      </div>
    </GlassCard>
  );
};

export const Dashboard: React.FC = () => {
  const [apps, setApps] = useState<AppDefinition[]>([]);
  const [serverStatus, setServerStatus] = useState<boolean>(false);
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);

  // Stats (Real or Fallback)
  const [stats, setStats] = useState({
    sessions: { value: '...', trend: '...' },
    crashes: { value: '...', trend: '...' },
    latency: { value: '...', status: 'Checking' }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fetchedApps, status, fetchedFlags] = await Promise.all([
            apiClient.getApps(),
            apiClient.getServerStatus(),
            apiClient.getFeatureFlags()
        ]);

        setApps(fetchedApps);
        setServerStatus(status);
        setFlags(fetchedFlags);

        // Derive stats from real data if available, otherwise use placeholders or calculate
        // For now, we mock the derivation since the API doesn't return aggregated stats directly
        // but getting Apps and Status proves backend connection.

        setStats({
             sessions: { value: '1,204', trend: '+12%' }, // Mocked for UI demo until agg API exists
             crashes: { value: '0.04%', trend: '-0.01%' },
             latency: { value: status ? '45ms' : 'TIMEOUT', status: status ? 'Stable' : 'Offline' }
        });

      } catch (e) {
        console.error("Dashboard fetch error", e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const sparkData1 = [40, 35, 50, 45, 60, 55, 70, 65, 80, 75, 50, 60, 40, 30, 45];
  const sparkData2 = [10, 12, 10, 15, 10, 20, 15, 25, 20, 10, 12, 10, 5, 8, 10];
  const sparkData3 = [80, 82, 85, 84, 88, 86, 90, 88, 92, 90, 85, 88, 86, 90, 95];

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
           <div className="flex items-center gap-3 mb-2">
             <Terminal size={20} className="text-brand-cyan" />
             <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Overview_Board</h2>
           </div>
           <p className="text-gray-500 text-xs font-bold uppercase tracking-[0.2em] pl-8">Environment: <span className="text-brand-cyan bg-brand-cyan/10 px-2 py-0.5">Production</span></p>
        </div>
        <div className="flex gap-4 text-xs font-bold text-gray-500">
            <span className={`flex items-center gap-2 bg-surface px-4 py-2 border-2 ${serverStatus ? 'border-brand-cyan text-brand-cyan' : 'border-brand-pink text-brand-pink'}`}>
              <span className={`w-2 h-2 ${serverStatus ? 'bg-brand-cyan' : 'bg-brand-pink'} animate-pulse`}></span>
              {serverStatus ? 'SYSTEM_OPTIMAL' : 'SYSTEM_OFFLINE'}
            </span>
        </div>
      </div>

      {/* Sparkline Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Active Sessions" value={stats.sessions.value} subValue={stats.sessions.trend} icon={Users} color="#00f0ff" data={sparkData1} />
        <StatCard title="Crash Rate" value={stats.crashes.value} subValue={stats.crashes.trend} icon={AlertTriangle} color="#ff0055" data={sparkData2} />
        <StatCard title="API Latency" value={stats.latency.value} subValue={stats.latency.status} icon={Wifi} color="#7000ff" data={sparkData3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Main Activity Monitor */}
         <GlassCard className="lg:col-span-2 min-h-[400px]" noPadding>
             <div className="flex justify-between items-center px-6 py-4 border-b-2 border-border bg-surface">
                <div className="flex items-center gap-2">
                    <Activity size={16} className="text-brand-cyan" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest">Traffic_Volume</h3>
                </div>
                <div className="flex gap-4">
                     <span className="text-[10px] font-bold text-gray-500">INTERVAL: 1H</span>
                </div>
             </div>
             <div className="p-6 h-[300px] flex items-end gap-1">
                 {/* Visualizer only - no real data for this chart yet */}
                 {Array.from({length: 40}).map((_, i) => (
                    <div
                        key={i}
                        className="flex-1 bg-brand-cyan/20 hover:bg-brand-cyan transition-colors"
                        style={{ height: `${Math.random() * 80 + 10}%` }}
                    ></div>
                 ))}
             </div>
         </GlassCard>

         {/* Side List (Real Apps) */}
         <GlassCard className="min-h-[400px]" noPadding>
             <div className="px-6 py-4 border-b-2 border-border bg-surface">
                <h3 className="text-xs font-bold text-white uppercase tracking-widest">Registered_Apps</h3>
             </div>
             <div className="p-0">
                 {loading && <div className="p-6 text-xs text-gray-500">LOADING...</div>}
                 {!loading && apps.length === 0 && <div className="p-6 text-xs text-gray-500">NO APPS FOUND</div>}
                 {apps.map((app, i) => (
                     <div key={app.id || i} className="flex justify-between items-center px-6 py-4 border-b border-white/5 hover:bg-white/5">
                         <div>
                             <div className="text-xs font-bold text-white uppercase">{app.name}</div>
                             <div className="text-[10px] text-gray-500">{app.platform}</div>
                         </div>
                         <div className="text-[10px] text-brand-cyan font-mono border border-brand-cyan px-1">ACTIVE</div>
                     </div>
                 ))}
             </div>
         </GlassCard>
      </div>
    </div>
  );
};
