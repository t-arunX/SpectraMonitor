import React, { useState } from "react";
import {
  Download,
  Smartphone,
  Cpu,
  HardDrive,
  Battery,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Rocket
} from "lucide-react";

/* ===========================================================
   MAIN DASHBOARD
   =========================================================== */

export default function CrashlyticsUI({ report }) {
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
    <div className="w-full bg-slate-900 text-slate-200 p-6 rounded-xl border border-slate-700">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">
            Fatal Exception: {report.title}
          </h2>
          <p className="text-slate-400 text-sm">{report.summary}</p>
        </div>

        {report.downloadable !== false && (
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600 hover:bg-slate-700 transition">
            <Download size={16} />
            Download report
          </button>
        )}
      </div>

      {/* EVENT SUMMARY */}
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 mb-6">
        <div className="flex flex-wrap justify-between gap-5">
          <InfoItem label="App version" value={report.appVersion} />
          <InfoItem
            label="Device"
            value={
              <span className="flex items-center gap-2">
                <Smartphone size={16} /> {report.device}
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
      <div className="flex gap-6 border-b border-slate-700 mb-4 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 text-sm whitespace-nowrap ${
              activeTab === tab
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab}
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
    <div>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="font-semibold">{value}</p>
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
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">

      <button
        className="flex items-center gap-2 p-4 w-full hover:bg-slate-700/50"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        <span className="font-medium text-slate-300 text-sm">Stack trace</span>
      </button>

      {expanded && (
        <div className="p-4 bg-slate-900 border-t border-slate-700">

          {/* Summary */}
          <div className="mb-4 p-3 bg-slate-800 border border-slate-700 rounded-lg text-sm">
            <p className="font-medium text-slate-200">{report.summary}</p>
            {report.causedBy && (
              <p className="text-slate-400 mt-2">Caused by: {report.causedBy}</p>
            )}
          </div>

          {frames.map((frame, i) => (
            <div
              key={i}
              className="p-3 mb-2 bg-slate-800 border border-slate-700 rounded font-mono text-xs"
            >
              <p className="text-blue-400">{frame.method}</p>
              <p className="text-slate-400">
                at {frame.file}:{frame.lineNumber}
              </p>
            </div>
          ))}

          {/* Show More */}
          {report.stackFrames.length > 10 && !showAll && (
            <button
              onClick={() => setShowAll(true)}
              className="text-blue-400 text-sm hover:underline mt-2"
            >
              Show all ({report.stackFrames.length - 10} hidden)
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
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
      <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono">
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
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
      {Object.keys(keys).length === 0 && (
        <p className="text-slate-400 text-sm">No keys available.</p>
      )}

      {Object.entries(keys).map(([k, v], i) => (
        <div
          key={i}
          className="flex justify-between p-2 border-b border-slate-700 text-sm"
        >
          <span className="text-slate-300">{k}</span>
          <span className="text-slate-400">{String(v)}</span>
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
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-sm">
      <pre className="whitespace-pre-wrap font-mono text-slate-300 text-xs">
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
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
      <h3 className="text-slate-300 text-sm font-semibold mb-4">
        Device Information
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map(({ label, value, icon: Icon }, i) => (
          <div
            key={i}
            className="p-4 bg-slate-900 border border-slate-700 rounded-lg flex items-center gap-3"
          >
            <Icon className="text-blue-400" size={18} />
            <div>
              <p className="text-xs text-slate-400">{label}</p>
              <p className="text-sm font-medium text-slate-200">{value}</p>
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
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
      <h3 className="text-slate-300 text-sm font-semibold mb-4">
        Additional Data
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(data).map(([k, v], i) => (
          <div
            key={i}
            className="p-4 bg-slate-900 border border-slate-700 rounded-lg"
          >
            <p className="text-xs text-slate-400">{k}</p>
            <p className="text-sm font-medium text-slate-200">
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
      <div className="bg-slate-800 p-10 rounded-xl border border-slate-700 flex flex-col items-center text-center">
        <Rocket className="text-slate-500 mb-3" size={40} />
        <p className="text-slate-300 font-medium text-sm">
          No rollouts associated with this crash.
        </p>
        <p className="text-slate-500 text-xs mt-1 max-w-md">
          Rollouts track staged releases and deployment issues. Connect your CI/CD
          rollout data to view it here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
      <h3 className="text-slate-300 text-sm font-semibold mb-4">
        Rollout Information
      </h3>

      <div className="space-y-3">
        {rollouts.map((r, i) => (
          <div
            key={i}
            className="p-4 rounded-lg bg-slate-900 border border-slate-700"
          >
            <p className="text-slate-200 text-sm font-medium">{r}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
