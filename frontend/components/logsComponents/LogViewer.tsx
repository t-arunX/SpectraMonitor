import React, { use, useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Trash2,
  Search,
  BrainCircuit,
  FileText,
  X,
  Info,
  Copy,
  Clock,
  MessageSquare,
  Plus,
  Calendar,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { analyzeLogs, summarizeLogs } from "../../services/geminiService";
import { apiClient } from "../../services/apiClient";
import { LogEntry, LogsPage, Props, SessionCard } from "@/types";


interface LogViewerProps {
  logs: LogEntry[];
  isPaused: boolean;
  deviceId: string;
  onSetLogs: (logs: LogEntry[]) => void;
  setPaused: (paused: boolean) => void;
  onClear: () => void;
  isLoading?: boolean;
}

const LogViewer: React.FC<LogViewerProps> = ({
  deviceId,
  isPaused,
  setPaused,
  onClear,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState<
    "all" | "error" | "warn" | "info" | "debug"
  >("all");

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeSessionId, setactiveSessionId] = useState<String | null>(null);
  const [isLoading, setisLoading] = useState(false);


  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  const [logsError, setlogsError] = useState<string>(``);

  // Auto-scroll
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const el = containerRef.current;

    const isAtBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < 100; // threshold

    if (!isPaused && isAtBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [logs, isPaused]);

  const filteredLogs: LogEntry[] = logs.filter((log) => {
    const logMessage = typeof log.data === 'object' ? JSON.stringify(log.data) : log.data;
    const matchesText =
      !filter.trim() ||
      logMessage?.toLowerCase().includes(filter.toLowerCase()) ||
      log.tag?.toLowerCase().includes(filter.toLowerCase());

    const matchesLevel =
      levelFilter === "all" ? true : log.level?.toLowerCase() === levelFilter;

    return matchesText && matchesLevel;
  });

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);
    try {
      const result = await analyzeLogs(logs.slice(-50));
      setAiAnalysis(result);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSummarize = async () => {
    setIsSummarizing(true);
    setSummary(null);
    try {
      const result = await summarizeLogs(logs);
      setSummary(result);
    } finally {
      setIsSummarizing(false);
    }
  };

  const confirmClear = () => {
    onClear();
    setShowClearConfirm(false);
    setSelectedLog(null);
  };

  const getLevelBadge = (level: string) => {
    return {
      error:
        "border-red-500/60 bg-red-500/10 text-red-500",
      warn:
        "border-yellow-400/60 bg-yellow-400/10 text-yellow-400",
      info:
        "border-sky-400/60 bg-sky-400/10 text-sky-400",
      debug:
        "border-slate-500/60 bg-slate-500/10 text-slate-400",
    }[level] ?? "border-slate-300 bg-slate-200 dark:bg-slate-600/20";
  };

  const getLevelColor = (level: string) => {
    return {
      error: "text-red-500",
      warn: "text-yellow-500",
      info: "text-sky-500",
      debug: "text-slate-500",
    }[level];
  };

  const copyLogToClipboard = (log: LogEntry) => {
    navigator.clipboard.writeText(JSON.stringify(log, null, 2)).catch(() => { });
  };

  const showNotImplementedDialog = (message = "This feature is not yet implemented.") => {
    alert(message);
  };

  const fetchLogs = async (sessionId) => {
    try {
      setactiveSessionId(sessionId);
      function fixBrokenLogJson(line: string) {
        line = line.replace(/[\x00-\x1F\x7F]/g, "");
        line = line.replace(
          /"message":"(.*)"stackTrace":"(.*)","tag"/,
          (match, message, stack, tag) => {
            const fixedMessage = message.replace(/"/g, '\\"');
            const fixedStack = stack.replace(/"/g, '\\"');
            return `"message":"${fixedMessage}","stackTrace":"${fixedStack}","tag"`;
          }
        );
        return JSON.parse(line);
      }

      setLogs([]);
      setisLoading(true);
      const logsBySession = await apiClient.getLogsBySessionId(sessionId);
      if (typeof logsBySession === "string") {
        setlogsError(logsBySession as string);
      } else {
        const parsedData: LogEntry[] = (logsBySession as LogsPage).data.map((log) => {
          try {
            log.data = fixBrokenLogJson(log.data);
          } catch { }
          return {
            id: log.id,
            timestamp: log.timestamp,
            level: log.level,
            data: log.data,
            raw: log.raw,
            tag: log.tag,
            isAnomaly: log.isAnomaly,
          };
        });
        setLogs(parsedData);
        setlogsError(``);
      }
    } catch (e) {
      console.error("Failed to load session logs", e);
      showNotImplementedDialog("Something went wrong");
    } finally {
      setisLoading(false);
    }
  };

  return (
    <div className="flex h-full gap-4 bg-slate-100 dark:bg-slate-950 p-4 font-sans">
      <SessionSidebar deviceId={deviceId} onSelect={fetchLogs} onNewSession={() => { }} />
      <div className="relative flex flex-col flex-1 h-full bg-white dark:bg-slate-900 
      text-slate-800 dark:text-slate-200 
      border border-slate-200 dark:border-slate-800 
      rounded-xl shadow-lg shadow-slate-300/20 dark:shadow-black/20 overflow-hidden">

        {showClearConfirm && (
          <div className="absolute inset-0 z-40 bg-black/50 flex items-center justify-center backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-300 dark:border-slate-700 w-[320px] shadow-xl">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300 rounded-full mx-auto flex items-center justify-center mb-4">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-semibold text-center">Clear All Logs?</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 text-center mt-2">
                This action cannot be undone.
              </p>
              <div className="flex justify-center gap-4 mt-6">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 w-24"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmClear}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 w-24"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-2 
        bg-slate-50/50 dark:bg-slate-950/50 
        border-b border-slate-200 dark:border-slate-800">

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Filter logs…"
                className="bg-white dark:bg-slate-800/50 
                text-slate-700 dark:text-slate-200
                border border-slate-300 dark:border-slate-700 
                placeholder:text-slate-400 dark:placeholder:text-slate-500 
                text-sm pl-9 pr-3 py-1.5 rounded-lg
                w-52 md:w-64 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
            <div className="hidden md:flex items-center gap-1 p-1 bg-slate-200 dark:bg-slate-800/60 rounded-lg">
              {["all", "error", "warn", "info", "debug"].map((lf) => (
                <button
                  key={lf}
                  onClick={() => setLevelFilter(lf as any)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors
                  ${levelFilter === lf
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50"
                    }
                `}
                >
                  {lf.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaused(!isPaused)}
              className={`px-3 py-1.5 border rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors
              ${isPaused
                  ? "text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30"
                  : "text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-500/10 border-green-300 dark:border-green-500/30"
                }
            `}
            >
              {isPaused ? <Pause size={14} /> : <Play size={14} />}
              {isPaused ? "Paused" : "Live"}
            </button>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-3 py-1.5 bg-red-100 dark:bg-red-500/10
              text-red-700 dark:text-red-300
              hover:bg-red-200 dark:hover:bg-red-500/20
              rounded-lg text-xs flex items-center gap-1.5 font-semibold"
            >
              <Trash2 size={14} /> Clear
            </button>
            <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 mx-1"></div>
            <button
              onClick={handleSummarize}
              disabled={isSummarizing || logs.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText size={14} /> Summary
            </button>
            {/* <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || logs.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <BrainCircuit size={14} /> AI
            </button> */}
          </div>
        </div>

        {summary && (
          <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 text-sm max-h-48 overflow-y-auto">
            <div className="flex justify-between items-center mb-1">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <FileText size={14} /> Summary
              </h4>
              <button
                onClick={() => setSummary(null)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-300">
              {summary}
            </pre>
          </div>
        )}

        {aiAnalysis && (
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border-b border-indigo-200 dark:border-indigo-500/30 text-sm max-h-48 overflow-y-auto">
            <div className="flex justify-between items-center mb-1">
              <h4 className="font-semibold text-indigo-800 dark:text-indigo-200 flex items-center gap-1.5">
                <BrainCircuit size={14} /> AI Analysis
              </h4>
              <button
                onClick={() => setAiAnalysis(null)}
                className="text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-xs text-indigo-700 dark:text-indigo-200">
              {aiAnalysis}
            </pre>
          </div>
        )}

        {isLoading &&
          (<div className="flex-1 overflow-hidden">
            <div className="flex flex-col h-full p-4 space-y-4">
              <div className="space-y-2.5 animate-pulse">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="flex items-center w-full space-x-2">
                    <div className="h-2.5 bg-gray-200 rounded-full dark:bg-gray-700 w-32"></div>
                    <div className="h-2.5 bg-gray-300 rounded-full dark:bg-gray-600 w-24"></div>
                    <div className="h-2.5 bg-gray-300 rounded-full dark:bg-gray-600 w-full"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>)
        }

        <div ref={containerRef} className="flex-1 overflow-y-auto font-mono text-xs p-2">
          {!isLoading && filteredLogs.map((log) => (
            <div
              key={log.id}
              onClick={() => setSelectedLog(log)}
              className="grid grid-cols-[auto_auto_auto_1fr] items-start gap-x-3 px-2 py-1.5 rounded-lg cursor-pointer
              hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            >
              <span className="text-slate-500 dark:text-slate-500 whitespace-nowrap">
                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span
                className={`min-w-[40px] text-center uppercase font-bold text-[10px] border rounded-full px-1.5 py-0.5 ${getLevelBadge(
                  log.level || "debug"
                )}`}
              >
                {log.level || "debug"}
              </span>
              {log.tag && (
                <span className="text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-md px-1.5 py-0.5 text-[10px] font-semibold">
                  {log.tag}
                </span>
              )}
              {!log.tag && <span />}
              <span className="text-slate-800 dark:text-slate-200 break-words whitespace-pre-wrap">
                {typeof log.data === 'object' ? JSON.stringify(log.data) : log.data}
              </span>
            </div>
          ))}

          {!isLoading && logsError.length === 0 && filteredLogs.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 dark:text-slate-400">
              <MessageSquare size={40} className="mb-4 opacity-50" />
              <h3 className="text-lg font-semibold">No Logs Found</h3>
              <p className="text-sm">No logs match the current filters, or the session is empty.</p>
            </div>
          )}

          {!isLoading && logsError.length > 0 && (
            <div className="flex flex-col h-full items-center justify-center text-center px-4 animate-fade-in">
              <img
                src="https://cdn-icons-png.flaticon.com/512/748/748122.png"
                alt="Error"
                className="w-16 h-16 opacity-70 dark:invert mb-4"
              />
              <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">
                Something went wrong
              </h3>
              <pre className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md bg-slate-100 dark:bg-slate-800 p-3 rounded-lg">
                {logsError}
              </pre>
              <button
                onClick={() => {
                  fetchLogs(activeSessionId);
                }}
                className="mt-6 px-4 py-2 text-sm bg-indigo-600 text-white
                 hover:bg-indigo-700
                 rounded-lg"
              >
                Retry
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {selectedLog && (
          <div className="absolute inset-y-0 right-0 w-full md:w-[450px] lg:w-[550px] bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <span className="text-md font-semibold">Log Details</span>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-600 dark:text-slate-400 hover:text-black dark:hover:text-white p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto text-sm space-y-4">
              <DetailRow label="Timestamp" value={new Date(selectedLog.timestamp).toLocaleString()} />
              <DetailRow
                label="Level"
                value={selectedLog.level.toUpperCase()}
                valueClass={`${getLevelColor(selectedLog.level)} font-bold`}
              />
              {selectedLog.tag && (
                <DetailRow label="Tag" value={selectedLog.tag} />
              )}
              <div>
                <span className="text-slate-500 dark:text-slate-400 block mb-1 font-semibold">
                  Message
                </span>
                <pre className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap font-mono">
                  {typeof selectedLog.data === 'object' ? JSON.stringify(selectedLog.data, null, 2) : selectedLog.data}
                </pre>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block mb-1 font-semibold">
                  Raw JSON
                </span>
                <pre className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap max-h-60 overflow-auto font-mono">
                  {JSON.stringify(selectedLog, null, 2)}
                </pre>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/80 flex justify-between items-center">
              <button
                onClick={() => copyLogToClipboard(selectedLog)}
                className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700"
              >
                <Copy size={14} /> Copy JSON
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DetailRow = ({
  label,
  value,
  valueClass = "",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) => (
  <div className="flex justify-between items-center">
    <span className="text-slate-500 dark:text-slate-400 font-semibold">{label}</span>
    <span className={`text-slate-800 dark:text-slate-100 ${valueClass}`}>
      {value}
    </span>
  </div>
);


const SessionSidebar: React.FC<Props> = ({
  deviceId,
  onSelect,
  onNewSession
}) => {

  const [sessions, setSessions] = useState<SessionCard[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const fetchedSessions = await apiClient.getSessions(deviceId);
        setSessions(fetchedSessions);
        if (fetchedSessions.length > 0) {
          const latestSessionId = fetchedSessions[0].id;
          setActiveSessionId(latestSessionId);
          onSelect(latestSessionId);
        }
      } catch (e) {
        console.error("Failed to load sessions", e);
      }
    }
    fetchSessions();
  }, [deviceId]);

  const handleSelect = (sessionId: string) => {
    setActiveSessionId(sessionId);
    onSelect(sessionId);
  }

  return (
    <div className="w-80 h-full bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          <span className="font-semibold text-md">Sessions</span>
        </div>
        <button
          onClick={onNewSession}
          className="p-1.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-slate-200 dark:border-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search sessions…"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg placeholder:text-slate-400 dark:placeholder:text-slate-500
            focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
            onChange={(e) => console.log(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between gap-2 mt-3 text-xs">
          <input type="date" className="h-8 px-2 text-xs bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500/40" />
          <span className="text-slate-500">-</span>
          <input type="date" className="h-8 px-2 text-xs bg-slate-100 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500/40" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 no-scrollbar">
        {sessions.length === 0 && (
          <div className="text-sm text-slate-500 text-center mt-10 opacity-70 px-4">
            No sessions found. Start a new session to begin logging.
          </div>
        )}

        {sessions.map((s) => {
          const isActive = s.id === activeSessionId;
          return (
            <button
              key={s.id}
              onClick={() => handleSelect(s.id)}
              className={`w-full text-left px-3 py-3 rounded-lg transition-all duration-200 border
              ${isActive
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20"
                  : "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600"
                }
            `}
            >
              <div className="flex justify-between items-start">
                <p className={`font-semibold text-sm truncate ${isActive ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                  {s.title}
                </p>
                <span className={`text-xs ml-2 flex items-center gap-1 whitespace-nowrap ${isActive ? "text-indigo-200" : "text-slate-500 dark:text-slate-400"}`}>
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(s.timestamp).toLocaleDateString([], { day: "2-digit", month: 'short' })}
                </span>
              </div>
              <p className={`text-xs mt-1.5 line-clamp-2 leading-snug ${isActive ? "text-indigo-100" : "text-slate-500 dark:text-slate-400"}`}>
                {s.preview}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LogViewer;
