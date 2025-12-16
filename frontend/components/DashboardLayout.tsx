import React, { useState, useEffect, useRef } from 'react';
import { X, Layers, Settings, UserCircle, LayoutDashboard, Menu, HelpCircle, Moon, Sun, ChevronsUpDown, LogOut, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import AppSelector from './AppSelector';
import DeviceList from './DeviceList';
import DeviceSession from './DeviceSession';
import ProfileScreen from './ProfileScreen';
import SettingsModal from './SettingsModal';
import UserGuide from './UserGuide';
import { Dashboard } from './dashboard2/Dashboard';
import ServerDown from './ServerDown';

import { apiClient } from '../services/apiClient';
import { AppDefinition, Device, Tab, AppConfig } from '../types';

interface DashboardLayoutProps {
    toggleTheme: () => void;
    config: AppConfig;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

const NavItem = ({ active, icon: Icon, label, onClick }: any) => (
    <button
       onClick={onClick}
       className={`w-full flex items-center gap-4 px-5 py-3 mb-2 transition-all duration-100 group relative ${
       active
           ? 'bg-brand-purple text-white shadow-pixel border-2 border-brand-purple translate-x-1'
           : 'text-gray-500 hover:text-white hover:bg-white/5 border-2 border-transparent hover:border-white/10'
       }`}
   >
       <Icon size={18} className={`relative z-10 ${active ? 'text-white' : 'text-gray-500 group-hover:text-brand-cyan'}`} strokeWidth={active ? 3 : 2} />
       <span className="font-bold text-xs uppercase tracking-widest relative z-10">{label}</span>
   </button>
);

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
            <div className="flex justify-center items-center h-screen w-screen bg-background relative">
                <div className=" w-8 h-8 border-4 border-border border-t-brand-cyan rounded-full animate-spin"></div>
            </div>
        )
    }


    if (!isServerUp) {
        return (
            <div className="h-screen w-screen bg-background relative">
                <div className="absolute top-4 right-4 z-50">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-gray-500 hover:bg-white/10 rounded-lg"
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
            <div className="h-screen w-screen bg-background relative">
                <div className="absolute top-4 right-4 z-50">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-gray-500 hover:bg-white/10 rounded-lg"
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
        <div className="flex h-screen w-screen bg-background text-gray-200 font-mono transition-colors duration-200 overflow-hidden">

            {/* Session Timeout Warning Modal */}
            {showTimeoutWarning && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-surface p-8 border-2 border-brand-purple shadow-pixel text-center">
                        <div className="w-20 h-20 bg-brand-cyan/10 border-2 border-brand-cyan text-brand-cyan flex items-center justify-center mx-auto mb-6">
                            <UserCircle size={40} />
                        </div>
                        <h2 className="text-2xl font-black mb-3 text-white uppercase tracking-tighter">Still here?</h2>
                        <p className="text-gray-400 mb-8 text-xs font-bold uppercase tracking-widest">Session timeout in progress</p>
                        <button
                            onClick={resetTimeout}
                            className="bg-brand-purple text-white px-8 py-3.5 font-bold uppercase tracking-widest hover:bg-brand-pink transition-all w-full shadow-pixel"
                        >
                            I'm Active
                        </button>
                    </div>
                </div>
            )}

            {/* Desktop Sidebar (Reskinned) */}
            <div className={`hidden md:flex w-72 h-screen flex-col border-r-2 border-border bg-background z-20`}>
                 {/* Org Switcher Header */}
                <div className="p-4 border-b-2 border-border bg-surface">
                    <button
                        onClick={() => setShowAppSelector(true)}
                        className="w-full flex items-center justify-between p-2 border-2 border-border hover:border-brand-cyan bg-background transition-colors group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-brand-cyan flex items-center justify-center shadow-pixel-sm">
                                <span className="font-black text-black">W</span>
                            </div>
                            <div className="text-left">
                                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Project</div>
                                <div className="text-xs font-bold text-white uppercase group-hover:text-brand-cyan truncate max-w-[120px]">{selectedApp ? selectedApp.name : 'Select App'}</div>
                            </div>
                        </div>
                        <ChevronsUpDown size={14} className="text-gray-500" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
                     <p className="px-5 text-[10px] font-bold text-brand-cyan/70 uppercase tracking-[0.2em] mb-3">:: Monitor</p>

                     {/* If App Selected, show its options, else show selector trigger */}
                     {selectedApp ? (
                        <>
                             {/* Device List integrated here or separate? Original had DeviceList component.
                                 We will try to reuse DeviceList but wrap/style it or just list devices here manually if simpler.
                                 Let's keep DeviceList but pass className to style it? Or recreate the list here.
                                 The prompt says "dont modify logic". DeviceList has logic.
                                 So I should render DeviceList but maybe it needs styling updates internally.
                             */}
                             <DeviceList
                                appName={selectedApp.name}
                                appId={selectedApp.id}
                                devices={devices}
                                onSelectDevice={handleDeviceSelect}
                                onDeviceAdded={handleDeviceAdded}
                                className="bg-transparent shadow-none"
                                isLoading={isLoadingDevices}
                                onNavigateBack={() => setShowAppSelector(true)}
                                // Pass a prop to force "NeoPop" style if I update DeviceList?
                                // Or rely on global CSS overrides?
                            />
                        </>
                     ) : (
                        <div className="text-center p-4">
                            <button onClick={() => setShowAppSelector(true)} className="text-brand-cyan underline uppercase font-bold text-xs">Select App</button>
                        </div>
                     )}

                     <div className="my-6 border-t-2 border-border border-dashed mx-4"></div>
                     <p className="px-5 text-[10px] font-bold text-brand-pink/70 uppercase tracking-[0.2em] mb-3">:: System</p>
                     <NavItem active={activeTab?.type === 'profile'} icon={UserCircle} label="Profile" onClick={openProfile} />
                     <NavItem active={showSettings} icon={Settings} label="Settings" onClick={() => setShowSettings(true)} />

                </div>

                 <div className="p-4 border-t-2 border-border bg-surface">
                    <button
                    onClick={() => navigate('/')}
                    className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-brand-pink/30 text-brand-pink hover:bg-brand-pink hover:text-white hover:border-brand-pink transition-all font-bold text-xs uppercase tracking-widest shadow-none hover:shadow-pixel"
                    >
                    <LogOut size={16} />
                    <span>Exit</span>
                    </button>
                </div>
            </div>


            {/* Main Workspace */}
            <div className="flex-1 flex flex-col min-w-0 bg-dot-grid pt-14 md:pt-0 relative">

                {/* Mobile Header (Reskinned) */}
                <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-surface border-b-2 border-border flex items-center px-4 z-40 justify-between shadow-lg">
                     <span className="font-black text-white text-lg tracking-tighter uppercase">WATCH<span className="text-brand-purple">DOG</span></span>
                     <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-brand-cyan border-2 border-brand-cyan p-2 active:bg-brand-cyan active:text-black">
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                 {/* Mobile Sidebar Overlay */}
                 {isMobileMenuOpen && (
                    <div className="fixed inset-0 z-50 md:hidden flex">
                        <div className="w-72 h-full bg-background border-r-2 border-border shadow-2xl overflow-y-auto">
                             {/* Mobile Sidebar Content - Duplicate of Desktop for now */}
                             <DeviceList
                                appName={selectedApp?.name || 'App'}
                                appId={selectedApp?.id || ''}
                                devices={devices}
                                onSelectDevice={handleDeviceSelect}
                                onDeviceAdded={handleDeviceAdded}
                                className="bg-transparent"
                                isLoading={isLoadingDevices}
                                onNavigateBack={() => setShowAppSelector(true)}
                            />
                        </div>
                        <div className="flex-1 bg-black/90" onClick={() => setIsMobileMenuOpen(false)} />
                    </div>
                )}


                {/* Tabs Bar (Reskinned) */}
                <div className="h-10 bg-background border-b-2 border-border flex items-end px-2 gap-1 overflow-x-auto no-scrollbar z-20">
                     <button
                        onClick={() => setShowAppSelector(true)}
                        className="
                            mb-0 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400
                            hover:text-brand-cyan
                            flex items-center gap-2 transition-all group
                        "
                    >
                        <Layers size={14} />
                        <span>Apps</span>
                    </button>
                    <div className="h-4 w-[2px] bg-border mb-3 mx-2"></div>

                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            onClick={() => setActiveTabId(tab.id)}
                            className={`
                                flex items-center min-w-[140px] max-w-[200px] h-8 px-4 text-[10px] font-bold uppercase tracking-widest cursor-pointer
                                border-t-2 border-x-2 transition-all select-none relative
                                ${activeTabId === tab.id
                                    ? 'bg-[#180a29] border-[#361b54] border-b-[#180a29] text-white -mb-[2px] z-10'
                                    : 'bg-transparent border-transparent text-gray-500 hover:bg-white/5 hover:text-white'
                                }
                            `}
                        >
                             {tab.type === "app-overview" && <LayoutDashboard size={12} className="mr-2 text-brand-purple" />}
                             {tab.type === "device" && <Smartphone size={12} className="mr-2 text-brand-cyan" />}

                            <span className="truncate mr-2 flex-1">{tab.title}</span>
                            <button
                                onClick={(e) => closeTab(e, tab.id)}
                                className={`hover:text-brand-pink transition-colors`}
                            >
                                <X size={12} />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 relative overflow-hidden bg-background/50 backdrop-blur-sm">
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
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-300 dark:text-zinc-800 pointer-events-none select-none opacity-20">
                             <div className="w-24 h-24 border-4 border-dashed border-brand-purple rounded-full flex items-center justify-center animate-spin-slow">
                                <Layers size={48} className="text-brand-cyan" />
                             </div>
                            <h1 className="text-4xl font-black mt-8 tracking-tighter text-white uppercase">Watchdog</h1>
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
