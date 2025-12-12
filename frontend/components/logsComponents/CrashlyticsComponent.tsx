import React, { useState } from "react";
import {
  Smartphone,
  Cpu,
  HardDrive,
  Battery,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Rocket,
  Bug,
  X
} from "lucide-react";

/* ===========================================================
   MAIN DASHBOARD
   =========================================================== */

export default function CrashlyticsUI({ report, onClose }) {
  const tabs = [
    "Stack trace",
    "Text",
    "Keys",
    "Logs",
    "Device info",
    "Data",
    "Rollouts"
  ];

  const [activeTab, setActiveTab] = useState("Stack trace");

  return (
    <div className="w-full max-w-4xl bg-gradient-to-br from-white to-zinc-50 dark:from-zinc-900 dark:to-black text-zinc-900 dark:text-zinc-200 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-lg overflow-auto max-h-[calc(100vh-8rem)]">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-200 dark:border-zinc-700">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="p-1.5 bg-red-500/10 dark:bg-red-500/20 rounded-lg">
              <Bug className="text-red-600 dark:text-red-400" size={18} />
            </div>
            <h2 className="text-lg font-bold bg-gradient-to-r from-red-600 to-orange-600 dark:from-red-400 dark:to-orange-400 bg-clip-text text-transparent">
              Fatal Exception
            </h2>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs font-medium ml-10">{report.title}</p>
          <p className="text-zinc-500 dark:text-zinc-500 text-[10px] mt-0.5 ml-10">{report.summary}</p>
        </div>

        {report.downloadable !== false && (
          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r border border-zinc-200 dark:border-zinc-700 from-zinc-50 to-zinc-50 dark:from-zinc-800 dark:to-zinc-900 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-medium border-0 transition-all shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95">
            <X size={14} onClick={onClose} />
          </button>
        )}
      </div>

      {/* EVENT SUMMARY */}
      <div className="bg-gradient-to-br from-zinc-50 to-white dark:from-zinc-800 dark:to-zinc-900 rounded-lg p-3 border border-zinc-200 dark:border-zinc-700 mb-4 shadow-sm">
        <div className="flex flex-wrap justify-between gap-4">
          <InfoItem label="App version" value={report.appVersion} />
          <InfoItem
            label="Device"
            value={
              <span className="flex items-center gap-2">
                <Smartphone size={16} className="text-blue-500" /> {report.device}
              </span>
            }
          />
          <InfoItem label="OS" value={report.osVersion} />
          <InfoItem
            label="Event time"
            value={new Date(report.timestamp).toLocaleString()}
          />
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-700 mb-4 overflow-x-auto pb-0.5">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 px-3 text-xs font-medium whitespace-nowrap transition-all relative ${activeTab === tab
              ? "text-blue-600 dark:text-blue-400"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      {activeTab === "Stack trace" && <StackTraceView report={report} />}
      {activeTab === "Text" && <TextView report={report} />}
      {activeTab === "Keys" && <KeysView report={report} />}
      {activeTab === "Logs" && <LogsView report={report} />}
      {activeTab === "Device info" && <DeviceInfoView report={report} />}
      {activeTab === "Data" && <DataView report={report} />}
      {activeTab === "Rollouts" && <RolloutsView report={report} />}

    </div>
  );
}

/* ===========================================================
   SHARED HELPER
   =========================================================== */

function InfoItem({ label, value }) {
  return (
    <div className="group">
      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-0.5 font-medium uppercase tracking-wide">{label}</p>
      <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{value}</p>
    </div>
  );
}

/* ===========================================================
   STACK TRACE
   =========================================================== */

