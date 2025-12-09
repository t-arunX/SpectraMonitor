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
  // Plus,
  Calendar,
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

  // Fetch Logs
  // useEffect(() => {
  //   let active = true;

  //   const fetchLogs = async () => {
  //     try {
  //       const newLogs = await apiClient.getLogs(deviceId);
  //       if (active) setLogs(newLogs);
  //       setisLoading(false);
  //     } catch (e) {
  //       console.error("Failed to load logs", e);
  //     }
  //   };

  //   fetchLogs();

  //   // const interval = setInterval(() => {
  //   //   if (!isPaused) fetchLogs();
  //   // }, 5000);

  //   return () => {
  //     active = false;
  //     // clearInterval(interval);
  //   };
  // }, [deviceId, isPaused]);

  // Auto-scroll
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;

    const onScroll = () => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 10) {
        console.log("Reached bottom!");
      }
    };

    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const el = containerRef.current;

    const isAtBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < 50; // threshold

    if (!isPaused && isAtBottom) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [logs, isPaused]);

  console.log("Rendered LogViewer with logs:", logs);

  const filteredLogs: LogEntry[] = logs.filter((log) => {
    const matchesText =
      !filter.trim() ||
      log.data?.toLowerCase().includes(filter.toLowerCase()) ||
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
        "border-red-500/60 bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-300",
      warn:
        "border-yellow-400/60 bg-yellow-100 dark:bg-yellow-400/10 text-yellow-800 dark:text-yellow-200",
      info:
        "border-sky-400/60 bg-sky-100 dark:bg-sky-400/10 text-sky-800 dark:text-sky-200",
      debug:
        "border-slate-500/60 bg-slate-200 dark:bg-slate-500/10 text-slate-800 dark:text-slate-200",
    }[level] ?? "border-slate-300 bg-slate-200 dark:bg-slate-600/20";
  };

  const getLevelColor = (level: string) => {
    return {
      error: "text-red-700 dark:text-red-400",
      warn: "text-yellow-700 dark:text-yellow-400",
      info: "text-sky-700 dark:text-sky-400",
      debug: "text-slate-700 dark:text-slate-400",
    }[level];
  };

  const copyLogToClipboard = (log: LogEntry) => {
    navigator.clipboard.writeText(JSON.stringify(log, null, 2)).catch(() => { });
  };

  /// simple dialog to show not implemented
  const showNotImplementedDialog = (message = "This feature is not yet implemented.") => {
    alert(message);
  };

  const fetchLogs = async (sessionId) => {
    try {
      setactiveSessionId(sessionId);
      function fixBrokenLogJson(line: string) {
        // Remove control chars (safe)
        line = line.replace(/[\x00-\x1F\x7F]/g, "");

        // Fix the broken "message" + "stackTrace" merge
        // Replace:  stackTrace":"   that appears INSIDE message
        line = line.replace(
          /"message":"(.*)"stackTrace":"(.*)","tag"/,
          (match, message, stack, tag) => {
            // Rebuild proper JSON sections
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
      console.log("Fetched session:", logsBySession);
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

        // setLogs(Array.isArray(newSession.data) ? newSession.data : []);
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
    <div className="flex h-full">
      <div className="relative flex flex-col h-full">
        <SessionSidebar deviceId={deviceId} onSelect={fetchLogs} onNewSession={() => {

        }} />
      </div>
      <div className="relative flex flex-col w-[calc(100%-280px)] h-full 
      bg-white dark:bg-slate-950 
      text-slate-800 dark:text-slate-200 
      border border-slate-300 dark:border-slate-800 
      rounded-lg shadow-sm overflow-hidden">

        {/* Clear confirmation */}
        {showClearConfirm && (
          <div className="absolute inset-0 z-40 bg-black/50 flex items-center justify-center backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-300 dark:border-slate-700 w-[320px] shadow-xl">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300 rounded-full mx-auto flex items-center justify-center mb-4">
                <Trash2 size={24} />
              </div>

              <h3 className="text-lg font-semibold text-center">Clear All Logs?</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 text-center mt-2">
                This action cannot be undone.
              </p>

              <div className="flex justify-center gap-4 mt-5">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmClear}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex items-center justify-between px-2 py-2 
        bg-slate-100 dark:bg-slate-950 
        border-b border-slate-300 dark:border-slate-800">

          {/* Left controls */}
          <div className="flex items-center gap-2">

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2 top-1.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Filter logs…"
                className="bg-white dark:bg-slate-900 
                text-slate-700 dark:text-slate-200
                border border-slate-300 dark:border-slate-700 
                placeholder:text-slate-400 dark:placeholder:text-slate-500 
                text-xs pl-7 pr-2 py-1.5 rounded-md
                w-52 md:w-64"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>

            {/* Level chips */}
            <div className="hidden md:flex items-center gap-1">
              {["all", "error", "warn", "info", "debug"].map((lf) => (
                <button
                  key={lf}
                  onClick={() => setLevelFilter(lf as any)}
                  className={`px-2 py-0.5 rounded-full text-[11px] border transition-colors
                  ${levelFilter === lf
                      ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white border-slate-400 dark:border-slate-600"
                      : "bg-slate-200 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-300 dark:hover:bg-slate-800"
                    }
                `}
                >
                  {lf.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Clear */}
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-3 py-1 bg-red-100 dark:bg-red-500/10
              text-red-700 dark:text-red-400
              hover:bg-red-200 dark:hover:bg-red-500
              hover:text-red-900 dark:hover:text-white
              rounded text-xs flex items-center gap-1"
            >
              <Trash2 size={14} /> Clear
            </button>

            {/* Pause / Live */}
            <button
              onClick={() => setPaused(!isPaused)}
              className={`px-2 py-1 border rounded text-xs flex items-center gap-1 transition-colors
              ${isPaused
                  ? "text-yellow-700 dark:text-yellow-300 bg-yellow-200 dark:bg-yellow-500/10 border-yellow-400/40"
                  : "text-emerald-700 dark:text-emerald-300 bg-emerald-200 dark:bg-emerald-500/10 border-emerald-500/40"
                }
            `}
            >
              {isPaused ? <Pause size={14} /> : <Play size={14} />}
              {isPaused ? "Paused" : "Live"}
            </button>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-600 dark:text-slate-500">
              {logs.length} events
            </span>

            <button
              onClick={handleSummarize}
              className="flex items-center gap-1 px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white text-xs rounded"
            >
              <FileText size={14} /> Summary
            </button>

            <button
              onClick={handleAnalyze}
              className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded"
            >
              <BrainCircuit size={14} /> AI
            </button>
          </div>
        </div>

        {/* Summary Panel */}
        {summary && (
          <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border-b border-slate-300 dark:border-slate-800 text-xs max-h-40 overflow-y-auto">
            <div className="flex justify-between mb-1">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <FileText size={14} /> Summary
              </h4>
              <button
                onClick={() => setSummary(null)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
              >
                ×
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-700 dark:text-slate-300">
              {summary}
            </pre>
          </div>
        )}

        {/* AI Panel */}
        {aiAnalysis && (
          <div className="p-3 bg-indigo-100 dark:bg-indigo-950/40 border-b border-indigo-300 dark:border-indigo-500/30 text-xs max-h-40 overflow-y-auto">
            <div className="flex justify-between mb-1">
              <h4 className="font-semibold text-indigo-800 dark:text-indigo-200 flex items-center gap-1">
                <BrainCircuit size={14} /> AI Analysis
              </h4>
              <button
                onClick={() => setAiAnalysis(null)}
                className="text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-white"
              >
                ×
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-[11px] text-indigo-700 dark:text-indigo-200">
              {aiAnalysis}
            </pre>
          </div>
        )}


        {/* Skeleton Loader (fade out when done) */}
        {isLoading && <div className="relative w-full h-full">

          {/* YOUR REAL CONTENT */}
          <div
            className={`
      transition-opacity duration-500
      ${isLoading ? "opacity-00" : "opacity-100"}`}
          >
            {/* (content) */}
          </div>

          {/* SKELETON OVERLAY */}
          <div
            className={`
      absolute inset-0 transition-opacity duration-500
      ${isLoading ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
    `}
          >
            <div className="flex flex-col h-full bg-white dark:bg-slate-950 
                    border border-slate-200 dark:border-slate-800 
                    rounded-lg shadow-sm p-4 space-y-4">

              {/* HEADER skeleton */}
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="h-8 w-24 rounded bg-slate-300 dark:bg-slate-700 animate-pulse" />
                  <div className="h-8 w-20 rounded bg-slate-300 dark:bg-slate-700 animate-pulse delay-75" />
                </div>
                <div className="h-8 w-24 rounded bg-slate-300 dark:bg-slate-700 animate-pulse delay-100" />
              </div>

              {/* BODY skeleton */}
              <div className="space-y-2 overflow-auto flex-1 pr-1">
                {Array.from({ length: 35 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-3 w-full rounded bg-slate-300 dark:bg-slate-700 animate-pulse"
                    style={{ animationDelay: `${(i % 5) * 80}ms` }}
                  />
                ))}
              </div>

              {/* FOOTER skeleton */}
              <div className="h-6 w-1/2 mx-auto rounded bg-slate-300 dark:bg-slate-700 animate-pulse delay-150 opacity-70" />
            </div>
          </div>

        </div>}
        

        {/* Logs List */}
            <div className="flex-1 overflow-y-auto p-2 font-mono text-[11px]">

              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className="flex items-start gap-2 px-2 py-1 rounded cursor-pointer
              hover:bg-slate-200 dark:hover:bg-slate-800/60 transition-colors"
                >
                  {/* Timestamp */}
                  <span className="text-slate-600 dark:text-slate-500 min-w-[50px]">
                    {/* with date and time */}
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>

                  {/* Level */}
                  <span
                    className={`min-w-[30px] text-center uppercase font-semibold text-[10px] border rounded-full px-1 ${getLevelBadge(
                      log.level || "debug"
                    )}`}
                  >
                    {log.level || "debug"}
                  </span>


                  {/* Tag */}
                  {log.tag && (
                    <span className="text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded px-1 text-[10px]">
                      {log.tag}
                    </span>
                  )}

                  {/* Message */}
                  <span className="text-slate-800 dark:text-slate-100 break-all flex-1">
                    {log.data}
                  </span>
                </div>
              ))}

              {logsError.length === 0 && filteredLogs.length === 0 && (
                <div className="text-center text-slate-600 dark:text-slate-500 mt-10 text-xs">
                  No logs match the filters
                </div>
              )}

              {logsError.length > 0 && (
                <div className="flex flex-col h-full items-center justify-center mt-10 text-center px-4 animate-fade-in">

                  {/* Illustration */}
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/748/748122.png"
                    alt="Error"
                    className="w-12 h-12 opacity-70 dark:invert mb-3"
                  />

                  {/* Title */}
                  <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">
                    Something went wrong
                  </h3>

                  {/* Error Message */}
                  <pre className="text-[14px] text-slate-300 dark:text-slate-400 mt-2 max-w-s">
                    {logsError}
                  </pre>

                  {/* Retry button (optional) */}
                  <button
                    onClick={() => {
                      fetchLogs(activeSessionId);
                    }}
                    className="mt-4 px-4 py-1.5 text-xs bg-slate-200 dark:bg-slate-800 
                 hover:bg-slate-300 dark:hover:bg-slate-700 
                 rounded-md text-slate-700 dark:text-slate-300"
                  >
                    Retry
                  </button>

                </div>
              )}
              <div ref={bottomRef} />
            </div>


        {/* Slide-in detail panel */}
        {selectedLog && (
          <div className="absolute inset-y-0 right-0 w-full sm:w-[400px] bg-white dark:bg-slate-950 border-l border-slate-300 dark:border-slate-800 shadow-xl flex flex-col">

            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-300 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span className="text-sm font-semibold">Log Details</span>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-700 dark:text-slate-400 hover:text-black dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3 flex-1 overflow-y-auto text-[11px] space-y-3">

              <DetailRow label="Timestamp" value={selectedLog.timestamp} />

              <DetailRow
                label="Level"
                value={selectedLog.level}
                valueClass={getLevelColor(selectedLog.level)}
              />

              {selectedLog.tag && (
                <DetailRow label="Tag" value={selectedLog.tag} />
              )}

              {/* Message */}
              <div>
                <span className="text-slate-600 dark:text-slate-400 block mb-1">
                  Message
                </span>
                <pre className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded p-2 text-[11px] text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
                  {selectedLog.data}
                </pre>
              </div>

              {/* Raw JSON */}
              <div>
                <span className="text-slate-600 dark:text-slate-400 block mb-1">
                  Raw JSON
                </span>
                <pre className="bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded p-2 text-[11px] text-slate-800 dark:text-slate-100 whitespace-pre-wrap max-h-40 overflow-auto">
                  {JSON.stringify(selectedLog, null, 2)}
                </pre>
              </div>
            </div>

            <div className="px-3 py-2 border-t border-slate-300 dark:border-slate-800 bg-slate-200 dark:bg-slate-900 flex justify-between items-center">
              <button
                onClick={() => copyLogToClipboard(selectedLog)}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-slate-300 dark:bg-slate-800 hover:bg-slate-400 dark:hover:bg-slate-700"
              >
                <Copy size={12} /> Copy
              </button>
              <span className="text-[10px] text-slate-600 dark:text-slate-500">
                Click close to return
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Subcomponent for cleaner detail rows
const DetailRow = ({
  label,
  value,
  valueClass = "",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) => (
  <div className="flex justify-between">
    <span className="text-slate-600 dark:text-slate-400">{label}</span>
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

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const [sessions, setSessions] = useState<SessionCard[]>([]);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const sessions = await apiClient.getSessions(deviceId);
        setSessions(sessions);
      } catch (e) {
        console.error("Failed to load sessions", e);
      }
      // Auto-scroll to active session
    }
    fetchSessions();
  }, []);

  return (
    <div className="
        w-72 h-full bg-white dark:bg-slate-900 
        border-r border-slate-200 dark:border-slate-800 
        flex flex-col
    ">

      {/* Header */}
      <div className="
        flex items-center justify-between 
        px-4 py-3 
        border-b border-slate-200 dark:border-slate-800
        bg-slate-50 dark:bg-slate-900/80
      ">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          <span className="font-semibold text-sm">Sessions</span>
        </div>

        {/* <button
          onClick={onNewSession}
          className="
            p-1.5 rounded-md 
            bg-slate-200/60 dark:bg-slate-800 
            hover:bg-slate-300 dark:hover:bg-slate-700 
            transition-colors
          "
        >
          <Plus className="w-4 h-4" />
        </button> */}
      </div>

      <div className="relative w-50 mx-2 max-w-xs">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 
               text-slate-500 dark:text-slate-400 transition-colors"
        />

        <input
          type="text"
          placeholder="Search logs…"
          className="
      w-full
      pl-9 pr-3 py-2
      text-xs
      bg-white dark:bg-slate-900
      text-slate-700 dark:text-slate-200
      border border-slate-300 dark:border-slate-700
      rounded-lg shadow-sm
      placeholder:text-slate-400 dark:placeholder:text-slate-500

      focus:outline-none
      focus:ring-2 focus:ring-indigo-500/50
      dark:focus:ring-indigo-400/40
      focus:border-indigo-500 dark:focus:border-indigo-400
      
      transition-all duration-300
    "
          onChange={(e) => console.log(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-1 flex-wrap mx-2 mt-2">

        {/* FROM */}
        <div className="flex items-center gap-1">
          <input
            type="date"
            className="
        h-8 px-1.5
        text-[12px]
        bg-white dark:bg-slate-900
        border border-slate-300 dark:border-slate-700
        text-slate-700 dark:text-slate-400
        rounded
        focus:outline-none focus:ring-1 focus:ring-indigo-500/40
      "
          />
        </div>
        <span className="text-[10px] text-slate-600 dark:text-slate-400">
          TO
        </span>
        {/* TO */}
        <div className="flex items-center gap-1">
          <input
            type="date"
            className="
        h-8 px-1.5
        text-[12px]
        bg-white dark:bg-slate-900
        border border-slate-300 dark:border-slate-700
        text-slate-700 dark:text-slate-400
        rounded
        focus:outline-none focus:ring-1 focus:ring-indigo-500/40
      "
          />
        </div>

      </div>



      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1 no-scrollbar">

        {sessions.length === 0 && (
          <div className="text-xs text-slate-500 text-center mt-10 opacity-70">
            No sessions yet. Create one!
          </div>
        )}

        {sessions.map((s) => {
          const isActive = s.id === currentSessionId;

          return (
            <>
              <button
                key={s.id}
                onClick={() => {
                  onSelect(s.id);
                  setCurrentSessionId(s.id);
                }}
                className={`
              w-full text-left px-4 py-3 rounded-xl transition-all duration-200 relative overflow-hidden
              group border shadow-sm
              ${isActive
                    ? "bg-gradient-to-r from-indigo-600 to-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-700/20 ring-2 ring-indigo-400"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }
              ${sessions[0].id === s.id ? "" : "mt-3"}
              `}
                style={{
                  boxShadow: isActive
                    ? "0 4px 24px 0 rgba(99,102,241,0.15)"
                    : undefined,
                }}
              >
                {/* Glow effect for active */}
                {isActive && (
                  <span className="absolute inset-0 bg-indigo-400/10 blur-lg rounded-xl pointer-events-none" />
                )}

                <div className="flex justify-between items-start">
                  {/* Title */}
                  <p className={`font-semibold text-[15px] truncate ${isActive ? "text-white" : "text-slate-800 dark:text-slate-200"}`}>
                    {s.title}
                  </p>

                  {/* Timestamp */}
                  <span
                    className={`
              text-[11px] ml-2 flex items-center gap-1 whitespace-nowrap
              ${isActive ? "text-indigo-100" : "text-slate-500 dark:text-slate-400"}
              `}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(s.timestamp).toLocaleDateString([], { day: "2-digit", month: '2-digit', hour: "2-digit", minute: "2-digit", })}
                  </span>
                </div>

                {/* Preview text */}
                <p
                  className={`
              text-xs mt-1 line-clamp-2 leading-snug 
              ${isActive ? "text-indigo-100" : "text-slate-500 dark:text-slate-400"}
              `}
                >
                  {s.preview}
                </p>
              </button>
              <div></div>
            </>
          );
        })}
      </div>

    </div>
  );
};

export default LogViewer;
