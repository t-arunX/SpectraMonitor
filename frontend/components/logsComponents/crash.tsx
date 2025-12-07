import React, { useState } from "react";
import {
  Info,
  X,
  Bug,
  ChevronRight,
  Copy,
  Download,
  BrainCircuit,
} from "lucide-react";
import { crashList } from "../../services/mockData";
import { Crash } from "@/types";

/* ---------------- MAIN COMPONENT ---------------- */
const CrashView: React.FC = () => {
  const [activeCrashId, setActiveCrashId] = useState<string | null>(null);
  const [showFullStack, setShowFullStack] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /* NEW: RESIZABLE PANEL WIDTH */
  const MIN_WIDTH = 600;
  const MAX_WIDTH = 800;
  const [panelWidth, setPanelWidth] = useState(MIN_WIDTH);

  const activeCrash = crashList.find((c) => c.id === activeCrashId);

  const openCrash = (id: string) => {
    setActiveCrashId(id);
    setShowFullStack(false);
  };

  const closeCrash = () => {
    setActiveCrashId(null);
    setShowFullStack(false);
  };

  /* ---------------- DRAG TO RESIZE ---------------- */
  const startDrag = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = panelWidth;

    const onMove = (ev: MouseEvent) => {
      const newWidth = startWidth - (ev.clientX - startX);
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        setPanelWidth(newWidth);
      }
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  /* ---------------- UTILITIES ---------------- */
  const copyStack = async () => {
    if (!activeCrash?.StackTrace) return;
    await navigator.clipboard.writeText(activeCrash.StackTrace.join("\n"));
  };

  const exportCrash = async () => {
    if (!activeCrash) return;
    setIsExporting(true);
    try {
      const blob = new Blob([JSON.stringify(activeCrash, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeCrash.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const analyzeCrash = async () => {
    if (!activeCrash) return;
    setIsAnalyzing(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsAnalyzing(false);
  };

  /* ---------------- LIST ITEM ---------------- */
  const ListItem: React.FC<{ crash: Crash }> = ({ crash }) => (
    <li
      onClick={() => openCrash(crash.id)}
      className="w-full cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 hover:shadow transition-shadow flex items-start gap-3"
    >
      <div className={`rounded-md p-2 ${badgeBg(crash.level)} flex-shrink-0`}>
        <Bug size={18} className={`${badgeIconColor(crash.level)}`} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {crash.id}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {crash.description}
            </p>
          </div>

          <div className="flex items-start gap-2">
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadge(
                crash.level
              )}`}
            >
              {crash.level}
            </span>
            <ChevronRight size={16} className="text-slate-400 mt-1" />
          </div>
        </div>

        <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-2">
          <span>{crash.date}</span>
          <span>•</span>
          <span>{crash.location}</span>
        </div>
      </div>
    </li>
  );

  /* ---------------- PAGE LAYOUT ---------------- */
  return (
    <div className="relative flex h-full bg-transparent overflow-hidden">

      {/* LEFT SIDE LIST */}
      <div className="flex-1 flex flex-col h-full">
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Crash Reports</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspect recent crash events. Click an item to open details.
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {crashList.length} items
          </div>
        </div>

        <div className="px-4 pb-4 overflow-auto flex-1">
          <ul className="w-full space-y-2">
            {crashList.map((c) => (
              <ListItem key={c.id} crash={c} />
            ))}
          </ul>
        </div>
      </div>

      {/* RIGHT SIDE — RESIZABLE PANEL */}
{activeCrash && (
  <div
    className="relative h-full flex-shrink-0 z-30 transition-all duration-300"
    style={{ width: `${panelWidth}px` }}
  >
    {/* Resize handle */}
    <div
      onMouseDown={startDrag}
      className="absolute left-0 top-0 h-full w-1 cursor-ew-resize bg-transparent hover:bg-slate-400/20 z-50"
    />

    {/* Panel content */}
    <div className="relative h-full bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-xl flex flex-col">
      {/* PANEL CONTENT */}
        <div className="relative h-full bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 shadow-xl flex flex-col">
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <button
                onClick={closeCrash}
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
              <div>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Crash Details
                </div>
                <div className="font-medium text-sm">
                  {activeCrash?.id ?? "—"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyStack}
                className="px-2 py-1 rounded text-xs bg-slate-100 dark:bg-slate-800"
              >
                <Copy size={14} />
              </button>
              <button
                onClick={exportCrash}
                disabled={isExporting}
                className="px-2 py-1 rounded text-xs bg-indigo-600 text-white"
              >
                <Download size={14} />
              </button>
              <button
                onClick={analyzeCrash}
                disabled={isAnalyzing}
                className="px-2 py-1 rounded text-xs bg-purple-600 text-white"
              >
                <BrainCircuit size={14} />
              </button>
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-4 overflow-auto flex-1 space-y-4">
            {!activeCrash ? (
              <div className="text-sm text-slate-500">
                Select a crash to view details.
              </div>
            ) : (
              <>
                {/* SUMMARY CARD */}
                <div className="w-full bg-white dark:bg-slate-900 border border-slate-700 rounded-md p-3 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className={`rounded-md p-2 ${badgeBg(activeCrash.level)}`}>
                      <Bug size={20} className={badgeIconColor(activeCrash.level)} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{activeCrash.id}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        {activeCrash.description}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <div className="text-xs text-slate-500">Location</div>
                      <div className="font-medium">{activeCrash.location}</div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500">Date</div>
                      <div className="font-medium">{activeCrash.date}</div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500">Events</div>
                      <div className="font-medium">1</div>
                    </div>
                  </div>
                </div>

                {/* STACK TRACE */}
                {activeCrash.StackTrace ? (
                  <div className="w-full bg-white dark:bg-slate-900 border border-slate-700 rounded-md p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Info size={14} className="text-sky-500" />
                        <div className="text-sm font-semibold">Stack Trace</div>
                      </div>
                      <button
                        onClick={() => setShowFullStack((s) => !s)}
                        className="text-xs text-slate-500"
                      >
                        {showFullStack ? "Show Less" : "Show More"}
                      </button>
                    </div>

                    <pre className="text-xs max-h-64 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800 rounded">
                      {(showFullStack
                        ? activeCrash.StackTrace
                        : activeCrash.StackTrace.slice(0, 4)
                      ).join("\n")}
                    </pre>
                  </div>
                ) : null}

                {/* RAW JSON */}
                <div className="w-full bg-white dark:bg-slate-900 border border-slate-700 rounded-md p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Info size={14} className="text-sky-500" />
                      <div className="text-sm font-semibold">Raw JSON</div>
                    </div>
                    <span className="text-xs text-slate-500">JSON</span>
                  </div>

                  <pre className="text-xs max-h overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800 rounded">
                    {JSON.stringify(activeCrash, null, 2)}
                  </pre>
                </div>
              </>
            )}
          </div>

          {/* FOOTER */}
          <div className="px-4 py-2 border-t bg-slate-50 dark:bg-slate-900 text-xs flex justify-between">
            <span className="text-slate-500">Tip: Export to download crash JSON</span>
          </div>
        </div>
    </div>
  </div>
)}

    </div>
  );
};

/* ---------------- HELPERS ---------------- */
const badgeBg = (level: string) => {
  switch (level) {
    case "Fatal":
      return "bg-red-100 dark:bg-red-900/30";
    case "Error":
      return "bg-orange-100 dark:bg-orange-900/20";
    case "Warning":
      return "bg-yellow-100 dark:bg-yellow-900/20";
    default:
      return "bg-slate-100 dark:bg-slate-800";
  }
};

const badgeIconColor = (level: string) => {
  switch (level) {
    case "Fatal":
      return "text-red-600";
    case "Error":
      return "text-orange-600";
    case "Warning":
      return "text-yellow-500";
    default:
      return "text-slate-600 dark:text-slate-200";
  }
};

const getLevelBadge = (level: string) => {
  switch (level) {
    case "Fatal":
      return "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-300/30";
    case "Error":
      return "bg-orange-500/10 text-orange-700 dark:text-orange-300 border border-orange-300/30";
    case "Warning":
      return "bg-yellow-400/10 text-yellow-700 dark:text-yellow-300 border border-yellow-300/30";
    default:
      return "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200 border border-slate-200/60";
  }
};

export default CrashView;
