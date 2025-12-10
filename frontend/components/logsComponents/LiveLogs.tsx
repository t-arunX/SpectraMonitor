import React, { useEffect, useRef, useState } from "react";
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
    Loader2,
} from "lucide-react";
import { useMqttStore } from "./MqttClient";
import { Props, SessionCard } from "@/types";


interface LogViewerProps {
    logs: LogEntry[];
    isPaused: boolean;
    deviceId: string;
    onSetLogs: (logs: LogEntry[]) => void;
    setPaused: (paused: boolean) => void;
    onClear: () => void;
    isLoading?: boolean;
}

const LiveLogViewer: React.FC<LogViewerProps> = ({
    deviceId,
    isPaused,
    setPaused,
    onClear,
}) => {
    const bottomRef = useRef<HTMLDivElement>(null);
    const [filter, setFilter] = useState("");
    const [levelFilter, setLevelFilter] = useState<"all" | "error" | "warn" | "info" | "debug">("all");

    const [isLoading, setisLoading] = useState(false);

    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

    const [summary, setSummary] = useState<string | null>(null);

    const [showClearConfirm, setShowClearConfirm] = useState(false);

    const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

    // for mttq
    const [isMqttLoading, setisMqttLoading] = useState(true);
    //

    // connect mqtt
    const { connected, messages, setMessages } = useMqttStore();


    // Auto-scroll
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (connected) {
            setisMqttLoading(false);
        }

        if (!containerRef.current) return;

        const el = containerRef.current;

        const isAtBottom =
            el.scrollHeight - el.scrollTop - el.clientHeight < 50; // threshold

        if (!isAtBottom) {
            el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
        }
    }, [messages, isPaused, connected]);

    const filteredLogs: LogEntry[] = messages.filter((log) => {
        const matchesText =
            !filter.trim() ||
            log.message?.toLowerCase().includes(filter.toLowerCase()) ||
            log.tag?.toLowerCase().includes(filter.toLowerCase());

        const matchesLevel = levelFilter === "all" ? true : log.level?.toLowerCase() === levelFilter;

        return matchesText && matchesLevel;
    });

    const confirmClear = () => {
        messages.length = 0;
        // onClear();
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
                "border-zinc-500/60 bg-zinc-200 dark:bg-zinc-500/10 text-zinc-800 dark:text-zinc-200",
        }[level] ?? "border-zinc-300 bg-zinc-200 dark:bg-zinc-600/20";
    };

    const getLevelColor = (level: string) => {
        return {
            error: "text-red-700 dark:text-red-400",
            warn: "text-yellow-700 dark:text-yellow-400",
            info: "text-sky-700 dark:text-sky-400",
            debug: "text-zinc-700 dark:text-zinc-400",
        }[level];
    };

    const copyLogToClipboard = (log: LogEntry) => {
        navigator.clipboard.writeText(JSON.stringify(log, null, 2)).catch(() => { });
    };

    if (isLoading) {
        return (
            <div className="flex flex-col h-full bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-lg shadow-sm overflow-hidden p-4 space-y-2">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex gap-2">
                        <div className="w-24 h-8 bg-zinc-300 dark:bg-zinc-800 rounded animate-pulse" />
                        <div className="w-24 h-8 bg-zinc-300 dark:bg-zinc-800 rounded animate-pulse" />
                    </div>
                    <div className="w-24 h-8 bg-zinc-300 dark:bg-zinc-800 rounded animate-pulse" />
                </div>
                {Array.from({ length: 10 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-6 bg-zinc-300 dark:bg-zinc-800 rounded animate-pulse w-full opacity-60"
                    />
                ))}
            </div>
        );
    }

    if (isMqttLoading) {
        return (
            <div className="relative flex flex-col h-full overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div
                        className="px-6 py-5 rounded-xl shadow-lg
        bg-white dark:bg-black 
        flex flex-col items-center gap-3"
                    >
                        <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />

                        <p className="text-sm text-zinc-700 dark:text-zinc-300">
                            Establishing Connection
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // <div className="relative flex flex-col h-full">
    //     <SessionSidebar activeId="" onSelect={function (id: string): void {
    //       throw new Error("Function not implemented.");
    //     } } sessions={[]} onNewSession={function (): void {
    //       throw new Error("Function not implemented.");
    //     } } />
    //   </div>

    return (
        <div className="flex h-full">
            <div className="relative flex flex-col w-full h-full 
      bg-white dark:bg-zinc-950 
      text-zinc-800 dark:text-zinc-200 
      border border-zinc-300 dark:border-zinc-800 
      rounded-lg shadow-sm overflow-hidden">

                {/* Clear confirmation */}
                {showClearConfirm && (
                    <div className="absolute inset-0 z-40 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                        <div className="bg-white dark:bg-black p-6 rounded-xl border border-zinc-300 dark:border-zinc-700 w-[320px] shadow-xl">
                            <div className="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-300 rounded-full mx-auto flex items-center justify-center mb-4">
                                <Trash2 size={24} />
                            </div>

                            <h3 className="text-lg font-semibold text-center">Clear All Logs?</h3>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 text-center mt-2">
                                This action cannot be undone.
                            </p>

                            <div className="flex justify-center gap-4 mt-5">
                                <button
                                    onClick={() => setShowClearConfirm(false)}
                                    className={`px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300`}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={
                                        () => {
                                            // confirmClear();
                                            confirmClear();
                                            setShowClearConfirm(false);
                                        }
                                    }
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
        bg-zinc-100 dark:bg-zinc-950 
        border-b border-zinc-300 dark:border-zinc-800">

                    {/* Left controls */}
                    <div className="flex items-center gap-2">

                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-2 top-1.5 w-4 h-4 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Filter logs…"
                                className="bg-white dark:bg-black 
                text-zinc-700 dark:text-zinc-200
                border border-zinc-300 dark:border-zinc-700 
                placeholder:text-zinc-400 dark:placeholder:text-zinc-500 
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
                                            ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white border-zinc-400 dark:border-zinc-600"
                                            : "bg-zinc-200 dark:bg-black text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-600 hover:bg-zinc-300 dark:hover:bg-zinc-800"
                                        }
                `}
                                >
                                    {lf.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        {/* Clear */}
                        <button
                            onClick={messages.length === 0 ? null : () => setShowClearConfirm(true)}
                            className={`px-3 py-1 bg-red-100 dark:bg-red-500/10
              text-red-700 dark:text-red-400
               ${messages.length === 0 ? '' : "hover:bg-red-200 dark:hover:bg-red-500 hover:text-red-900 dark:hover:text-white"}
              rounded text-xs flex items-center gap-1
              ${messages.length === 0 ? 'opacity-50 cursor-not-allowed' : null}
              `}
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
                        <span className="text-[11px] text-zinc-600 dark:text-zinc-500">
                            {messages.length} events
                        </span>
                    </div>
                </div>

                {/* Summary Panel */}
                {summary && (
                    <div className="p-3 bg-zinc-100 dark:bg-black/50 border-b border-zinc-300 dark:border-zinc-800 text-xs max-h-40 overflow-y-auto">
                        <div className="flex justify-between mb-1">
                            <h4 className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                                <FileText size={14} /> Summary
                            </h4>
                            <button
                                onClick={() => setSummary(null)}
                                className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-white"
                            >
                                ×
                            </button>
                        </div>
                        <pre className="whitespace-pre-wrap font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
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

                {/* logs */}
                <div
                    ref={containerRef}
                    className="flex-1 overflow-y-auto px-2 py-1 space-y-1"
                >
                    {filteredLogs.length === 0 && (
                        <div className="text-center text-zinc-600 dark:text-zinc-500 mt-10 text-xs">
                            No logs match the filters
                        </div>
                    )}

                    {filteredLogs.map((log: LogEntry) => (
                        <div
                            key={log.id}
                            onClick={() => setSelectedLog(log)}
                            className="flex items-start gap-2 px-2 py-1 rounded cursor-pointer
                hover:bg-zinc-200 dark:hover:bg-zinc-800/60 transition-colors"
                        >
                            {/* Timestamp */}
                            <span className="text-zinc-600 dark:text-zinc-500 text-[9px] min-w-[40px]">
                                {new Date(log.timestamp).toLocaleTimeString()}
                            </span>

                            {/* Level */}
                            <span
                                className={`text-[9px] ${getLevelBadge(log.level)}`}
                            >
                                {log.level}
                            </span>

                            {/* Tag */}
                            {log.tag && (
                                <span className="text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-black rounded px-1 text-[9px]">
                                    {log.tag}
                                </span>
                            )}

                            {/* Message */}
                            <span className="text-zinc-800 dark:text-zinc-100 break-all text-[9px] flex-1">
                                {log.message}
                            </span>
                        </div>
                    ))}

                    <div ref={bottomRef} />
                </div>


                {/* Slide-in detail panel */}
                {selectedLog && (
                    <div className="absolute inset-y-0 right-0 w-full sm:w-[400px] bg-white dark:bg-zinc-950 border-l border-zinc-300 dark:border-zinc-800 shadow-xl flex flex-col">

                        <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-300 dark:border-zinc-800 bg-zinc-200 dark:bg-black">
                            <div className="flex items-center gap-2">
                                <Info className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                                <span className="text-sm font-semibold">Log Details</span>
                            </div>
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="text-zinc-700 dark:text-zinc-400 hover:text-black dark:hover:text-white"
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
                                <span className="text-zinc-600 dark:text-zinc-400 block mb-1">
                                    Message
                                </span>
                                <pre className="bg-zinc-100 dark:bg-black border border-zinc-300 dark:border-zinc-700 rounded p-2 text-[11px] text-zinc-800 dark:text-zinc-100 whitespace-pre-wrap">
                                    {selectedLog.message}
                                </pre>
                            </div>

                            {/* Raw JSON */}
                            <div>
                                <span className="text-zinc-600 dark:text-zinc-400 block mb-1">
                                    Raw JSON
                                </span>
                                <pre className="bg-zinc-100 dark:bg-black border border-zinc-300 dark:border-zinc-700 rounded p-2 text-[11px] text-zinc-800 dark:text-zinc-100 whitespace-pre-wrap max-h-40 overflow-auto">
                                    {JSON.stringify(selectedLog, null, 2)}
                                </pre>
                            </div>
                        </div>

                        <div className="px-3 py-2 border-t border-zinc-300 dark:border-zinc-800 bg-zinc-200 dark:bg-black flex justify-between items-center">
                            <button
                                onClick={() => copyLogToClipboard(selectedLog)}
                                className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-zinc-300 dark:bg-zinc-800 hover:bg-zinc-400 dark:hover:bg-zinc-700"
                            >
                                <Copy size={12} /> Copy
                            </button>
                            <span className="text-[10px] text-zinc-600 dark:text-zinc-500">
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
        <span className="text-zinc-600 dark:text-zinc-400">{label}</span>
        <span className={`text-zinc-800 dark:text-zinc-100 ${valueClass}`}>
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
    return (
        <div className="
        w-72 h-full bg-white dark:bg-black 
        border-r border-zinc-200 dark:border-zinc-800 
        flex flex-col
    ">

            {/* Header */}
            <div className="
        flex items-center justify-between 
        px-4 py-3 
        border-b border-zinc-200 dark:border-zinc-800
        bg-white dark:bg-black/80
      ">
                <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-indigo-500" />
                    <span className="font-semibold text-sm">Sessions</span>
                </div>

                <button
                    onClick={onNewSession}
                    className="
            p-1.5 rounded-md 
            bg-zinc-200/60 dark:bg-zinc-800 
            hover:bg-zinc-300 dark:hover:bg-zinc-700 
            transition-colors
          "
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1 no-scrollbar">

                {sessions.length === 0 && (
                    <div className="text-xs text-zinc-500 text-center mt-10 opacity-70">
                        No sessions yet. Create one!
                    </div>
                )}

                {sessions.map((s) => {
                    const isActive = s.id === deviceId;

                    return (
                        <button
                            key={s.id}
                            onClick={() => onSelect(s.id)}
                            className={`
          w-full text-left px-3 py-2.5 rounded-lg transition-all duration-200 relative overflow-hidden
          group border mb-2
          ${isActive
                                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-700/20"
                                    : "bg-white dark:bg-black border-zinc-300 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                                }
        `}
                        >
                            {/* Glow effect for active */}
                            {isActive && (
                                <span className="absolute inset-0 bg-indigo-500/10 blur-lg rounded-lg pointer-events-none" />
                            )}

                            <div className="flex justify-between items-start">
                                {/* Title */}
                                <p className={`font-semibold text-sm truncate ${isActive ? "text-white" : "text-zinc-800 dark:text-zinc-200"}`}>
                                    {s.title}
                                </p>

                                {/* Timestamp */}
                                <span
                                    className={`
              text-[10px] ml-2 flex items-center gap-1 whitespace-nowrap
              ${isActive ? "text-indigo-200" : "text-zinc-500 dark:text-zinc-400"}
            `}
                                >
                                    <Clock className="w-3 h-3" />
                                    {s.timestamp}
                                </span>
                            </div>

                            {/* Preview text */}
                            <p
                                className={`
            text-xs mt-1 line-clamp-2 leading-snug 
            ${isActive ? "text-indigo-100" : "text-zinc-500 dark:text-zinc-400"}
          `}
                            >
                                {s.preview}
                            </p>
                        </button>
                    );
                })}
            </div>

        </div>
    );
};

// function useMqtt({ host, username, password, topic }) {
//     const clientRef = useRef(null);
//     const [connected, setConnected] = useState(false);
//     const [messages, setMessages] = useState([]);

//     useEffect(() => {
//         console.log("MQTT: connecting to", host);

//         const client = mqtt.connect(host, {
//             clientId: "react_client_" + Math.random().toString(16).slice(2),
//             clean: true,
//             username,
//             password,
//             reconnectPeriod: 2000,
//             keepalive: 20,
//         });

//         clientRef.current = client;

//         client.on("connect", () => {
//             console.log("✔ Connected to MQTT");
//             setConnected(true);

//             if (topic) client.subscribe(topic);
//         });

//         client.on("message", (topic, msg) => {
//             let data;

//             try {
//                 data = JSON.parse(msg.toString());
//             } catch {
//                 data = {
//                     id: crypto.randomUUID(),
//                     timestamp: new Date().toISOString(),
//                     level: "info",
//                     message: msg.toString(),
//                     tag: topic,
//                 };
//             }

//             console.error(data);

//             const log: LogEntry = {
//                 id: data.id ?? crypto.randomUUID(),
//                 timestamp: data.timestamp ?? "--",
//                 level: data.level ?? "--",
//                 message: data.message ?? "--",
//                 tag: data.tag ?? '--',
//                 isAnomaly: data.isAnomaly ?? true,
//             };

//             console.warn(log);


//             setMessages(prev => [...prev, log]);
//         });

//         client.on("close", () => {
//             console.log("✘ Disconnected");
//             setConnected(false);
//         });

//         return () => {
//             console.log("MQTT: disconnecting…");
//             client.end(true);
//         };
//     }, [host, username, password, topic]); // optional

//     const publish = (topic, message) => {
//         clientRef.current?.publish(topic, message);
//     };

//     return { connected, messages, publish };
// }


export interface LogEntry {
    id: string;
    timestamp: string;
    level: 'info' | 'warn' | 'error' | 'debug' | 'fatal';
    message: string;
    tag?: string;
    isAnomaly?: boolean;
}



export default LiveLogViewer;