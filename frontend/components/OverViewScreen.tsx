import React, { useState } from "react";
import {
    Smartphone,
    Database,
    Activity,
    HardDrive,
    Bell,
    Wifi,
    AlertTriangle,
    Cpu,
    Network,
    ServerCrash,
    Users,
    ChevronRight,
    ChevronDown,
} from "lucide-react";

type MetricId =
    | "activeDevices"
    | "crashesToday"
    | "networkRequests"
    | "dbCount"
    | "offlineDevices"
    | "storageUsed"
    | "systemCpu";

interface MetricCardConfig {
    id: MetricId;
    title: string;
    value: string | number;
    icon: React.ReactNode;
    colorClass: string;
    short: string;
    description: string;
    whyItMatters: string;
    summary: string;
}

const OverviewScreen: React.FC = () => {
    const [expandedMetric, setExpandedMetric] = useState<MetricId | null>(null);

    const metrics: MetricCardConfig[] = [
        {
            id: "activeDevices",
            title: "Active Devices",
            value: 42,
            icon: <Smartphone className="w-5 h-5" />,
            colorClass: "text-blue-500 bg-blue-500/10",
            short: "Devices connected recently.",
            description:
                "Active devices are those that have sent logs, network calls, or heartbeat signals recently.",
            whyItMatters:
                "Shows number of real users using the app, useful for monitoring adoption.",
            summary:
                "Spikes show peak usage; drops may indicate release issues.",
        },
        {
            id: "crashesToday",
            title: "Crashes Today",
            value: 12,
            icon: <AlertTriangle className="w-5 h-5" />,
            colorClass: "text-red-500 bg-red-500/10",
            short: "Number of crash events.",
            description: "Crashes where the OS terminated the app.",
            whyItMatters: "Crashes impact user ratings and retention.",
            summary: "Monitor after releases; fix spikes fast.",
        },
        {
            id: "networkRequests",
            title: "Network Requests",
            value: 1892,
            icon: <Network className="w-5 h-5" />,
            colorClass: "text-green-500 bg-green-500/10",
            short: "Total API calls.",
            description: "Total outbound HTTP/HTTPS requests from devices.",
            whyItMatters: "Useful for tracking backend load.",
            summary: "Correlate spikes with backend slowdowns.",
        },
        {
            id: "dbCount",
            title: "Databases Configured",
            value: 5,
            icon: <Database className="w-5 h-5" />,
            colorClass: "text-purple-500 bg-purple-500/10",
            short: "Local DB instances.",
            description: "Number of Realm, SQLite or other DBs monitored.",
            whyItMatters: "Multiple DBs can complicate migrations.",
            summary: "Track schema drift across devices.",
        },
        {
            id: "offlineDevices",
            title: "Offline Devices",
            value: 6,
            icon: <Smartphone className="w-5 h-5" />,
            colorClass: "text-yellow-500 bg-yellow-500/10",
            short: "Not recently connected.",
            description: "Devices not seen in the last 15 minutes.",
            whyItMatters: "May indicate user churn or connectivity bugs.",
            summary: "Rising offline devices need investigation.",
        },
        {
            id: "storageUsed",
            title: "Storage Used",
            value: "182 MB",
            icon: <HardDrive className="w-5 h-5" />,
            colorClass: "text-orange-500 bg-orange-500/10",
            short: "Disk footprint.",
            description:
                "Total log, cache, and DB footprint per device.",
            whyItMatters:
                "High usage may cause OS cleanup or user complaints.",
            summary:
                "Tune log retention and DB compaction.",
        },
        {
            id: "systemCpu",
            title: "System CPU Load",
            value: "48%",
            icon: <Cpu className="w-5 h-5" />,
            colorClass: "text-indigo-500 bg-indigo-500/10",
            short: "Backend CPU load.",
            description:
                "CPU usage for backend processing logs and metrics.",
            whyItMatters:
                "High CPU can slow ingest + analytics.",
            summary:
                "Scale or optimize if consistently high.",
        },
    ];

    const toggleMetric = (id: MetricId) => {
        setExpandedMetric((current) => (current === id ? null : id));
    };

    return (
        <div className="p-4 md:p-5 lg:p-6 h-full overflow-auto bg-white text-slate-900 dark:bg-slate-950 dark:text-white">

            {/* HEADER */}
            <div className="mb-4">
                <h1 className="text-2xl md:text-3xl font-bold">Overview</h1>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Snapshot of device health, crashes, network, and databases.
                </p>
            </div>

            {/* METRIC CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {metrics.map((metric) => {
                    const isExpanded = expandedMetric === metric.id;

                    return (
                        <div
                            key={metric.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
                        >
                            <button
                                onClick={() => toggleMetric(metric.id)}
                                className="w-full flex items-center justify-between px-3 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`p-2 rounded-lg flex items-center justify-center ${metric.colorClass}`}
                                    >
                                        {metric.icon}
                                    </div>
                                    <div>
                                        <span className="text-xs text-slate-600 dark:text-slate-400">
                                            {metric.title}
                                        </span>
                                        <p className="text-lg font-semibold">{metric.value}</p>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                            {metric.short}
                                        </span>
                                    </div>
                                </div>

                                {isExpanded ? (
                                    <ChevronDown className="w-4 h-4 text-slate-500" />
                                ) : (
                                    <ChevronRight className="w-4 h-4 text-slate-500" />
                                )}
                            </button>

                            {isExpanded && (
                                <div className="px-3 pb-3 pt-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                                    <p>
                                        <strong className="text-slate-900 dark:text-slate-100">
                                            What it shows:
                                        </strong>{" "}
                                        {metric.description}
                                    </p>
                                    <p>
                                        <strong className="text-slate-900 dark:text-slate-100">
                                            Why it matters:
                                        </strong>{" "}
                                        {metric.whyItMatters}
                                    </p>
                                    <p>
                                        <strong className="text-slate-900 dark:text-slate-100">
                                            Summary:
                                        </strong>{" "}
                                        {metric.summary}
                                    </p>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* PANELS (CRASH / BACKEND HEALTH) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">

                {/* CRASHES PANEL */}
                <div className="lg:col-span-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
                    <div className="flex justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <ServerCrash className="w-4 h-4 text-red-500" />
                            <h2 className="text-sm font-semibold">Crash & ANR Overview</h2>
                        </div>
                        <button className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white flex items-center gap-1">
                            Open crash analysis <ChevronRight className="w-3 h-3" />
                        </button>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                        Summary of app instability signals.
                    </p>

                    <ul className="text-xs text-slate-800 dark:text-slate-300 space-y-1">
                        <li>• 12 crashes today.</li>
                        <li>• Common crash: MainActivity → NullPointerException.</li>
                        <li>• 3 devices repeatedly crashing on launch.</li>
                    </ul>
                </div>

                {/* BACKEND PANEL */}
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                        <Activity className="w-4 h-4 text-green-500" />
                        <h2 className="text-sm font-semibold">Backend Health</h2>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                        Ingest pipeline processing status.
                    </p>

                    <div className="space-y-1 text-xs text-slate-800 dark:text-slate-300">
                        <p>• CPU load: <b>48%</b></p>
                        <p>• Ingest queue: <b>Normal</b></p>
                        <p>• Status: <span className="text-green-500">Healthy</span></p>
                    </div>
                </div>

            </div>

            {/* DEVICES / NETWORK / DATABASE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">

                {/* Devices */}
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                        <Users className="w-4 h-4 text-blue-500" />
                        <h3 className="text-sm font-semibold">Devices</h3>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                        Overview of device activity.
                    </p>

                    <ul className="text-xs text-slate-800 dark:text-slate-300 space-y-1">
                        <li>• 42 active, 6 offline.</li>
                        <li>• 3 new devices added.</li>
                    </ul>
                </div>

                {/* Network */}
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                        <Wifi className="w-4 h-4 text-teal-500" />
                        <h3 className="text-sm font-semibold">Network Insight</h3>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                        API behavior from device perspective.
                    </p>

                    <ul className="text-xs text-slate-800 dark:text-slate-300 space-y-1">
                        <li>• 1892 requests this session.</li>
                        <li>• Mostly 200 OK responses.</li>
                        <li>• Some 4xx + 5xx errors.</li>
                    </ul>
                </div>

                {/* Database */}
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-1.5">
                        <Database className="w-4 h-4 text-purple-500" />
                        <h3 className="text-sm font-semibold">Database Overview</h3>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2">
                        Local DB configurations per device.
                    </p>

                    <ul className="text-xs text-slate-800 dark:text-slate-300 space-y-1">
                        <li>• 5 total DB configurations.</li>
                        <li>• Realm, SQLite, MMKV supported.</li>
                    </ul>
                </div>

            </div>

            {/* RECENT ACTIVITY */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-yellow-500" />
                        <h3 className="text-sm font-semibold">Recent Activity</h3>
                    </div>

                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        What just happened
                    </span>
                </div>

                <div className="space-y-2 text-xs">
                    {[
                        { icon: Smartphone, text: "Device A12 connected", time: "2m ago", color: "text-blue-500" },
                        { icon: ServerCrash, text: "Crash detected on device B55", time: "10m ago", color: "text-red-500" },
                        { icon: Wifi, text: "Slow API response observed", time: "18m ago", color: "text-teal-500" },
                        { icon: Database, text: "Realm schema updated", time: "1h ago", color: "text-purple-500" },
                    ].map((item, i) => (
                        <div
                            key={i}
                            className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-lg"
                        >
                            <div className="flex items-center gap-2">
                                <item.icon className={`w-4 h-4 ${item.color}`} />
                                <span>{item.text}</span>
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">{item.time}</span>
                        </div>
                    ))}
                </div>

                <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400">
                    Great for understanding user events and backend reactions in real time.
                </p>
            </div>

        </div>
    );
};

export default OverviewScreen;
