import React, { useState, useEffect, useRef } from 'react';
import { X, Layers, Settings, UserCircle, LayoutDashboard, Menu, HelpCircle, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import AppSelector from './AppSelector';
import DeviceList from './DeviceList';
import DeviceSession from './DeviceSession';
import ProfileScreen from './ProfileScreen';
import SettingsModal from './SettingsModal';
import UserGuide from './UserGuide';
import Sidebar from './Sidebar';
import { Dashboard } from './dashboard2/Dashboard';
import ServerDown from './ServerDown';

import { apiClient } from '../services/apiClient';
import { AppDefinition, Device, Tab, AppConfig } from '../types';

interface DashboardLayoutProps {
    toggleTheme: () => void;
    config: AppConfig;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ toggleTheme, config, setConfig }) => {
    const navigate = useNavigate();

    // Data States
    const [apps, setApps] = useState<AppDefinition[]>([]);
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
    const [devices, setDevices] = useState<Device[]>([]);
    const [tabs, setTabs] = useState<Tab[]>([]);
    const [activeTabId, setActiveTabId] = useState<string | null>(null);

    // UI States
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isLoadingApps, setIsLoadingApps] = useState(true);
    const [isLoadingDevices, setIsLoadingDevices] = useState(false);
    const [showAppSelector, setShowAppSelector] = useState(false);
    const [isServerUp, setIsServerUp] = useState(true);

    // Modals
    const [showSettings, setShowSettings] = useState(false);
    const [showGuide, setShowGuide] = useState(false);
    const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);

    // Session Timeout Logic
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const resetTimeout = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setShowTimeoutWarning(false);
        timeoutRef.current = setTimeout(() => {
            setShowTimeoutWarning(true);
        }, 15 * 60 * 1000); // 15 minutes
    };

    useEffect(() => {
        // Add event listeners for activity
        window.addEventListener('mousemove', resetTimeout);
        window.addEventListener('keydown', resetTimeout);
        window.addEventListener('click', resetTimeout);
        window.addEventListener('scroll', resetTimeout);
        resetTimeout();
        return () => {
            window.removeEventListener('mousemove', resetTimeout);
            window.removeEventListener('keydown', resetTimeout);
            window.removeEventListener('click', resetTimeout);
            window.removeEventListener('scroll', resetTimeout);
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        }
    }, []);

    // Initial Data Load
    useEffect(() => {
        const loadApps = async () => {
            try {
                setIsLoadingApps(true);
                // Check server first
                const serverStatus = await apiClient.getServerStatus();
                setIsServerUp(serverStatus);

                if (!serverStatus) return;

                const fetchedApps = await apiClient.getApps();
                setApps(fetchedApps);

                if (fetchedApps.length === 0) {
                    // No apps? Go to Onboarding
                    navigate('/onboarding');
                } else if (!selectedAppId) {
                    setShowAppSelector(true);
                }
            } catch (err) {
                console.error("Failed to load apps", err);
            } finally {
                setIsLoadingApps(false);
            }
        };

        loadApps();
        apiClient.connectSocket();
    }, [navigate]);

    // Load devices/tabs when app changes
    useEffect(() => {
        if (selectedAppId) {
            setShowAppSelector(false);
            const loadDevices = async () => {
                setIsLoadingDevices(true);
                const fetchedDevices = await apiClient.getDevices(selectedAppId);
                setDevices(fetchedDevices);
                setIsLoadingDevices(false);
            };
            loadDevices();

            // Ensure Dashboard Tab exists
            const dashboardId = `dashboard_${selectedAppId}`;
            const app = apps.find(a => a.id === selectedAppId);
            if (app) {
                setTabs(prev => {
                    const existingDashboard = prev.find(t => t.id === dashboardId);
                    if (existingDashboard) return prev;
                    const newTab: Tab = { id: dashboardId, type: 'app-overview', title: 'App Dashboard', data: app };
                    return [newTab]; // Reset to dashboard only
                });
                setActiveTabId(dashboardId);
            }
        }
    }, [selectedAppId, apps]);

    const handleDeviceSelect = (device: Device) => {
        const existingTab = tabs.find(t => t.id === device.deviceId);
        if (existingTab) {
            setActiveTabId(existingTab.id);
        } else {
            const newTab: Tab = {
                id: device.deviceId,
                type: 'device',
                title: `${device.userName}`,
                data: device
            };
            setTabs([...tabs, newTab]);
            setActiveTabId(newTab.id);
        }
        setIsMobileMenuOpen(false);
    };

    const handleDeviceAdded = (newDevice: Device) => {
        setDevices([...devices, newDevice]);
    };

    const openProfile = () => {
        const id = 'profile_tab';
        if (!tabs.find(t => t.id === id)) {
            setTabs([...tabs, { id, type: 'profile', title: 'My Profile' }]);
        }
        setActiveTabId(id);
        setIsMobileMenuOpen(false);
    };

    const closeTab = (e: React.MouseEvent, tabId: string) => {
        e.stopPropagation();
        const newTabs = tabs.filter(t => t.id !== tabId);
        setTabs(newTabs);
        if (activeTabId === tabId) {
            setActiveTabId(newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null);
        }
    };

    if (isLoadingApps) {
        return (
            <div className="flex justify-center items-center h-screen w-screen bg-zinc-50 dark:bg-zinc-950 relative">
                <div className=" w-8 h-8 border-4 border-zinc-300 border-t-zinc-600 rounded-full animate-spin"></div>
            </div>
        )
    }


    if (!isServerUp) {
        return (
            <div className="h-screen w-screen bg-zinc-50 dark:bg-zinc-950 relative">
                <div className="absolute top-4 right-4 z-50">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg"
                        aria-label="Toggle theme"
                        title="Toggle theme"
                    >
                        {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>
                <ServerDown />
            </div>
        )
    }

    if (showAppSelector) {
        return (
            <div className="h-screen w-screen bg-zinc-50 dark:bg-zinc-950 relative">
                <div className="absolute top-4 right-4 z-50">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg"
                        aria-label="Toggle theme"
                        title="Toggle theme"
                    >
                        {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>
                <AppSelector
                    apps={apps}
                    onSelect={(id) => {
                        const app = apps.find(a => a.id === id);
                        if (app) {
                            const dashboardId = `dashboard_${id}`;
                            const newTab: Tab = { id: dashboardId, type: 'app-overview', title: 'App Dashboard', data: app };
                            setTabs([newTab]);
                            setActiveTabId(dashboardId);
                        }
                        setSelectedAppId(id);
                        setShowAppSelector(false);
                    }}
                    onCreate={() => navigate('/onboarding')}
                    onAppDeleted={(deletedId) => {
                        setApps(prev => prev.filter(a => a.id !== deletedId));
                        if (selectedAppId === deletedId) setSelectedAppId(null);
                    }}
                />
            </div>
        );
    }

    const activeTab = tabs.find(t => t.id === activeTabId);
    const selectedApp = apps.find(a => a.id === selectedAppId);

    return (
        <div className="flex h-screen w-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-200 font-sans transition-colors duration-200">

            {/* Session Timeout Warning Modal */}
            {showTimeoutWarning && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-2xl max-w-sm text-center border border-zinc-200 dark:border-zinc-700 animate-scale-in">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                            <UserCircle size={40} />
                        </div>
                        <h2 className="text-2xl font-bold mb-3 text-zinc-900 dark:text-white">Still here?</h2>
                        <p className="text-zinc-600 dark:text-zinc-400 mb-8 text-sm leading-relaxed">You've been inactive for 15 minutes. Click below to keep your session active.</p>
                        <button
                            onClick={resetTimeout}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all w-full shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                            I'm Active
                        </button>
                    </div>
                </div>
            )}

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-lg border-b border-zinc-200 dark:border-zinc-800 flex items-center px-4 z-40 justify-between shadow-sm">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        aria-label="Open menu"
                        title="Open menu"
                    >
                        <Menu />
                    </button>
                    <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SpectraMonitor</span>
                </div>
                <div className="flex gap-1">
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        aria-label="Toggle theme"
                        title="Toggle theme"
                    >
                        {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    <button
                        onClick={() => setShowSettings(true)}
                        className="p-2.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                        aria-label="Open settings"
                        title="Open settings"
                    >
                        <Settings size={20} />
                    </button>
                </div>
            </div>

            {/* Sidebar Container */}
            <div className={`fixed inset-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 md:flex md:flex-row transition-transform duration-300 ease-in-out`}>
                {/* <Sidebar
                    apps={apps}
                    selectedAppId={selectedAppId}
                    onSelectApp={(id) => { setSelectedAppId(id); }}
                    onAddApp={() => navigate('/onboarding')}
                    className="h-full"
                /> */}

                {selectedApp ? (
                    <DeviceList
                        appName={selectedApp.name}
                        appId={selectedApp.id}
                        devices={devices}
                        onSelectDevice={handleDeviceSelect}
                        onDeviceAdded={handleDeviceAdded}
                        className="h-full shadow-xl md:shadow-none"
                        isLoading={isLoadingDevices}
                        onNavigateBack={() => setShowAppSelector(true)}
                    />
                ) : (
                    <div className="w-80 bg-white dark:bg-black border-r border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400">
                        {isLoadingApps ? <div className="w-8 h-8 border-4 border-zinc-300 border-t-[#607AD6] rounded-full animate-spin"></div> : "Select an App"}
                    </div>
                )}

                <div
                    className="md:hidden absolute inset-0 -z-10 bg-black/50"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
                ></div>
            </div>

            {/* Floating Action Buttons */}
            <div className="hidden md:flex fixed bottom-6 left-6 z-50 flex-col gap-3">
                <button
                    onClick={() => setShowGuide(true)}
                    className="group w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-lg transition-all transform hover:scale-110 active:scale-95"
                    title="User Guide"
                    aria-label="Open user guide"
                >
                    <HelpCircle size={20} className="group-hover:animate-pulse" />
                </button>
                <button
                    onClick={openProfile}
                    className="group w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-500 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-lg transition-all transform hover:scale-110 active:scale-95"
                    title="Profile"
                    aria-label="Open profile"
                >
                    <UserCircle size={20} />
                </button>
                <button
                    onClick={() => setShowSettings(true)}
                    className="group w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-purple-500 dark:hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400 hover:shadow-lg transition-all transform hover:scale-110 active:scale-95"
                    title="Settings"
                    aria-label="Open settings"
                >
                    <Settings size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                </button>
            </div>

            {/* Main Workspace */}
            <div className="flex-1 flex flex-col min-w-0 bg-zinc-50 dark:bg-zinc-950 pt-14 md:pt-0 transition-colors">

                {/* Tabs Bar */}
                <div className="h-12 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 flex items-end px-4 space-x-2 overflow-x-auto no-scrollbar shadow-sm z-20">
                    <button
                        onClick={() => setShowAppSelector(true)}
                        className="
                            mb-2 px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300
                            bg-zinc-100 dark:bg-zinc-900 
                            hover:bg-zinc-200 dark:hover:bg-zinc-800 
                            border border-zinc-200 dark:border-zinc-800
                            active:scale-95
                            rounded-md flex items-center gap-2 transition-all group
                        "
                    >
                        <Layers size={14} className="text-zinc-500 group-hover:text-white transition-colors" />
                        <span>Apps</span>
                    </button>

                    <div className="h-6 w-[1px] bg-zinc-200 dark:bg-zinc-800 mb-3 mx-2"></div>

                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            onClick={() => setActiveTabId(tab.id)}
                            className={`
                                group flex items-center min-w-[140px] max-w-[200px] h-9 px-4 rounded-t-lg text-xs cursor-pointer 
                                border-t border-x transition-all select-none relative
                                ${activeTabId === tab.id
                                    ? `
                                        bg-white dark:bg-zinc-950 
                                        text-white font-semibold
                                        border-zinc-200 dark:border-zinc-800
                                        border-b-transparent
                                        mb-[-1px] z-10 
                                        shadow-[0_-2px_5px_rgba(0,0,0,0.02)]
                                        before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[2px] before:bg-white before:rounded-t-lg
                                      `
                                    : `
                                        bg-zinc-50/50 dark:bg-zinc-900/50 
                                        border-transparent
                                        text-zinc-500 dark:text-zinc-400
                                        hover:bg-zinc-100 dark:hover:bg-zinc-800
                                        hover:text-zinc-700 dark:hover:text-zinc-300
                                        mb-1 rounded-lg border-b border-b-transparent
                                      `
                                }
                            `}
                        >
                            {tab.type === "app-overview" && (
                                <LayoutDashboard
                                    size={13}
                                    className={`mr-2.5 transition-colors ${activeTabId === tab.id ? "text-zinc-300" : "text-zinc-400 group-hover:text-zinc-500"}`}
                                />
                            )}
                            <span className="truncate mr-2 flex-1">{tab.title}</span>
                            <button
                                onClick={(e) => closeTab(e, tab.id)}
                                className={`
                                    p-0.5 rounded-full transition-all
                                    ${activeTabId === tab.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
                                    hover:bg-red-500/10 hover:text-red-500 text-zinc-400
                                `}
                            >
                                <X size={15} />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 relative overflow-hidden bg-white dark:bg-black shadow-inner">
                    {activeTab?.type === 'device' && activeTab.data && (
                        <DeviceSession
                            key={activeTab.id}
                            device={activeTab.data}
                            onToggleTheme={toggleTheme}
                            isDarkMode={config.theme === 'dark'}
                        />
                    )}
                    {activeTab?.type === 'profile' && (
                        <ProfileScreen />
                    )}
                    {activeTab?.type === 'app-overview' && activeTab.data && (
                        <Dashboard />
                    )}
                    {!activeTab && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-300 dark:text-zinc-800 pointer-events-none select-none">
                            <Layers size={96} />
                            <h1 className="text-4xl font-bold mt-4 tracking-tighter text-zinc-400 dark:text-zinc-700">SpectraMonitor</h1>
                        </div>
                    )}
                </div>
            </div>

            <SettingsModal
                isOpen={showSettings}
                onClose={() => setShowSettings(false)}
                config={config}
                setConfig={setConfig}
            />

            <UserGuide
                isOpen={showGuide}
                onClose={() => setShowGuide(false)}
            />
        </div >
    );
};

export default DashboardLayout;
