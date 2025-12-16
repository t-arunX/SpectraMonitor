import { useState } from "react";
import {
    Trash2,
    HardDrive,
    RefreshCcw,
    Smartphone,
    Download,
    AlertTriangle,
    Settings,
    Activity,
    Battery,
    Wifi,
    X,
} from "lucide-react";
import { LockedComponent } from "./reusableComponents/LockedComponent";

const DeveloperTools = ({ deviceId }: { deviceId: string }) => {
    const [confirmType, setConfirmType] = useState<
        null | "cache" | "reset" | "restart"
    >(null);
    const [showDeviceInfo, setShowDeviceInfo] = useState(false);
    const [showExportLogs, setShowExportLogs] = useState(false);

    const confirmData = {
        cache: {
            title: "Clear App Cache",
            desc: "Deletes temporary files and frees up space.",
            action: "Clear Cache",
        },
        reset: {
            title: "Reset App Storage",
            desc: "Resets local DB, preferences and app storage.",
            action: "Reset Storage",
        },
        restart: {
            title: "Restart App",
            desc: "Remotely restarts this device's application.",
            action: "Restart App",
        },
    };

    return (
        <>
            {true && (<LockedComponent />)}
            <div className="p-6 h-full overflow-y-auto space-y-8 bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900">

                {/* HEADER */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-semibold text-zinc-900 dark:text-white tracking-tight">
                            Developer Tools
                        </h2>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                            Debug, analyze and control your device remotely.
                        </p>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-200 dark:bg-zinc-800/60 backdrop-blur shadow-md border border-zinc-300 dark:border-zinc-700">
                        <Settings className="text-zinc-700 dark:text-zinc-300" size={22} />
                    </div>
                </div>

                {/* QUICK ACTIONS */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                        {
                            label: "Restart",
                            icon: RefreshCcw,
                            color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
                            onClick: () => setConfirmType("restart"),
                        },
                        {
                            label: "Clear Cache",
                            icon: Trash2,
                            color: "bg-red-500/10 text-red-400 border-red-500/20",
                            onClick: () => setConfirmType("cache"),
                        },
                        {
                            label: "Device Info",
                            icon: Smartphone,
                            color: "bg-green-500/10 text-green-400 border-green-500/20",
                            onClick: () => setShowDeviceInfo(true),
                        },
                    ].map(({ label, icon: Icon, color, onClick }, i) => (
                        <button
                            key={i}
                            onClick={onClick}
                            className="group flex flex-col items-center p-4 rounded-2xl bg-white dark:bg-zinc-900/60 backdrop-blur border 
                        border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-all 
                        shadow-md hover:shadow-lg"
                        >
                            <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 border 
                            ${color} shadow-inner`}
                            >
                                <Icon size={22} />
                            </div>
                            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200 group-hover:text-zinc-900 dark:group-hover:text-white">
                                {label}
                            </span>
                        </button>
                    ))}
                </div>

                {/* SYSTEM ACTIONS */}
                <div className="rounded-xl p-5 bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 shadow-lg backdrop-blur">
                    <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 uppercase tracking-wide">
                        System Actions
                    </h3>

                    <div className="space-y-2">
                        {[
                            {
                                icon: Trash2,
                                title: "Clear App Cache",
                                desc: "Deletes temp files and releases space.",
                                color: "text-red-400",
                                action: () => setConfirmType("cache"),
                            },
                            {
                                icon: HardDrive,
                                title: "Reset Storage",
                                desc: "Wipes app data and preferences completely.",
                                color: "text-orange-400",
                                action: () => setConfirmType("reset"),
                            },
                            {
                                icon: RefreshCcw,
                                title: "Restart App",
                                desc: "Forces the app to restart remotely.",
                                color: "text-blue-400",
                                action: () => setConfirmType("restart"),
                            },
                        ].map(({ icon: Icon, title, desc, color, action }, i) => (
                            <button
                                key={i}
                                onClick={action}
                                className="flex items-start gap-4 p-4 rounded-lg bg-zinc-100 dark:bg-zinc-800/40 hover:bg-zinc-200 dark:hover:bg-zinc-800/70 
                            transition-all border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 w-full"
                            >
                                <Icon className={`mt-1 ${color}`} size={22} />
                                <div className="text-left">
                                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
                                        {title}
                                    </p>
                                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                                        {desc}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* DIAGNOSTICS */}
                <div className="rounded-xl p-5 bg-zinc-900/60 border border-zinc-800 shadow-lg backdrop-blur">
                    <h3 className="text-sm font-semibold text-zinc-300 mb-3 uppercase tracking-wide">
                        Quick Diagnostics
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {[
                            {
                                label: "CPU",
                                icon: Activity,
                                value: "32%",
                                color: "text-indigo-400",
                            },
                            {
                                label: "Battery",
                                icon: Battery,
                                value: "78%",
                                color: "text-green-400",
                            },
                            {
                                label: "Network",
                                icon: Wifi,
                                value: "WiFi 5G",
                                color: "text-blue-400",
                            },
                        ].map(({ label, icon: Icon, value, color }, i) => (
                            <div
                                key={i}
                                className="p-4 rounded-xl bg-zinc-800/40 border border-zinc-700/50 
                            hover:bg-zinc-800 transition-all"
                            >
                                <div className={`flex items-center gap-2 ${color}`}>
                                    <Icon size={16} />
                                    <span className="text-xs font-medium uppercase">
                                        {label}
                                    </span>
                                </div>
                                <p className="text-xl font-semibold text-white mt-2">
                                    {value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* EXPORT SECTION */}
                <div className="rounded-xl p-5 bg-zinc-900/60 border border-zinc-800 shadow-lg backdrop-blur">
                    <h3 className="text-sm font-semibold text-zinc-300 mb-3 uppercase tracking-wide">
                        Export Data
                    </h3>

                    <button
                        onClick={() => setShowExportLogs(true)}
                        className="flex items-start gap-4 p-4 rounded-lg bg-zinc-800/40 hover:bg-zinc-800/70 
                    transition-all border border-zinc-800 hover:border-zinc-700 w-full"
                    >
                        <Download className="text-indigo-400 mt-1" size={22} />
                        <div>
                            <p className="text-sm font-semibold text-zinc-200">
                                Export Logs
                            </p>
                            <p className="text-xs text-zinc-400 mt-1">
                                Download all logs collected from this device.
                            </p>
                        </div>
                    </button>
                </div>

                {/* CONFIRM MODAL */}
                {confirmType && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-scaleIn">
                            <div className="w-14 h-14 mx-auto rounded-full bg-red-500/20 flex items-center justify-center text-red-400 shadow-inner">
                                <AlertTriangle size={28} />
                            </div>

                            <h3 className="text-lg text-white font-bold mt-5 text-center">
                                {confirmData[confirmType].title}
                            </h3>
                            <p className="text-sm text-zinc-400 mt-2 text-center">
                                {confirmData[confirmType].desc}
                            </p>

                            <div className="mt-6 flex justify-center gap-3">
                                <button
                                    onClick={() => setConfirmType(null)}
                                    className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
                                >
                                    Cancel
                                </button>
                                <button className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition">
                                    {confirmData[confirmType].action}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* DEVICE INFO MODAL */}
                {showDeviceInfo && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-700 shadow-xl w-full max-w-lg overflow-hidden animate-scaleIn">

                            <div className="flex items-center justify-between p-4 border-b border-zinc-700">
                                <div className="flex items-center gap-2 text-white">
                                    <Smartphone size={18} className="text-green-400" />
                                    <span className="font-semibold">Device Info</span>
                                </div>
                                <button
                                    onClick={() => setShowDeviceInfo(false)}
                                    className="text-zinc-400 hover:text-white"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <pre className="p-4 text-xs text-zinc-300 whitespace-pre-wrap font-mono leading-relaxed">
                                {JSON.stringify(
                                    {
                                        id: deviceId,
                                        model: "Pixel 7 Pro",
                                        osVersion: "Android 14",
                                        battery: "82%",
                                        storage: "38GB / 128GB",
                                        appVersion: "1.0.45",
                                        network: "WiFi 5G",
                                    },
                                    null,
                                    2
                                )}
                            </pre>
                        </div>
                    </div>
                )}

                {/* EXPORT LOGS MODAL */}
                {showExportLogs && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-zinc-900 rounded-2xl border border-zinc-700 shadow-xl p-6 max-w-sm w-full text-center animate-scaleIn">
                            <Download className="text-indigo-400 mx-auto" size={36} />

                            <h3 className="text-lg text-white font-semibold mt-4">
                                Export Logs
                            </h3>
                            <p className="text-sm text-zinc-400 mt-2">
                                Download all logs captured from this device.
                            </p>

                            <button className="mt-6 w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition">
                                Download Logs
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default DeveloperTools;
