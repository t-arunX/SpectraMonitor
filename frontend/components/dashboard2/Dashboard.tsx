import React, { useState, useEffect } from 'react';
import { 
  Activity, AlertTriangle, Zap, Map as MapIcon, 
  BarChart2, Smartphone, Globe, ArrowUpRight, ArrowDownRight,
  RefreshCw, Cpu, Layers, Radio, ChevronRight, TrendingUp,
  Server, Terminal
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from './ui/Card';
import { 
  CrashTrendChart, UserOnlineChart, VersionDonut, 
  EngagementChart, RetentionChart, RealtimeUserChart, 
  AppVersionTrendChart, CohortHeatmap 
} from './AnalyticsCharts';
import { ApiHeatmap } from './D3Visuals';
import FirebaseMapCard from './WorldMap';
import { LogTerminal, InfrastructureOverview } from './SpectraComponents';
import { MOCK_CRASH_DATA, MOCK_ENGAGEMENT_DATA, MOCK_RETENTION_DATA, MOCK_COHORT_ROWS, MOCK_PAGE_VIEWS, VERSION_DISTRIBUTION, MOCK_REALTIME_USERS, MOCK_USER_ACTIVITY, MOCK_APP_VERSIONS_TREND, MOCK_DEVICE_MODELS, MOCK_RELEASES, MOCK_STABILITY, MOCK_EVENTS, MOCK_API_HEATMAP, MOCK_API_PERFORMANCE, MOCK_SYSTEM_NODES, MOCK_LOGS } from './constants';
import { generateDashboardInsights } from './services/geminiService';
import { GeminiInsightResponse } from './types';

export const Dashboard: React.FC = () => {
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insights, setInsights] = useState<GeminiInsightResponse | null>(null);

  useEffect(() => {
    handleGenerateInsights();
  }, []);

  const handleGenerateInsights = async () => {
    setLoadingInsights(true);
    const data = await generateDashboardInsights(MOCK_CRASH_DATA, 'Last 14 Days');
    setInsights(data);
    setLoadingInsights(false);
  };

  const totalCrashes = MOCK_CRASH_DATA.reduce((acc, curr) => acc + curr.crashes, 0);
  const crashFreeSessions = 99.4;

  return (
    <div className="p-4 max-w-[1800px] mx-auto space-y-4 h-screen overflow-y-auto">
      
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-white to-zinc-50 dark:from-zinc-900 dark:to-black">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs font-medium">Crash-Free Sessions</p>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{crashFreeSessions}%</h2>
              <span className="text-zinc-500 dark:text-zinc-500 text-[10px] flex items-center mt-1 font-medium">
                <ArrowUpRight size={12} className="mr-0.5" /> +0.2% vs last week
              </span>
            </div>
            <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md">
              <Activity className="text-zinc-900 dark:text-white" size={16} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs font-medium">Total Crashes</p>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{totalCrashes}</h2>
              <span className="text-zinc-500 dark:text-zinc-500 text-[10px] flex items-center mt-1 font-medium">
                <ArrowDownRight size={12} className="mr-0.5" /> -12% vs last week
              </span>
            </div>
            <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md">
              <AlertTriangle className="text-zinc-900 dark:text-white" size={16} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs font-medium">Active Users (Now)</p>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">12.4k</h2>
              <span className="text-zinc-500 dark:text-zinc-500 text-[10px] flex items-center mt-1 font-medium">
                <ArrowUpRight size={12} className="mr-0.5" /> +5% peak
              </span>
            </div>
            <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md">
              <Globe className="text-zinc-900 dark:text-white" size={16} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs font-medium">Avg API Latency</p>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">85ms</h2>
              <span className="text-zinc-500 dark:text-zinc-500 text-[10px] flex items-center mt-1 font-medium">
                <ArrowUpRight size={12} className="mr-0.5" /> +12ms degradation
              </span>
            </div>
            <div className="p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-md">
              <Zap className="text-zinc-900 dark:text-white" size={16} />
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        
        {/* Left Column: Crash Analytics & AI */}
        <div className="lg:col-span-2 space-y-3">
          <Card className="h-[380px]">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart2 className="mr-2 text-zinc-900 dark:text-white" size={16} />
                Crash Trends
              </CardTitle>
              <select className="bg-zinc-100 dark:bg-zinc-900 text-[10px] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded px-2 py-1 outline-none">
                <option>Last 14 Days</option>
                <option>Last 30 Days</option>
              </select>
            </CardHeader>
            <CrashTrendChart data={MOCK_CRASH_DATA} />
          </Card>

          {/* New Engagement & Retention Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Card>
              <CardHeader>
                <div className="flex justify-between w-full items-center">
                  <CardTitle className="flex items-center">
                    <TrendingUp className="mr-2 text-zinc-900 dark:text-white" size={16} />
                    Engagement
                  </CardTitle>
                  <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 rounded font-medium">Peak</span>
                </div>
              </CardHeader>
              <EngagementChart data={MOCK_ENGAGEMENT_DATA} />
            </Card>

            <Card>
              <CardHeader>
                <div className="flex justify-between w-full items-center">
                  <CardTitle className="flex items-center">
                    <Layers className="mr-2 text-zinc-900 dark:text-white" size={16} />
                    Retention
                  </CardTitle>
                </div>
              </CardHeader>
              <RetentionChart data={MOCK_RETENTION_DATA} />
            </Card>
          </div>

          {/* New Cohort & Views Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             <Card>
                <CardHeader>
                   <CardTitle>Cohort Activity</CardTitle>
                </CardHeader>
                <CohortHeatmap rows={MOCK_COHORT_ROWS} />
             </Card>

             <Card>
                <CardHeader>
                   <CardTitle>Top Screens</CardTitle>
                </CardHeader>
                <div className="space-y-1 mt-1">
                  {MOCK_PAGE_VIEWS.slice(0, 5).map(([name, v], i) => (
                    <div key={i} className="flex justify-between items-center text-xs p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded transition-colors">
                       <span className="text-zinc-700 dark:text-zinc-300 truncate font-medium">{name}</span>
                       <span className="font-mono text-zinc-500 dark:text-zinc-400">{(v as number / 1000).toFixed(1)}k</span>
                    </div>
                  ))}
                </div>
             </Card>
          </div>

          {/* Gemini Insights Panel */}
          <Card className="border-zinc-200 dark:border-zinc-800 relative overflow-hidden bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-900 dark:to-black">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Cpu size={100} className="text-zinc-900 dark:text-white" />
            </div>
            <CardHeader>
              <CardTitle className="flex items-center text-zinc-900 dark:text-white">
                <Zap className="mr-2" size={16} />
                AI Insights
              </CardTitle>
              <button 
                onClick={handleGenerateInsights}
                disabled={loadingInsights}
                className="text-[10px] bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white px-2 py-1 rounded-full transition-colors flex items-center font-medium"
              >
                {loadingInsights ? <RefreshCw className="animate-spin mr-1" size={10} /> : null}
                {loadingInsights ? 'Analyzing...' : 'Refresh'}
              </button>
            </CardHeader>
            
            {insights ? (
              <div className="space-y-3 relative z-10">
                <div className="flex items-start p-2.5 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg border border-zinc-200 dark:border-zinc-800">
                  <div className="flex-1">
                    <p className="text-zinc-700 dark:text-zinc-200 text-xs leading-relaxed font-medium">
                      "{insights.summary}"
                    </p>
                  </div>
                  <span className={`px-1.5 py-0.5 text-[10px] uppercase font-bold rounded ml-3 border text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800`}>
                    {insights.severity}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {insights.suggestions.map((s, i) => (
                    <div key={i} className="bg-white dark:bg-zinc-900 p-2 rounded border border-zinc-200 dark:border-zinc-800">
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wide font-bold mb-1">Tip {i+1}</p>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-24 flex items-center justify-center text-zinc-400 text-xs">
                Waiting for analysis...
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: User & Version Stats */}
        <div className="space-y-3">
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Smartphone className="mr-2 text-zinc-900 dark:text-white" size={16} />
                Versions
              </CardTitle>
            </CardHeader>
            <div className="flex flex-col items-center">
              <VersionDonut data={VERSION_DISTRIBUTION} />
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 w-full px-2">
                {VERSION_DISTRIBUTION.map((v, i) => (
                  <div key={v.name} className="flex justify-between text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400 flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-zinc-500 dark:bg-zinc-600"></span>
                      {v.name}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-200 font-mono">{v.value}%</span>
                  </div>
                ))}
              </div>
            </div>
           </Card>

           <Card>
             <CardHeader>
               <CardTitle className="flex justify-between items-center w-full">
                 <span>Realtime Users (30m)</span>
                 <Radio className="text-zinc-500 dark:text-white animate-pulse" size={14} />
               </CardTitle>
             </CardHeader>
             <RealtimeUserChart data={MOCK_REALTIME_USERS} />
           </Card>

           <Card>
             <CardHeader>
               <CardTitle>Activity (24h)</CardTitle>
             </CardHeader>
             <UserOnlineChart data={MOCK_USER_ACTIVITY} />
           </Card>

           <Card>
             <CardHeader>
               <CardTitle>Active by Version</CardTitle>
             </CardHeader>
             <AppVersionTrendChart data={MOCK_APP_VERSIONS_TREND} />
           </Card>

           <Card>
             <CardHeader><CardTitle>Devices</CardTitle></CardHeader>
             <div className="space-y-1 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
                {MOCK_DEVICE_MODELS.map(d => (
                  <div key={d.model} className="flex justify-between items-center p-1.5 rounded bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">{d.model}</span>
                    <span className="text-[10px] text-zinc-500">{d.count}</span>
                  </div>
                ))}
             </div>
           </Card>
        </div>
      </div>

      {/* Deep Dive Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
         <Card className="lg:col-span-1">
            <CardHeader><CardTitle>Releases</CardTitle></CardHeader>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                  <th className="pb-1 font-medium">App</th>
                  <th className="pb-1 font-medium">Ver</th>
                  <th className="pb-1 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_RELEASES.map((r, i) => (
                  <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800/50 last:border-0">
                    <td className="py-2 text-zinc-700 dark:text-zinc-300 font-medium">{r.app.split(' ')[0]}</td>
                    <td className="py-2 text-zinc-500">{r.version}</td>
                    <td className={`py-2 font-medium text-zinc-500 dark:text-zinc-400`}>
                      {r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
         </Card>

         <Card className="lg:col-span-1">
            <CardHeader><CardTitle>Stability</CardTitle></CardHeader>
            <div className="space-y-3">
              {MOCK_STABILITY.map((s, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-xs text-zinc-600 dark:text-zinc-300 font-medium">{s.app}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-zinc-200 dark:bg-zinc-800 rounded-full h-1.5">
                      <div className="bg-zinc-800 dark:bg-zinc-200 h-1.5 rounded-full" style={{ width: `${s.crashFree}%` }}></div>
                    </div>
                    <span className="text-xs font-mono text-zinc-900 dark:text-white font-bold">{s.crashFree}%</span>
                  </div>
                </div>
              ))}
            </div>
         </Card>

         <Card className="lg:col-span-1">
           <CardHeader><CardTitle>Event Volume</CardTitle></CardHeader>
           <div className="grid grid-cols-1 gap-1">
             {MOCK_EVENTS.map(e => (
               <div key={e.event} className="flex justify-between items-center py-1.5 border-b border-zinc-100 dark:border-zinc-800/50 last:border-0">
                 <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[150px]">{e.event}</span>
                 <span className="text-xs text-zinc-800 dark:text-zinc-200 font-mono">{(e.count / 1000).toFixed(0)}k</span>
               </div>
             ))}
           </div>
         </Card>
      </div>

      {/* API Performance Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="lg:col-span-2">
           <CardHeader>
             <CardTitle className="flex items-center">
               <Activity className="mr-2 text-zinc-900 dark:text-white" size={16} />
               API Latency
             </CardTitle>
             <span className="text-[10px] text-zinc-500">Avg Latency (ms)</span>
           </CardHeader>
           <ApiHeatmap data={MOCK_API_HEATMAP} />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Failures</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {MOCK_API_PERFORMANCE.filter(api => api.status !== 'healthy').map((api, idx) => (
              <div key={idx} className="group flex items-center justify-between p-2 rounded bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                 <div className="min-w-0">
                   <p className="text-xs font-medium text-zinc-700 dark:text-zinc-200 truncate pr-2">{api.endpoint}</p>
                   <div className="flex items-center mt-0.5 space-x-2">
                     <span className="text-[10px] text-zinc-500">{api.failures} fails</span>
                     <span className="text-[10px] text-zinc-500">{api.latency}ms</span>
                   </div>
                 </div>
                 <div className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase text-zinc-600 dark:text-zinc-300 bg-zinc-200 dark:bg-zinc-800`}>
                   {api.status}
                 </div>
              </div>
            ))}
            <button className="w-full text-center text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 py-1 flex items-center justify-center transition-colors">
              View all <ChevronRight size={12} className="ml-0.5" />
            </button>
          </div>
        </Card>
      </div>

      {/* Realtime Map Section */}
      <div className="w-full">
         <FirebaseMapCard />
      </div>

      {/* --- SpectraMonitor Infrastructure Section --- */}
      <div className="w-full pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 mb-4">
          <Server size={18} className="text-zinc-900 dark:text-white" />
          <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Infrastructure Monitoring (Spectra)</h2>
        </div>
        
        <div className="space-y-4">
          <InfrastructureOverview nodes={MOCK_SYSTEM_NODES} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
             <div className="lg:col-span-3">
               <LogTerminal logs={MOCK_LOGS} />
             </div>
          </div>
        </div>
      </div>

    </div>
  );
};
