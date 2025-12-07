import React, { useState, useEffect } from 'react';
import { Device, LogEntry, CrashReport, ChatSession, NetworkRequest } from '../frontend/types';
import ScreenMirror from './ScreenMirror';
import LogViewer from './logsComponents/LogViewer';
import { apiClient } from '../services/apiClient';
import { getPerformanceTips } from '../services/geminiService';
import OverviewScreen from './OverViewScreen';
import {
    Activity, MessageSquare, Terminal, Monitor, Database,
    AlertOctagon, Sparkles, ChevronRight, ChevronDown,
    Wifi, Footprints, Search, Folder, File, Trash2, Edit2, Check, X,
    SendHorizontal, Archive, PlusCircle, Wrench, Globe, Download, Moon, Sun
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import CrashView from './logsComponents/crash';
import DirectoryView from './DirectoryView';
import NetworkLogs from './NetworkLogs';
import ChatScreen from './ChatView';
import DatabaseView from './DatabaseView';
import DeveloperTools from './DeveloperTools';
import LiveLogViewer from './logsComponents/LiveLogs';

interface DeviceSessionProps {
    device: Device;
    onToggleTheme?: () => void;
    isDarkMode?: boolean;
}

// Simple DBNode for visualization (Empty state initially)
interface DBNodeProps {
    node: any;
    level?: number;
    editingNode: { key: string, value: any } | null;
    setEditingNode: (node: { key: string, value: any } | null) => void;
    handleUpdateNode: (key: string, newValue: any) => void;
}

const DBNode: React.FC<DBNodeProps> = ({ node, level = 0, editingNode, setEditingNode, handleUpdateNode }) => {
    const [expanded, setExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;
    const isEditing = editingNode?.key === node.key;
    const [tempVal, setTempVal] = useState(node.value);

    return (
        <div style={{ marginLeft: `${level * 12}px` }} className="text-sm font-mono my-1 group">
            <div className="flex items-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded px-2 py-1 transition-colors">
                <div className="cursor-pointer flex items-center flex-1" onClick={() => setExpanded(!expanded)}>
                    <span className="text-slate-400 dark:text-slate-500 mr-2 w-4 flex justify-center">
                        {hasChildren && (expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />)}
                    </span>
                    <span className="text-purple-600 dark:text-purple-400 mr-2">{node.key}:</span>
                    {hasChildren ? (
                        <span className="text-slate-500 text-xs">{node.type} [{node.children.length}]</span>
                    ) : (
                        isEditing ? (
                            <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                                <input
                                    type="text"
                                    value={tempVal}
                                    onChange={e => setTempVal(e.target.value)}
                                    className="bg-white dark:bg-slate-900 border border-[#607AD6] text-slate-900 dark:text-white px-1 rounded h-6 w-32 focus:outline-none"
                                />
                                <button onClick={() => handleUpdateNode(node.key, tempVal)} className="text-green-500 hover:text-green-600"><Check size={14} /></button>
                                <button onClick={() => setEditingNode(null)} className="text-red-500 hover:text-red-600"><X size={14} /></button>
                            </div>
                        ) : (
                            <span className="text-green-600 dark:text-green-400">{String(node.value)}</span>
                        )
                    )}
                </div>
            </div>
            {hasChildren && expanded && (
                <div>
                    {node.children.map((child: any) => (
                        <DBNode
                            key={child.key}
                            node={child}
                            level={level + 1}
                            editingNode={editingNode}
                            setEditingNode={setEditingNode}
                            handleUpdateNode={handleUpdateNode}
                        />
                    ))}
                </div>
            )}
        </div>
    )
};

const DeviceSession: React.FC<DeviceSessionProps> = ({ device, onToggleTheme, isDarkMode }) => {
    const [isLoadingLogs, setIsLoadingLogs] = useState(false);
    const [isPaused, setPaused] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'screen' | 'logs' | 'livelogs' | 'files' | 'database' | 'crashes' | 'chat' | 'journey' | 'network' | 'tools'>('overview');

    // Screen Share State
    const [isScreenShareActive, setIsScreenShareActive] = useState(false);
    const [isRequestingScreen, setIsRequestingScreen] = useState(false);
    const [currentFrame, setCurrentFrame] = useState<string | null>(null);

    // Chat state
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [chatInput, setChatInput] = useState('');

    // DB State
    const [dbData, setDbData] = useState<any[]>([]); // Initialize empty
    const [dbQuery, setDbQuery] = useState('');
    const [editingNode, setEditingNode] = useState<{ key: string, value: any } | null>(null);

    // Files State
    const [currentPath, setCurrentPath] = useState<any[]>([]);

    // Network State
    // const [selectedRequest, setSelectedRequest] = useState<NetworkRequest | null>(null);
    // const [networkData, setNetworkData] = useState<{ time: number, speed: number }[]>([]);

    // AI & Data state
    const [perfTips, setPerfTips] = useState<string | null>(null);

    // if(device.deviceId == null) throw new Error("Device ID is required");

    // Initialize Connection
    useEffect(() => {
        // 1. Join Session
        apiClient.joinDeviceSession(device.deviceId);

        // 2. Fetch Historical Logs
        setIsLoadingLogs(true);

        // 3. Listen for New Logs
        const logUnsub = apiClient.onNewLog((newLog) => {
            if (!isPaused) {
                // setLogs(prev => [...prev, newLog].slice(-500));
            }
        });

        // 4. Listen for Screen Frames
        const screenUnsub = apiClient.onScreenFrame((base64) => {
            setCurrentFrame(base64);
        });

        // 5. AI Tips
        getPerformanceTips({ cpu: 45, memory: 60 }).then(setPerfTips);

        return () => {
            // Cleanup subscriptions if needed in real implementation
        }
    }, [device.deviceId]);


    // Handlers
    const handleRequestScreen = () => {
        setIsRequestingScreen(true);
        setTimeout(() => {
            setIsRequestingScreen(false);
            setIsScreenShareActive(true);
        }, 1000);
    };

    const healthScore = device.health?.score ?? 85;

    return (
        <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 
                px-4 lg:px-6 flex items-center justify-between shadow-sm z-10">

                {/* LEFT — COMPACT DEVICE INFO */}
                <div className="flex items-center gap-2 min-w-[140px] flex-shrink-0">
                    <div
                        className={`w-2.5 h-2.5 rounded-full mt-0.5 ${device.status === "online"
                            ? "bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0  .6)]"
                            : "bg-slate-400"
                            }`}
                    ></div>

                    <div className="leading-tight">
                        <h2 className="text-slate-900 dark:text-white font-semibold text-sm truncate max-w-[100px] sm:max-w-[150px]">
                            {device.userName}
                        </h2>

                        <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate block max-w-[140px]">
                            {device.model} • {device.osVersion}
                        </span>
                    </div>
                </div>

                {/* CENTER — AUTO-SCROLLING TAB BAR */}
                <div className="flex-1 flex justify-center px-1">
                    <div className="flex bg-slate-100 dark:bg-slate-800/60 backdrop-blur-sm 
                    px-1 py-1 rounded-xl overflow-x-auto no-scrollbar 
                    border border-slate-200 dark:border-slate-700 
                    max-w-full shadow-inner gap-1 flex-nowrap">

                        {[
                            { id: "overview", icon: Activity, label: "Overview" },
                            { id: "screen", icon: Monitor, label: "Screen" },
                            { id: "logs", icon: Terminal, label: "Logs" },
                            { id: "livelogs", icon: Terminal, label: "livelogs" },
                            { id: "network", icon: Wifi, label: "Network" },
                            { id: "database", icon: Database, label: "Database" },
                            { id: "crashes", icon: AlertOctagon, label: "Crashes" },
                            { id: "files", icon: Folder, label: "Files" },
                            { id: "chat", icon: MessageSquare, label: "Chat" },
                            { id: "tools", icon: Wrench, label: "Tools" },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 
                      transition-all whitespace-nowrap 
                      ${activeTab === tab.id
                                        ? "bg-white dark:bg-[#607AD6] text-[#607AD6] dark:text-white shadow"
                                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                    }`}
                            >
                                <tab.icon size={14} />
                                <span className="hidden lg:inline">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* RIGHT — THEME BUTTON */}
                <div className="flex items-center flex-shrink-0 ml-2">
                    {onToggleTheme && (
                        <button
                            onClick={onToggleTheme}
                            className="p-2.5 rounded-xl 
                 text-slate-500 dark:text-slate-400
                 hover:bg-slate-100 dark:hover:bg-slate-800 
                 border border-transparent hover:border-slate-300 
                 dark:hover:border-slate-600 transition"
                            title="Toggle Theme"
                        >
                            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                    )}
                </div>
            </div>


            {/* Header End */}

            {/* Main Content */}
            <div className="flex-1 overflow-hidden relative bg-slate-50 dark:bg-slate-950">
                {activeTab === 'overview' && <OverviewScreen />}
                {activeTab === 'screen' && (
                    <div className="bg-white h-full flex flex-col items-center justify-center p-8 bg-slate-200 dark:bg-slate-900/50">
                        {isRequestingScreen && (
                            <div className="absolute inset-0 bg-black/60 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
                                <div className="w-12 h-12 border-4 border-[#607AD6] border-t-transparent rounded-full animate-spin mb-4"></div>
                                <div className="text-white font-semibold">Requesting user permission...</div>
                            </div>
                        )}
                        <ScreenMirror
                            deviceModel={device.model}
                            isOnline={device.status === 'online'}
                            onRequestStart={handleRequestScreen}
                            isActive={isScreenShareActive}
                            currentFrame={currentFrame}
                        />
                    </div>
                )}
                {activeTab === 'logs' && <LogViewer deviceId={device.deviceId} isPaused={isPaused} setPaused={setPaused} logs={[]} onSetLogs={function (logs: LogEntry[]): void {
                    throw new Error('Function not implemented.');
                }} onClear={function (): void {
                    throw new Error('Function not implemented.');
                }} />}
                
                {activeTab === 'livelogs' && <LiveLogViewer deviceId={device.deviceId} isPaused={isPaused} setPaused={setPaused} logs={[]} onSetLogs={function (logs: LogEntry[]): void {
                    throw new Error('Function not implemented.');
                }} onClear={function (): void {
                    throw new Error('Function not implemented.');
                }} />}

                {activeTab === 'network' && <NetworkLogs deviceId={device.deviceId} />}

                {activeTab === 'database' && (
                    <DatabaseView />
                )}

                {activeTab === 'crashes' && (
                    // <div className="p-6 overflow-auto">
                    //     <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Crash Reports</h2>
                    //     <div className="text-slate-500 dark:text-slate-400">No crashes recorded</div>
                    // </div>
                    <CrashView />
                )}

                {activeTab === 'files' && (
                    <DirectoryView deviceId={device.deviceId} />
                )}

                {activeTab === 'chat' && (
                    <ChatScreen />
                )}

                {activeTab === 'journey' && (
                    <div className="p-6 overflow-auto">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">User Journey</h2>
                        <div className="text-slate-500 dark:text-slate-400">User interaction timeline</div>
                    </div>
                )}

                {activeTab === 'tools' && (
                    <DeveloperTools deviceId={device.deviceId} />
                )}
            </div>
        </div>
    );
};

export default DeviceSession;