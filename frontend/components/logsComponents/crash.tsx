import React, { useEffect, useState } from "react";
import {
  Info,
  X,
  Bug,
  ChevronRight,
  Copy,
  Download,
  BrainCircuit,
  ChevronDown,
} from "lucide-react";
import { crashList, sampleCrashReport } from "../../services/mockData";
import { Crash } from "@/types";
import CrashlyticsUI from "./CrashlyticsComponent";

/* ---------------- MAIN COMPONENT ---------------- */
const CrashView: React.FC = () => {
  const [activeCrashId, setActiveCrashId] = useState<string | null>(null);
  const [showFullStack, setShowFullStack] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  // const [crashList, setCrashList] = useState<Crash[]>([]);


  useEffect(() => {
    // In real implementation, fetch crash list from backend API
    // setCrashList(crashList);

  }, []);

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
      className="w-full cursor-pointer bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 flex items-start gap-4 group transform hover:scale-[1.01]"
    >
      <div className={`rounded-xl p-3 ${badgeBg(crash.level)} flex-shrink-0 group-hover:scale-110 transition-transform`}>
        <Bug size={20} className={`${badgeIconColor(crash.level)}`} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {crash.id}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 truncate">
              {crash.description}
            </p>
          </div>

          <div className="flex items-start gap-2">
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${getLevelBadge(
                crash.level
              )}`}
            >
              {crash.level}
            </span>
            <ChevronRight size={16} className="text-zinc-400 group-hover:text-blue-500 dark:group-hover:text-blue-400 mt-1 group-hover:translate-x-1 transition-all" />
          </div>
        </div>

        <div className="mt-3 text-xs text-zinc-500 dark:text-zinc-400 flex flex-wrap gap-3">
          <span className="flex items-center gap-1">
            <div className="w-1 h-1 bg-zinc-400 rounded-full" />
            {crash.date}
          </span>
          <span className="flex items-center gap-1">
            <div className="w-1 h-1 bg-zinc-400 rounded-full" />
            {crash.location}
          </span>
        </div>
      </div>
    </li>
  );

  /* ---------------- PAGE LAYOUT ---------------- */
  return (
    <div className="relative flex h-full bg-transparent overflow-hidden">

      {/* LEFT SIDE LIST */}
      <div className="flex-1 flex flex-col h-full">
        <div className="px-6 py-5 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 bg-gradient-to-r from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900">
          <div>
            <h2 className="text-xl font-bold bg-gradient-to-r from-red-600 to-orange-600 dark:from-red-400 dark:to-orange-400 bg-clip-text text-transparent">Crash Reports</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
              Inspect recent crash events. Click an item to open details.
            </p>
          </div>
          <div className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-xs font-bold">
            {crashList.length} items
          </div>
        </div>

        <div className="mt-4 px-6 pb-6 overflow-auto flex-1">
          <ul className="w-full space-y-3">
            {crashList.map((c) => (
              <ListItem key={c.id} crash={c} />
            ))}
          </ul>
        </div>
      </div>

      {/* RIGHT SIDE — RESIZABLE PANEL */}


      {
        activeCrash && (
          // <StackTraceCard report={sampleCrash} />
          <CrashlyticsUI report={sampleCrashReport} />
        )
      }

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
      return "bg-white dark:bg-black";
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
      return "text-zinc-600 dark:text-zinc-200";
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
      return "bg-zinc-100 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-200 border border-zinc-200/60";
  }
};

export default CrashView;