function StackTraceView({ report }) {
  const [expanded, setExpanded] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const frames = showAll
    ? report.stackFrames
    : report.stackFrames.slice(0, 10);

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">

      <button
        className="flex items-center gap-2 p-3 w-full hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors group"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="p-1.5 bg-blue-500/10 dark:bg-blue-500/20 rounded-lg group-hover:bg-blue-500/20 dark:group-hover:bg-blue-500/30 transition-colors">
          {expanded ? <ChevronDown size={16} className="text-blue-600 dark:text-blue-400" /> : <ChevronRight size={16} className="text-blue-600 dark:text-blue-400" />}
        </div>
        <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Stack trace</span>
        <div className="ml-auto px-2 py-0.5 bg-zinc-100 dark:bg-zinc-700 rounded-full text-[10px] font-medium text-zinc-600 dark:text-zinc-300">
          {report.stackFrames.length} frames
        </div>
      </button>

      {expanded && (
        <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-700">

          {/* Summary */}
          <div className="mb-3 p-3 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 border border-red-200 dark:border-red-800/30 rounded-lg text-xs">
            <p className="font-semibold text-red-900 dark:text-red-200">{report.summary}</p>
            {report.causedBy && (
              <p className="text-red-700 dark:text-red-400 mt-2 text-xs">Caused by: {report.causedBy}</p>
            )}
          </div>

          {frames.map((frame, i) => (
            <div
              key={i}
              className="p-3 mb-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg font-mono text-[10px] hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
              <p className="text-blue-600 dark:text-blue-400 font-semibold group-hover:text-blue-700 dark:group-hover:text-blue-300">{frame.method}</p>
              <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">
                at {frame.file}:{frame.lineNumber}
              </p>
            </div>
          ))}

          {/* Show More */}
          {report.stackFrames.length > 10 && !showAll && (
            <button
              onClick={() => setShowAll(true)}
              className="text-blue-600 dark:text-blue-400 text-xs font-medium hover:underline mt-2 flex items-center gap-1.5 group">
              Show all frames
              <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 rounded-full text-[10px]">
                +{report.stackFrames.length - 10} more
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ===========================================================
   TEXT VIEW
   =========================================================== */

function TextView({ report }) {
  return (
    <div className="bg-zinc-800 p-4 rounded-xl border border-zinc-700">
      <pre className="text-xs text-zinc-300 whitespace-pre-wrap font-mono">
        {`Fatal Exception: ${report.title}
${report.summary}

${report.stackFrames
            .map((f) => `at ${f.method} (${f.file}:${f.lineNumber})`)
            .join("\n")}`}
      </pre>
    </div>
  );
}

/* ===========================================================
   KEYS VIEW
   =========================================================== */

function KeysView({ report }) {
  const keys = report.keys || {};

  return (
    <div className="bg-zinc-800 p-4 rounded-xl border border-zinc-700">
      {Object.keys(keys).length === 0 && (
        <p className="text-zinc-400 text-sm">No keys available.</p>
      )}

      {Object.entries(keys).map(([k, v], i) => (
        <div
          key={i}
          className="flex justify-between p-2 border-b border-zinc-700 text-sm"
        >
          <span className="text-zinc-300">{k}</span>
          <span className="text-zinc-400">{String(v)}</span>
        </div>
      ))}
    </div>
  );
}

/* ===========================================================
   LOGS
   =========================================================== */

function LogsView({ report }) {
  return (
    <div className="bg-zinc-800 p-4 rounded-xl border border-zinc-700 text-sm">
      <pre className="whitespace-pre-wrap font-mono text-zinc-300 text-xs">
        {report.logs.join("\n")}
      </pre>
    </div>
  );
}

/* ===========================================================
   DEVICE INFO
   =========================================================== */

function DeviceInfoView({ report }) {
  const d = report.deviceInfo;

  const rows = [
    { label: "Model", value: d.model, icon: Smartphone },
    { label: "Brand", value: d.brand, icon: Smartphone },
    { label: "CPU", value: d.cpu, icon: Cpu },
    { label: "RAM", value: d.ram, icon: HardDrive },
    { label: "Storage", value: d.storage, icon: HardDrive },
    { label: "Orientation", value: d.orientation, icon: RotateCcw }
  ];

  return (
    <div className="bg-zinc-800 p-5 rounded-xl border border-zinc-700">
      <h3 className="text-zinc-300 text-sm font-semibold mb-4">
        Device Information
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map(({ label, value, icon: Icon }, i) => (
          <div
            key={i}
            className="p-4 bg-zinc-900 border border-zinc-700 rounded-lg flex items-center gap-3"
          >
            <Icon className="text-blue-400" size={18} />
            <div>
              <p className="text-xs text-zinc-400">{label}</p>
              <p className="text-sm font-medium text-zinc-200">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===========================================================
   DATA (metadata)
   =========================================================== */

function DataView({ report }) {
  const data = report.data;

  return (
    <div className="bg-zinc-800 p-5 rounded-xl border border-zinc-700">
      <h3 className="text-zinc-300 text-sm font-semibold mb-4">
        Additional Data
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(data).map(([k, v], i) => (
          <div
            key={i}
            className="p-4 bg-zinc-900 border border-zinc-700 rounded-lg"
          >
            <p className="text-xs text-zinc-400">{k}</p>
            <p className="text-sm font-medium text-zinc-200">
              {typeof v === "object" ? JSON.stringify(v) : String(v)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===========================================================
   ROLLOUTS
   =========================================================== */

function RolloutsView({ report }) {
  const rollouts = report.rollouts || [];

  if (rollouts.length === 0) {
    return (
      <div className="bg-zinc-800 p-10 rounded-xl border border-zinc-700 flex flex-col items-center text-center">
        <Rocket className="text-zinc-500 mb-3" size={40} />
        <p className="text-zinc-300 font-medium text-sm">
          No rollouts associated with this crash.
        </p>
        <p className="text-zinc-500 text-xs mt-1 max-w-md">
          Rollouts track staged releases and deployment issues. Connect your CI/CD
          rollout data to view it here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-800 p-5 rounded-xl border border-zinc-700">
      <h3 className="text-zinc-300 text-sm font-semibold mb-4">
        Rollout Information
      </h3>

      <div className="space-y-3">
        {rollouts.map((r, i) => (
          <div
            key={i}
            className="p-4 rounded-lg bg-zinc-900 border border-zinc-700"
          >
            <p className="text-zinc-200 text-sm font-medium">{r}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
