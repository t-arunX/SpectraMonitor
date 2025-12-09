import { ChevronDown } from "lucide-react";
import React from "react";
import WorldMapAnalytics from "./map";

export default function Dashboard({ sessions, logs }: any) {
  return (
    <div className="p-5 space-y-6">

      {/* --- TOP METRIC CARDS --- */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard title="Active Users" value="1,284" change="+4.2%" />
        <MetricCard title="Sessions Today" value={sessions.length} change="+12%" />
        <MetricCard title="Errors (Last 1h)" value={logs.filter(l => l.level === "ERROR").length} change="-3%" />
        <MetricCard title="Crash Rate" value="0.28%" change="-0.04%" />
      </div>
      {/* <CountryAnalyticsCard /> */}

      <WorldMapAnalytics />

      {/* --- ANALYTICS ROW 1 --- */}
      <div className="grid grid-cols-3 gap-4">
        
        {/* Traffic Chart */}
        <Panel title="Traffic Over Time">
          <div className="h-60 bg-slate-800/40 rounded-lg flex items-center justify-center text-slate-500">
            Chart: Traffic (plug Chart.js / Recharts)
          </div>
        </Panel>

        {/* Error Rate Chart */}
        <Panel title="Error Rate">
          <div className="h-60 bg-slate-800/40 rounded-lg flex items-center justify-center text-slate-500">
            Chart: Error Rate
          </div>
        </Panel>

        {/* Service Health */}
        <Panel title="Service Health">
          <div className="space-y-3">
            <HealthRow label="API Server" status="online" />
            <HealthRow label="Auth Service" status="online" />
            <HealthRow label="Database" status="healthy" />
            <HealthRow label="Log Processor" status="high" />
            <HealthRow label="Push Notifications" status="offline" />
          </div>
        </Panel>
      </div>

      {/* --- ANALYTICS ROW 2 --- */}
      <div className="grid grid-cols-3 gap-4">

        {/* Recent Sessions */}
        <Panel title="Recent Sessions">
          <div className="space-y-2 max-h-72 overflow-auto">
            {sessions.slice(0, 6).map((s: any) => (
              <div
                key={s.id}
                className="bg-slate-800/40 p-3 rounded-lg border border-slate-700"
              >
                <div className="text-white font-medium text-sm">{s.title}</div>
                <div className="text-slate-400 text-xs mt-1 line-clamp-1">
                  {s.preview}
                </div>
                <div className="text-slate-500 text-[10px] mt-1">
                  {new Date(s.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Recent Logs */}
        <Panel title="Recent Logs">
          <div className="space-y-2 max-h-72 overflow-auto">
            {logs.slice(-6).map((l: any) => (
              <div
                key={l.id}
                className="bg-slate-800/40 p-3 rounded-lg border border-slate-700"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`
                      px-2 py-0.5 text-[10px] rounded 
                      ${l.level === "ERROR"
                        ? "bg-red-600 text-white"
                        : l.level === "WARN"
                        ? "bg-yellow-500 text-black"
                        : "bg-slate-700 text-slate-200"}
                    `}
                  >
                    {l.level}
                  </span>
                  <span className="text-slate-300 text-xs">{l.tag}</span>
                </div>
                <div className="text-sm text-slate-200 mt-1 line-clamp-1">
                  {l.message}
                </div>
                <div className="text-slate-500 text-[10px] mt-1">
                  {new Date(l.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Usage Heatmap */}
        <Panel title="Usage Heatmap">
          <div className="h-72 bg-slate-800/40 rounded-lg flex items-center justify-center text-slate-500">
            Heatmap Placeholder
          </div>
        </Panel>
      </div>

    </div>
  );
}

/* -----------------------------
   Reusable Components
------------------------------ */

const MetricCard = ({ title, value, change }: any) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative overflow-hidden">
    <div className="text-xs text-slate-400">{title}</div>
    <div className="text-2xl font-semibold text-white mt-1">{value}</div>
    <div className="text-xs mt-1 text-indigo-400">{change}</div>
    <div className="absolute inset-0 bg-indigo-500/5 blur-xl rounded-xl" />
  </div>
);

const Panel = ({ title, children }: any) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
    <div className="text-sm font-semibold text-white mb-3">{title}</div>
    {children}
  </div>
);

const HealthRow = ({ label, status }: any) => {
  const map: any = {
    online: "text-green-400",
    healthy: "text-green-300",
    high: "text-yellow-400",
    offline: "text-red-500",
  };

  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-300">{label}</span>
      <span className={`${map[status]} font-medium capitalize`}>{status}</span>
    </div>
  );
};
