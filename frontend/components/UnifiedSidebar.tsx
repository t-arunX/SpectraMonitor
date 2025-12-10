import React, { useState } from 'react';
import { AppDefinition, Device } from '../types';
import { LayoutGrid, Plus, Smartphone, Signal, WifiOff, Search, ArrowLeft, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface UnifiedSidebarProps {
    apps: AppDefinition[];
    selectedAppId: string | null;
    onSelectApp: (id: string) => void;
    onAddApp?: () => void;
    devices: Device[];
    onSelectDevice: (device: Device) => void;
    appName: string;
    appId: string;
    isLoadingDevices?: boolean;
    onDeviceAdded?: (device: Device) => void;
    onNavigateBack?: () => void;
    className?: string;
}

const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({
    apps,
    selectedAppId,
    onSelectApp,
    onAddApp,
    devices,
    onSelectDevice,
    appName,
    isLoadingDevices,
    onNavigateBack,
    className
}) => {
    const [search, setSearch] = useState('');
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [hoveredApp, setHoveredApp] = useState<string | null>(null);

    const filtered = devices.filter(d =>
        d.userName.toLowerCase().includes(search.toLowerCase()) ||
        d.model.toLowerCase().includes(search.toLowerCase())
    );

    const onlineCount = devices.filter(d => d.status === 'online').length;

    return (
        <div className={`relative flex bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-[20vw] min-w-[280px] max-w-[320px]'} ${className}`}>

            {/* App Icons Column - Inspired by VS Code Activity Bar */}
            <div className="w-16 flex-shrink-0 bg-gradient-to-b from-zinc-100 to-zinc-50 dark:from-zinc-900 dark:to-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col items-center py-4 space-y-2">
                {/* Logo */}
                <div className="w-11 h-11 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 dark:shadow-blue-500/10 mb-3 cursor-pointer group hover:scale-105 transition-transform">
                    <LayoutGrid className="text-white" size={20} />
                </div>

                <div className="w-8 h-px bg-zinc-300 dark:bg-zinc-700 mb-2" />

                {/* App Icons */}
                {apps.map((app) => (
                    <div key={app.id} className="relative">
                        <button
                            onClick={() => onSelectApp(app.id)}
                            onMouseEnter={() => setHoveredApp(app.id)}
                            onMouseLeave={() => setHoveredApp(null)}
                            className={`relative group w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${selectedAppId === app.id
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-md scale-105'
                                : 'bg-transparent text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white hover:scale-105'
                                }`}
                        >
                            <span className="text-lg">{app.icon}</span>

                            {/* Active Indicator - Inspired by Discord */}
                            {selectedAppId === app.id && (
                                <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 dark:bg-blue-400 rounded-r-full" />
                            )}
                        </button>

                        {/* Tooltip - Inspired by Slack */}
                        {hoveredApp === app.id && !isCollapsed && (
                            <div className="absolute left-16 top-1/2 -translate-y-1/2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium px-3 py-1.5 rounded-lg shadow-xl z-50 whitespace-nowrap pointer-events-none animate-fade-in">
                                {app.name}
                                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-zinc-900 dark:bg-zinc-100 rotate-45" />
                            </div>
                        )}
                    </div>
                ))}

                {/* Add App Button */}
                <button
                    onClick={onAddApp}
                    className="w-11 h-11 rounded-xl flex items-center justify-center bg-transparent border-2 border-dashed border-zinc-300 dark:border-zinc-700 text-zinc-400 dark:text-zinc-500 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-all hover:scale-105"
                    title="Add Application"
                >
                    <Plus size={20} />
                </button>
            </div>

            {/* Device List Section */}
            {!isCollapsed && (
                <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-zinc-950">
                    {/* Header - Inspired by Slack */}
                    <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
                        <div className="flex justify-between items-center mb-3">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                <button
                                    onClick={onNavigateBack}
                                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex-shrink-0 group"
                                    title="Back to Apps"
                                >
                                    <ArrowLeft size={16} className="text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
                                </button>
                                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 truncate">{appName}</h2>
                            </div>
                        </div>

                        {/* Stats Badge */}
                        <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center gap-1.5 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-md">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                <span className="text-xs font-semibold text-green-700 dark:text-green-400">{onlineCount} online</span>
                            </div>
                            <div className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-md">
                                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{devices.length} total</span>
                            </div>
                        </div>

                        {/* Search - Inspired by VS Code */}
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search devices..."
                                className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg py-2 pl-9 pr-8 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded transition-colors"
                                >
                                    <X size={14} className="text-zinc-500 dark:text-zinc-400" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Device List - Inspired by Slack's channel list */}
                    <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
                        {isLoadingDevices ? (
                            [1, 2, 3, 4].map(i => (
                                <div key={i} className="h-16 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                            ))
                        ) : filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Smartphone size={32} className="text-zinc-300 dark:text-zinc-700 mb-2" />
                                <p className="text-sm text-zinc-500 dark:text-zinc-400">No devices found</p>
                                {search && (
                                    <button
                                        onClick={() => setSearch('')}
                                        className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                                    >
                                        Clear search
                                    </button>
                                )}
                            </div>
                        ) : (
                            filtered.map(device => (
                                <div
                                    key={device.deviceId}
                                    onClick={() => onSelectDevice(device)}
                                    className="group flex items-center p-3 rounded-lg cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 hover:shadow-sm active:scale-[0.98]"
                                >
                                    {/* Device Icon with Status */}
                                    <div className={`relative flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 ${device.status === 'online'
                                        ? 'bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-600 dark:text-blue-400'
                                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                                        }`}>
                                        <Smartphone size={18} />
                                        <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-zinc-950 ${device.status === 'online' ? 'bg-green-500' :
                                            device.status === 'background' ? 'bg-yellow-500' : 'bg-zinc-400'
                                            }`} />
                                    </div>

                                    {/* Device Info */}
                                    <div className="ml-3 flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-0.5">
                                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                {device.userName}
                                            </p>
                                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">{device.sessionDuration}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-zinc-500 dark:text-zinc-400">
                                            <span className="truncate">{device.model}</span>
                                            <span className="flex items-center gap-1 ml-2">
                                                {device.status === 'offline' ? <WifiOff size={10} /> : <Signal size={10} />}
                                                <span>{device.batteryLevel}%</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Collapse Toggle - Inspired by VS Code */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-6 w-6 h-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-full flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-zinc-600 hover:shadow-lg transition-all z-10 group"
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
                {isCollapsed ? (
                    <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                ) : (
                    <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                )}
            </button>
        </div>
    );
};

export default UnifiedSidebar;


interface UnifiedSidebarProps {
    apps: AppDefinition[];
    selectedAppId: string | null;
    onSelectApp: (id: string) => void;
    onAddApp?: () => void;
    devices: Device[];
    onSelectDevice: (device: Device) => void;
    appName: string;
    appId: string;
    isLoadingDevices?: boolean;
    onDeviceAdded?: (device: Device) => void;
    onNavigateBack?: () => void;
    className?: string;
}

const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({
    apps,
    selectedAppId,
    onSelectApp,
    onAddApp,
    devices,
    onSelectDevice,
    appName,
    isLoadingDevices,
    onNavigateBack,
    className
}) => {
    const [search, setSearch] = useState('');
    const [isCollapsed, setIsCollapsed] = useState(false);

    const filtered = devices.filter(d =>
        d.userName.toLowerCase().includes(search.toLowerCase()) ||
        d.model.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className={`relative flex bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-[20vw] min-w-[280px] max-w-[320px]'} ${className}`}>

            {/* App Icons Column */}
            <div className="w-16 flex-shrink-0 bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900 border-r border-zinc-200 dark:border-zinc-800 flex flex-col items-center py-4 space-y-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mb-2 cursor-pointer">
                    <LayoutGrid className="text-white" size={18} />
                </div>

                {apps.map((app) => (
                    <button
                        key={app.id}
                        onClick={() => onSelectApp(app.id)}
                        className={`relative group w-10 h-10 rounded-xl flex items-center justify-center transition-all ${selectedAppId === app.id
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm scale-105 border border-blue-200 dark:border-blue-700'
                            : 'bg-transparent text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-white'
                            }`}
                        title={app.name}
                    >
                        <span className="text-base">{app.icon}</span>
                    </button>
                ))}

                <button
                    onClick={onAddApp}
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-transparent border border-zinc-300 dark:border-zinc-700 border-dashed text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500 transition-colors"
                    title="Add Application"
                >
                    <Plus size={18} />
                </button>
            </div>

            {/* Device List Section */}
            {!isCollapsed && (
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Header */}
                    <div className="p-3 border-b border-zinc-200 dark:border-zinc-800 bg-gradient-to-r from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900">
                        <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2 min-w-0">
                                <button
                                    onClick={onNavigateBack}
                                    className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors flex-shrink-0"
                                    title="Back to Apps"
                                >
                                    <ArrowLeft size={14} className="text-zinc-600 dark:text-zinc-400" />
                                </button>
                                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">{appName}</h2>
                            </div>
                        </div>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2">{devices.length} Active Sessions</p>

                        <div className="relative">
                            <Search className="absolute left-2 top-1.5 w-3.5 h-3.5 text-zinc-400" />
                            <input
                                type="text"
                                placeholder="Find user..."
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-lg py-1 pl-7 pr-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-blue-500 transition-colors"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Device List */}
                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {isLoadingDevices ? (
                            [1, 2, 3, 4].map(i => (
                                <div key={i} className="h-14 w-full bg-zinc-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                            ))
                        ) : (
                            filtered.map(device => (
                                <div
                                    key={device.deviceId}
                                    onClick={() => onSelectDevice(device)}
                                    className="group flex items-center p-2 rounded-lg cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 hover:shadow-sm"
                                >
                                    <div className={`relative flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${device.status === 'online' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-500'}`}>
                                        <Smartphone size={16} />
                                        <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white dark:border-zinc-950 ${device.status === 'online' ? 'bg-green-500' :
                                            device.status === 'background' ? 'bg-yellow-500' : 'bg-zinc-500'
                                            }`} />
                                    </div>

                                    <div className="ml-2 flex-1 min-w-0">
                                        <div className="flex justify-between items-center">
                                            <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 truncate">{device.userName}</p>
                                            <span className="text-[9px] text-zinc-500 dark:text-zinc-400">{device.sessionDuration}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px] text-zinc-500 dark:text-zinc-400">
                                            <span className="truncate">{device.model}</span>
                                            <span className="flex items-center gap-1">
                                                {device.status === 'offline' ? <WifiOff size={9} /> : <Signal size={9} />}
                                                <span>{device.batteryLevel}%</span>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Collapse Toggle */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-4 w-6 h-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:shadow-md transition-all z-10"
                title={isCollapsed ? 'Expand' : 'Collapse'}
            >
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
        </div>
    );
};

export default UnifiedSidebar;
