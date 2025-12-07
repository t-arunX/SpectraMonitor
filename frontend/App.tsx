
import React, { useState, useEffect, useRef } from 'react';

import { X, Layers, Settings, UserCircle, LayoutDashboard, Menu, HelpCircle, Moon, Sun, BarChart } from 'lucide-react';
import AppOnboarding from './components/AppOnboarding';
import AppSelector from './components/AppSelector';
import Dashboard from './components/DashBoard';
import DeviceList from './components/DeviceList';
import DeviceSession from './components/DeviceSession';
import ProfileScreen from './components/ProfileScreen';
import SettingsModal from './components/SettingsModal';
import UserGuide from './components/UserGuide';
import { apiClient } from './services/apiClient';
import { AppDefinition, Device, Tab, AppConfig } from './types';
import Sidebar from './components/Sidebar';
import Analytics from './components/Analytics';

const App: React.FC = () => {
  const [apps, setApps] = useState<AppDefinition[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoadingApps, setIsLoadingApps] = useState(true);
  const [isLoadingDevices, setIsLoadingDevices] = useState(false);

  // UI States
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [showAppSelector, setShowAppSelector] = useState(false); // If true, shows grid. If false and selectedAppId exists, shows dashboard.

  // Settings & Theme
  const [showSettings, setShowSettings] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [config, setConfig] = useState<AppConfig>({
    theme: 'dark',
    fontSize: 'medium',
    compactMode: false,
    showAnomalies: true
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setConfig(prev => ({ ...prev, theme: savedTheme }));
    }
  }, []);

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

    resetTimeout(); // Initial start

    return () => {
      window.removeEventListener('mousemove', resetTimeout);
      window.removeEventListener('keydown', resetTimeout);
      window.removeEventListener('click', resetTimeout);
      window.removeEventListener('scroll', resetTimeout);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    }
  }, []);

  // Apply theme + persist to browser
  useEffect(() => {
    const root = document.documentElement;

    if (config.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Save theme to browser
    localStorage.setItem("theme", config.theme);
  }, [config.theme]);


  const toggleTheme = () => {
    setConfig(prev => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark"
    }));
  };


  // Initial Data Load
  useEffect(() => {
    const loadApps = async () => {
      try {
        setIsLoadingApps(true);
        const fetchedApps = await apiClient.getApps();
        setApps(fetchedApps);

        // If no apps exist, start onboarding immediately
        if (fetchedApps.length === 0) {
          setIsOnboarding(true);
        } else if (!selectedAppId) {
          // If apps exist but none selected, show selector
          setShowAppSelector(true);
        }
      } catch (err) {
        console.error("Failed to load apps", err);
      } finally {
        setIsLoadingApps(false);
      }
    };
    loadApps();

    // Connect Global Socket
    apiClient.connectSocket();
  }, []);

  // Load devices when app changes
  useEffect(() => {
    if (selectedAppId) {
      setShowAppSelector(false); // Close selector when app is picked
      const loadDevices = async () => {
        setIsLoadingDevices(true);
        const fetchedDevices = await apiClient.getDevices(selectedAppId);
        console.log("Fetched devices:", fetchedDevices);
        setDevices(fetchedDevices);
        setIsLoadingDevices(false);
      };
      loadDevices();

      // Ensure Dashboard Tab exists
      const dashboardId = `dashboard_${selectedAppId}`;
      const app = apps.find(a => a.id === selectedAppId);
      if (app) {
        // Clear tabs from other apps or reset
        setTabs(prev => {
          const existingDashboard = prev.find(t => t.id === dashboardId);
          if (existingDashboard) return prev;
          const newTab: Tab = { id: dashboardId, type: 'app-overview', title: 'App Dashboard', data: app };
          return [newTab]; // Reset to just dashboard on app switch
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

  const openAnalytics = () => {
    const id = 'analytics_tab';
    if (!tabs.find(t => t.id === id)) {
      setTabs([...tabs, { id, type: 'analytics', title: 'Analytics' }]);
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

  const handleAppCreated = (newApp: AppDefinition) => {
    setApps([...apps, newApp]);
    setIsOnboarding(false);
    setSelectedAppId(newApp.id);
    setShowAppSelector(false);
  };

  // --- RENDER LOGIC FOR ONBOARDING / SELECTOR ---

  if (isOnboarding) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-slate-950">
        <div className="absolute top-4 right-4 z-50">
          <button onClick={toggleTheme} className="p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg">
            {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        <AppOnboarding
          onComplete={handleAppCreated}
          onCancel={() => {
            setIsOnboarding(false);
            // If canceling with no apps, we stay here essentially, but logically go to selector (which will be empty/prompt create)
            if (apps.length > 0) setShowAppSelector(true);
          }}
        />
      </div>
    );
  }

  if (showAppSelector) {
    return (
      <div className="h-screen w-screen bg-slate-50 dark:bg-slate-950">
        <div className="absolute top-4 right-4 z-50">
          <button onClick={toggleTheme} className="p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg">
            {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        <AppSelector
          apps={apps}
          onSelect={(id) => {
            setSelectedAppId(id);
            setShowAppSelector(false);
          }}
          onCreate={() => setIsOnboarding(true)}
          onAppDeleted={(deletedId) => {
            setApps(prev => prev.filter(a => a.id !== deletedId));
            if (selectedAppId === deletedId) setSelectedAppId(null);
          }}
        />
      </div>
    );
  }

  // --- MAIN APP RENDER ---

  const activeTab = tabs.find(t => t.id === activeTabId);
  const selectedApp = apps.find(a => a.id === selectedAppId);

  return (
    <div className="flex h-screen w-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 font-sans transition-colors duration-200">

      {/* Session Timeout Warning Modal */}
      {showTimeoutWarning && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-2xl max-w-sm text-center border border-slate-200 dark:border-slate-800 animate-fade-in-up">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserCircle size={32} />
            </div>
            <h2 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Are you still there?</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-8 text-sm">You've been inactive for over 15 minutes. We'll keep your session alive if you're still working.</p>
            <button
              onClick={resetTimeout}
              className="bg-[#607AD6] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition w-full shadow-lg"
            >
              I'm Active
            </button>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 z-40 justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600 dark:text-slate-300">
            <Menu />
          </button>
          <span className="font-bold text-slate-800 dark:text-white">SpectraMonitor</span>
        </div>
        <div className="flex gap-2">
          <button onClick={toggleTheme} className="p-2 text-slate-500 dark:text-slate-400">
            {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setShowSettings(true)} className="p-2 text-slate-500"><Settings size={20} /></button>
        </div>
      </div>

      {/* Sidebar Container */}
      <div className={`fixed inset-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 md:flex md:flex-row transition-transform duration-300 ease-in-out`}>

        <Sidebar
          apps={apps}
          selectedAppId={selectedAppId}
          onSelectApp={(id) => { setSelectedAppId(id); }}
          onAddApp={() => setIsOnboarding(true)}
          className="h-full"
        />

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
          <div className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400">
            {isLoadingApps ? <div className="w-8 h-8 border-4 border-slate-300 border-t-[#607AD6] rounded-full animate-spin"></div> : "Select an App"}
          </div>
        )}

        <div
          className="md:hidden absolute inset-0 -z-10 bg-black/50"
          onClick={() => setIsMobileMenuOpen(false)}
          style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
        ></div>
      </div>

      {/* Floating Action Buttons */}
      <div className="hidden md:flex fixed bottom-4 left-3 z-50 flex-col gap-4">
        <button onClick={() => setShowGuide(true)} className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors" title="User Guide">
          <HelpCircle size={20} />
        </button>
        <button onClick={openProfile} className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors" title="Profile">
          <UserCircle size={20} />
        </button>
        <button onClick={() => setShowSettings(true)} className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors" title="Settings">
          <Settings size={20} />
        </button>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 pt-14 md:pt-0 transition-colors">

        {/* Tabs Bar */}
        <div className="h-11 bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-end px-2 space-x-1 overflow-x-auto no-scrollbar pt-1">

          {/* Apps Button */}
          <button
            onClick={() => setShowAppSelector(true)}
            className="
            mr-2 px-3 py-1.5 text-xs font-semibold text-[#607AD6]
            bg-slate-50 dark:bg-slate-900/40 
            hover:bg-blue-100 dark:hover:bg-blue-900/30 
            active:scale-[0.97]
            rounded-md flex items-center gap-1 transition-all shadow-sm dark:shadow-none
        "
          >
            <Layers size={14} /> Apps
          </button>
          <button
            onClick={openAnalytics}
            className="
            mr-2 px-3 py-1.5 text-xs font-semibold text-[#607AD6]
            bg-slate-50 dark:bg-slate-900/40 
            hover:bg-blue-100 dark:hover:bg-blue-900/30 
            active:scale-[0.97]
            rounded-md flex items-center gap-1 transition-all shadow-sm dark:shadow-none
        "
          >
            <BarChart size={14} /> Analytics
          </button>

          {/* Divider */}
          <div className="w-[1px] h-6 bg-slate-300/70 dark:bg-slate-700/70 mx-1 self-center"></div>

          {/* Tabs */}
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={`
                group flex items-center max-w-[220px] h-9 px-4 rounded-t-lg text-xs cursor-pointer 
                border-t border-x transition-all select-none relative
                ${activeTabId === tab.id
                  ? `
                        bg-white dark:bg-slate-900 
                        text-[#4F6BD8] 
                        border-slate-200 dark:border-slate-700 
                        border-b-white dark:border-b-slate-900 
                        mb-[-1px] z-10 font-bold
                        shadow-[0_-1px_6px_rgba(0,0,0,0.08)] dark:shadow-[0_-1px_4px_rgba(0,0,0,0.4)]
                      `
                  : `
                        bg-transparent border-transparent text-slate-500
                        hover:bg-slate-100/80 dark:hover:bg-slate-800/40 
                        hover:text-slate-800 dark:hover:text-slate-200
                        shadow-none
                      `
                }
            `}
            >
              {/* Icon */}
              {tab.type === "app-overview" && (
                <LayoutDashboard
                  size={13}
                  className={`mr-2 transition-opacity ${activeTabId === tab.id ? "opacity-100" : "opacity-70"} `}
                />
              )}

              {/* Title */}
              <span className="truncate mr-2">{tab.title}</span>

              {/* Close Button */}
              <button
                onClick={(e) => closeTab(e, tab.id)}
                className="
                    opacity-0 group-hover:opacity-100 
                    p-0.5 rounded-full transition-all
                    hover:bg-red-500/20 hover:text-red-500 
                    active:scale-90
                "
              >
                <X size={11} />
              </button>
            </div>
          ))}

        </div>


        {/* Content Area */}
        <div className="flex-1 relative overflow-hidden bg-white dark:bg-slate-900 shadow-inner">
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
          {activeTab?.type === 'analytics' && (
            <Analytics />
          )}
          {activeTab?.type === 'app-overview' && activeTab.data && (
            // <AppDashboard app={activeTab.data} />
            <Dashboard sessions={[
              {
                id: "sess_001",
                title: "Crash: NullPointerException",
                preview: "NullPointerException at MainActivity.onCreate",
                timestamp: "2025-02-01T10:12:03Z",
                severity: "error",
              },
              {
                id: "sess_002",
                title: "Slow Startup Detected",
                preview: "App startup exceeded threshold (3200ms)",
                timestamp: "2025-02-01T10:40:55Z",
                severity: "warning",
              },
              {
                id: "sess_003",
                title: "User Logged In",
                preview: "User completed login successfully",
                timestamp: "2025-02-01T11:02:18Z",
                severity: "info",
              },
              {
                id: "sess_004",
                title: "Network Timeout",
                preview: "Timeout calling /v2/orders",
                timestamp: "2025-02-01T11:14:10Z",
                severity: "warning",
              },
              {
                id: "sess_005",
                title: "Image Decode OOM",
                preview: "OutOfMemoryError in ImageLoader.decode",
                timestamp: "2025-02-01T11:35:29Z",
                severity: "error",
              },
            ]} logs={[
              {
                id: "log_001",
                timestamp: "2025-02-01T10:05:12Z",
                level: "INFO",
                tag: "Auth",
                message: "User signed in (uid_9234)",
              },
              {
                id: "log_002",
                timestamp: "2025-02-01T10:12:56Z",
                level: "ERROR",
                tag: "Crash",
                message: "NullPointerException at MainActivity.onCreate",
                stack: "at MainActivity.onCreate(MainActivity.java:58)",
                sessionId: "sess_001",
              },
              {
                id: "log_003",
                timestamp: "2025-02-01T10:24:12Z",
                level: "WARN",
                tag: "Network",
                message: "Retrying call /orders (attempt 2)",
              },
              {
                id: "log_004",
                timestamp: "2025-02-01T10:40:44Z",
                level: "INFO",
                tag: "App",
                message: "App startup: 3240ms",
                sessionId: "sess_002",
              },
              {
                id: "log_005",
                timestamp: "2025-02-01T11:05:12Z",
                level: "INFO",
                tag: "UI",
                message: "User navigated to Sessions screen",
                sessionId: "sess_003",
              },
              {
                id: "log_006",
                timestamp: "2025-02-01T11:12:33Z",
                level: "ERROR",
                tag: "Image",
                message: "OutOfMemoryError decoding image",
                stack: "at ImageLoader.decode(ImageLoader.java:210)",
                sessionId: "sess_005",
              },
            ]} />
          )}
          {!activeTab && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 dark:text-slate-800 pointer-events-none select-none">
              <Layers size={96} />
              <h1 className="text-4xl font-bold mt-4 tracking-tighter text-slate-400 dark:text-slate-700">SpectraMonitor</h1>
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
    </div>
  );
};

export default App;
