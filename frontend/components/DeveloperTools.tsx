import { useState, useEffect } from "react";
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
    Cpu,
    MemoryStick,
    FileTerminal,
    ToggleLeft,
    ToggleRight,
} from "lucide-react";
import { apiClient } from "../services/apiClient";
import { FeatureFlag } from "../types";

// A simple Switch component
const Switch = ({ enabled, onChange }: { enabled: boolean; onChange: () => void }) => (
    <button onClick={onChange} className="focus:outline-none relative">
        <div className={`w-10 h-6 rounded-full transition-colors ${enabled ? 'bg-blue-600' : 'bg-slate-700'}`}></div>
        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${enabled ? 'translate-x-4' : ''}`}></div>
    </button>
);


const DeveloperTools = ({ deviceId }: { deviceId: string }) => {
    const [confirmType, setConfirmType] = useState<null | "cache" | "reset" | "restart">(null);
    const [showDeviceInfo, setShowDeviceInfo] = useState(false);
    const [showExportLogs, setShowExportLogs] = useState(false);

    // New state for features
    const [command, setCommand] = useState('');
    const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);

    const [diagnostics, setDiagnostics] = useState({
        cpu: 32,
        memory: 64,
        battery: 78,
    });
    
    // Fetch feature flags on mount
    useEffect(() => {
        const fetchFlags = async () => {
            try {
                // const flags = await apiClient.getFeatureFlags(deviceId);
                // setFeatureFlags(flags);
            } catch (error) {
                console.error("Failed to fetch feature flags:", error);
            }
        };
        fetchFlags();
    }, [deviceId]);


    // Simulate live data
    useEffect(() => {
        const interval = setInterval(() => {
            setDiagnostics({
                cpu: Math.floor(Math.random() * (70 - 20 + 1)) + 20,
                memory: Math.floor(Math.random() * (80 - 50 + 1)) + 50,
                battery: Math.max(20, diagnostics.battery > 0 ? diagnostics.battery - 1: 100), // slowly decrease battery and reset
            });
        }, 3000);

        return () => clearInterval(interval);
    }, [diagnostics.battery]);


    const handleToggleFlag = async (id: string, enabled: boolean) => {
        // Optimistic update
        setFeatureFlags(flags =>
            flags.map(flag =>
                flag.id === id ? { ...flag, enabled } : flag
            )
        );
        try {
            // await apiClient.updateFeatureFlag(deviceId, id, enabled);
        } catch (error) {
            console.error(`Failed to update feature flag ${id}:`, error);
            // Revert on failure
            setFeatureFlags(flags =>
                flags.map(flag =>
                    flag.id === id ? { ...flag, enabled: !enabled } : flag
                )
            );
        }
    };

    const handleRunCommand = () => {
        if (!command.trim()) return;
        // apiClient.sendMessage(JSON.stringify({
        //     type: 'REMOTE_COMMAND',
        //     payload: { command },
        //     deviceId,
        // }));
        console.log(`Sent remote command: "${command}" to device ${deviceId}`);
        setCommand('');
    };

    const handleAction = (action: 'cache' | 'reset' | 'restart') => {
        const typeMap = {
            cache: 'CLEAR_CACHE',
            reset: 'RESET_STORAGE',
            restart: 'RESTART_APP',
        };
        // apiClient.sendMessage(JSON.stringify({
        //     type: typeMap[action],
        //     deviceId,
        // }));
        console.log(`Sent action: ${typeMap[action]} to device ${deviceId}`);
        setConfirmType(null); // Close modal on action
    }

    const confirmData = {
        cache: {
            title: "Clear App Cache",
            desc: "This will delete temporary files to free up space. App settings will be preserved.",
            action: "Clear Cache",
            onConfirm: () => handleAction("cache"),
        },
        reset: {
            title: "Reset App Storage",
            desc: "This will wipe all local data, including databases, preferences, and user settings. This action cannot be undone.",
            action: "Reset Storage",
            onConfirm: () => handleAction("reset"),
        },
        restart: {
            title: "Restart App",
            desc: "This will remotely force-close and restart the application on the device.",
            action: "Restart App",
            onConfirm: () => handleAction("restart"),
        },
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 h-full overflow-y-auto bg-slate-950 text-slate-300">
            <div className="max-w-7xl mx-auto">
                {/* HEADER */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">
                            Developer Tools
                        </h1>
                        <p className="text-sm text-slate-400 mt-1">
                            Debug, analyze, and control your device: <code className="text-xs bg-slate-800 px-1 py-0.5 rounded">{deviceId}</code>
                        </p>
                    </div>
                    <button className="p-3 rounded-full bg-slate-800/60 hover:bg-slate-800 transition-colors border border-slate-700">
                        <Settings className="text-slate-300" size={22} />
                    </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

                    {/* Left/Main column */}
                    <div className="xl:col-span-2 space-y-8">
                        {/* SYSTEM ACTIONS */}
                        <div className="bg-slate-900/70 border border-slate-800 rounded-xl shadow-lg">
                            <h3 className="text-sm font-semibold text-slate-200 p-4 border-b border-slate-800 uppercase tracking-wider">
                                Actions
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4">
                                {[
                                    { name: "Restart App", icon: RefreshCcw, action: () => setConfirmType("restart") },
                                    { name: "Clear Cache", icon: Trash2, action: () => setConfirmType("cache") },
                                    { name: "Reset Storage", icon: HardDrive, action: () => setConfirmType("reset") },
                                    { name: "Device Info", icon: Smartphone, action: () => setShowDeviceInfo(true) },
                                ].map(({ name, icon: Icon, action }) => (
                                    <button key={name} onClick={action} className="group flex flex-col items-center justify-center p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors border border-slate-700/50 hover:border-slate-600">
                                        <Icon className="w-8 h-8 mb-2 text-slate-400 group-hover:text-white transition-colors" />
                                        <span className="text-xs font-semibold text-center">{name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* FEATURE TOGGLES */}
                        <div className="bg-slate-900/70 border border-slate-800 rounded-xl shadow-lg">
                            <h3 className="text-sm font-semibold text-slate-200 p-4 border-b border-slate-800 uppercase tracking-wider">
                                Feature Toggles
                            </h3>
                            <div className="divide-y divide-slate-800">
                                {featureFlags.map(flag => (
                                    <div key={flag.id} className="p-4 flex items-center justify-between hover:bg-slate-800/40">
                                        <div>
                                            <p className="font-semibold text-slate-100">{flag.name}</p>
                                            <p className="text-xs text-slate-400 mt-1 max-w-lg">{flag.description}</p>
                                        </div>
                                        <Switch enabled={flag.enabled} onChange={() => handleToggleFlag(flag.id, !flag.enabled)} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* REMOTE COMMAND */}
                        <div className="bg-slate-900/70 border border-slate-800 rounded-xl shadow-lg">
                            <h3 className="text-sm font-semibold text-slate-200 p-4 border-b border-slate-800 uppercase tracking-wider">
                                Remote Command
                            </h3>
                            <div className="p-4 flex gap-2">
                                <div className="relative flex-grow">
                                    <FileTerminal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input
                                        type="text"
                                        value={command}
                                        onChange={(e) => setCommand(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRunCommand()}
                                        placeholder="Enter command to run on device..."
                                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                                <button onClick={handleRunCommand} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={!command.trim()}>
                                    Run
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right/Side column */}
                    <div className="xl:col-span-1 space-y-8">
                        {/* QUICK DIAGNOSTICS */}
                        <div className="bg-slate-900/70 border border-slate-800 rounded-xl shadow-lg">
                            <h3 className="text-sm font-semibold text-slate-200 p-4 border-b border-slate-800 uppercase tracking-wider">
                                Live Diagnostics
                            </h3>
                            <div className="p-4 space-y-4">
                                {[
                                    { label: "CPU Usage", value: diagnostics.cpu, icon: Cpu, color: "text-indigo-400" },
                                    { label: "Memory Usage", value: diagnostics.memory, icon: MemoryStick, color: "text-green-400" },
                                    { label: "Battery", value: diagnostics.battery, icon: Battery, color: "text-amber-400" },
                                ].map(({ label, value, icon: Icon, color }) => (
                                    <div key={label}>
                                        <div className="flex justify-between items-center mb-1 text-xs">
                                            <div className={`flex items-center gap-2 font-semibold ${color}`}>
                                                <Icon size={14} />
                                                <span>{label}</span>
                                            </div>
                                            <span className="font-mono">{value}%</span>
                                        </div>
                                        <div className="w-full bg-slate-700/50 rounded-full h-1.5">
                                            <div className={`${color} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${value}%`, backgroundColor: 'currentColor' }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* EXPORT DATA */}
                        <div className="bg-slate-900/70 border border-slate-800 rounded-xl shadow-lg">
                            <h3 className="text-sm font-semibold text-slate-200 p-4 border-b border-slate-800 uppercase tracking-wider">
                                Data Export
                            </h3>
                            <div className="p-4">
                                <button onClick={() => setShowExportLogs(true)} className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/40 hover:bg-slate-800/70 transition-all border border-slate-800 hover:border-slate-700 w-full">
                                    <Download className="text-indigo-400" size={20} />
                                    <div className="text-left">
                                        <p className="text-sm font-semibold text-slate-200">Export Device Logs</p>
                                        <p className="text-xs text-slate-400 mt-1">Download all logs collected from this device.</p>
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MODALS */}
                {confirmType && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-xl animate-scaleIn">
                            <div className="w-14 h-14 mx-auto rounded-full bg-red-500/20 flex items-center justify-center text-red-400 shadow-inner">
                                <AlertTriangle size={28} />
                            </div>
                            <h3 className="text-lg text-white font-bold mt-5 text-center">{confirmData[confirmType].title}</h3>
                            <p className="text-sm text-slate-400 mt-2 text-center">{confirmData[confirmType].desc}</p>
                            <div className="mt-6 flex justify-center gap-3">
                                <button onClick={() => setConfirmType(null)} className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors w-28">Cancel</button>
                                <button onClick={confirmData[confirmType].onConfirm} className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors w-28">{confirmData[confirmType].action}</button>
                            </div>
                        </div>
                    </div>
                )}

                {showDeviceInfo && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-xl w-full max-w-lg overflow-hidden animate-scaleIn">
                            <div className="flex items-center justify-between p-4 border-b border-slate-700">
                                <div className="flex items-center gap-2 text-white"><Smartphone size={18} className="text-green-400" /><span className="font-semibold">Device Info</span></div>
                                <button onClick={() => setShowDeviceInfo(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
                            </div>
                            <pre className="p-4 text-xs text-slate-300 whitespace-pre-wrap font-mono leading-relaxed bg-slate-800/30">
                                {JSON.stringify({
                                    id: deviceId, model: "Pixel 8 Pro", osVersion: "Android 15", battery: `${diagnostics.battery}%`, storage: "42GB / 128GB", appVersion: "1.0.51", network: "WiFi 5G",
                                }, null, 2)}
                            </pre>
                        </div>
                    </div>
                )}

                {showExportLogs && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
                        <div className="bg-slate-900 rounded-2xl border border-slate-700 shadow-xl p-6 max-w-sm w-full text-center animate-scaleIn">
                            <Download className="text-indigo-400 mx-auto" size={36} />
                            <h3 className="text-lg text-white font-semibold mt-4">Export Logs</h3>
                            <p className="text-sm text-slate-400 mt-2">Download all logs captured from this device for a specific time range.</p>
                            <div className="mt-4 space-y-2 text-left text-sm">
                                <div>
                                    <label className="text-xs font-semibold text-slate-400">From</label>
                                    <input type="datetime-local" className="mt-1 w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-400">To</label>
                                    <input type="datetime-local" className="mt-1 w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200" />
                                </div>
                            </div>
                            <div className="mt-6 flex gap-3">
                                <button onClick={() => setShowExportLogs(false)} className="w-full px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition">Cancel</button>
                                <button className="w-full px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition">Download Logs</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeveloperTools;
