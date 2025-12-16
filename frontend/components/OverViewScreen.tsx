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
    ChevronRight,
    ChevronDown,
} from "lucide-react";
import { NoDataComponent } from "./reusableComponents/LockedComponent";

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
            id: "crashesToday",
            title: "Crashes Today",
            value: 12,
            icon: <AlertTriangle className="w-6 h-6" />,
            colorClass: "bg-gradient-to-br from-red-500/20 to-red-600/20 text-red-400",
            short: "Crash events",
            description: "Crashes where the OS terminated the app.",
            whyItMatters: "Crashes hurt retention & ratings.",
            summary: "Monitor crashes post-release closely.",
        },
        {
            id: "networkRequests",
            title: "Network Requests",
            value: 1892,
            icon: <Network className="w-6 h-6" />,
            colorClass: "bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 text-emerald-400",
            short: "API calls",
            description: "Total outbound requests from devices.",
            whyItMatters: "Correlate API volume vs server load.",
            summary: "Track spikes during outages.",
        },
        {
            id: "dbCount",
            title: "Databases",
            value: 5,
            icon: <Database className="w-6 h-6" />,
            colorClass: "bg-gradient-to-br from-purple-500/20 to-purple-600/20 text-purple-400",
            short: "Local DBs",
            description: "Count of DB configurations.",
            whyItMatters: "More DBs = riskier migrations.",
            summary: "Review schemas regularly.",
        },
        {
            id: "storageUsed",
            title: "Storage Used",
            value: "182 MB",
            icon: <HardDrive className="w-6 h-6" />,
            colorClass: "bg-gradient-to-br from-orange-500/20 to-orange-600/20 text-orange-400",
            short: "Disk usage",
            description: "Log/cache/DB storage footprint.",
            whyItMatters: "High usage triggers OS cleanup.",
            summary: "Optimize logging retention.",
        },
        {
            id: "systemCpu",
            title: "System CPU",
            value: "48%",
            icon: <Cpu className="w-6 h-6" />,
            colorClass: "bg-gradient-to-br from-indigo-500/20 to-indigo-600/20 text-indigo-400",
            short: "CPU load",
            description: "Ingest pipeline CPU usage.",
            whyItMatters: "High CPU slows analytics.",
            summary: "Scale backend if CPU >70%.",
        },
    ];

    const toggleMetric = (id: MetricId) =>
        setExpandedMetric((prev) => (prev === id ? null : id));

    return (
        <>
            {true && (<NoDataComponent />)}

            <div className="p-6 h-full overflow-auto 
            bg-gradient-to-br from-zinc-100 via-zinc-50 to-white
            dark:from-zinc-900 dark:via-zinc-950 dark:to-black 
            text-zinc-900 dark:text-zinc-100">

                {/* HEADER */}
                <header className="mb-8">
                    <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-red-600 to-indigo-600 dark:from-red-400 dark:to-indigo-400 bg-clip-text text-transparent">
                        Overview Dashboard
                    </h1>
                    <p className="text-sm text-zinc-400 dark:text-zinc-400 mt-1">
                        Real-time insights from devices, backend and crashes.
                    </p>
                </header>

                {/* METRIC CARDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                    {metrics.map((m) => {
                        const open = expandedMetric === m.id;

                        return (
                            <div
                                key={m.id}
                                className="
                                border border-zinc-200 dark:border-zinc-800 
                                rounded-2xl 
                                bg-white dark:bg-black backdrop-blur-xl
                                shadow-[0px_0px_20px_-5px_rgba(0,0,0,0.1)]
                                dark:shadow-[0px_0px_20px_-5px_rgba(0,0,0,0.6)]
                                hover:shadow-[0_0_25px_-5px_rgba(239,68,68,0.3)]
                                dark:hover:shadow-[0_0_25px_-5px_rgba(239,68,68,0.3)]
                                transition-all duration-300
                                overflow-hidden"
                            >
                                <button
                                    onClick={() => toggleMetric(m.id)}
                                    className="w-full flex items-center justify-between px-4 py-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`p-3 rounded-xl 
                                        shadow-inner ${m.colorClass}`}
                                        >
                                            {m.icon}
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-400 dark:text-zinc-400">{m.title}</p>
                                            <p className="text-2xl font-semibold leading-tight">
                                                {m.value}
                                            </p>
                                            <p className="text-[11px] text-zinc-500 dark:text-zinc-500">{m.short}</p>
                                        </div>
                                    </div>

                                    {open ? (
                                        <ChevronDown className="text-zinc-500 dark:text-zinc-500" />
                                    ) : (
                                        <ChevronRight className="text-zinc-500 dark:text-zinc-500" />
                                    )}
                                </button>

                                {/* expanded */}
                                <div
                                    className={`transition-all duration-300 ${open ? "max-h-64" : "max-h-0"
                                        } overflow-hidden`}
                                >
                                    <div className="px-4 pb-4 pt-2 text-xs border-t border-zinc-800 dark:border-zinc-800 space-y-2">
                                        <p>
                                            <span className="font-semibold text-zinc-200 dark:text-zinc-200">
                                                What it shows:
                                            </span>{" "}
                                            {m.description}
                                        </p>

                                        <p>
                                            <span className="font-semibold text-zinc-200 dark:text-zinc-200">
                                                Why it matters:
                                            </span>{" "}
                                            {m.whyItMatters}
                                        </p>

                                        <p>
                                            <span className="font-semibold text-zinc-200 dark:text-zinc-200">
                                                Summary:
                                            </span>{" "}
                                            {m.summary}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* TWO PANELS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">

                    {/* CRASH PANEL */}
                    <div className="lg:col-span-2 bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 backdrop-blur-xl">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="flex items-center gap-2 text-sm font-semibold">
                                <ServerCrash className="text-red-400" />
                                Crash & ANR Overview
                            </h2>

                            <button className="text-[11px] text-zinc-400 dark:text-zinc-400 hover:text-white flex items-center gap-1">
                                Open Analysis <ChevronRight size={14} />
                            </button>
                        </div>

                        <p className="text-xs text-zinc-400 dark:text-zinc-400 mb-4">
                            Summary of application instability patterns.
                        </p>

                        <div className="text-xs bg-zinc-100 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 space-y-2">
                            <p>• <b className="text-red-400">12 crashes</b> today.</p>
                            <p>• Frequent cause: NullPointerException (MainActivity)</p>
                            <p>• 3 devices crashing repeatedly on startup.</p>
                        </div>
                    </div>

                    {/* BACKEND PANEL */}
                    <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 backdrop-blur-xl">
                        <h2 className="flex items-center gap-2 text-sm font-semibold mb-2">
                            <Activity className="text-emerald-400" />
                            Backend Health
                        </h2>

                        <p className="text-xs text-zinc-400 dark:text-zinc-400 mb-3">
                            Current performance of your ingest pipeline.
                        </p>

                        <div className="text-xs space-y-2">
                            <p>• CPU Load: <b className="text-emerald-400">48%</b></p>
                            <p>• Ingest Queue: Normal</p>
                            <p>• Status: <span className="text-emerald-500">Healthy</span></p>
                        </div>
                    </div>
                </div>

                {/* FINAL ROW */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    {/* NETWORK */}
                    <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 backdrop-blur-xl">
                        <h3 className="flex items-center gap-2 text-sm font-semibold mb-2">
                            <Wifi className="text-teal-400" />
                            Network Insight
                        </h3>

                        <p className="text-xs text-zinc-400 dark:text-zinc-400 mb-3">
                            API performance across devices.
                        </p>

                        <ul className="text-xs space-y-2">
                            <li>• Requests: <b>1892</b></li>
                            <li>• Mostly <span className="text-emerald-400">200 OK</span></li>
                            <li>• Some <span className="text-red-400">4xx / 5xx</span></li>
                        </ul>
                    </div>

                    {/* DATABASE */}
                    <div className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 backdrop-blur-xl">
                        <h3 className="flex items-center gap-2 text-sm font-semibold mb-2">
                            <Database className="text-purple-400" />
                            Database Overview
                        </h3>

                        <p className="text-xs text-zinc-400 dark:text-zinc-400 mb-3">
                            Local database usage per device.
                        </p>

                        <ul className="text-xs space-y-2">
                            <li>• 5 configurations detected</li>
                            <li>• Realm / SQLite / MMKV supported</li>
                        </ul>
                    </div>
                </div>

            </div>
        </>
    );
};

export default OverviewScreen;
