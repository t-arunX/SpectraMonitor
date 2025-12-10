
import React, { useState, useEffect, useRef } from 'react';

import { X, Layers, Settings, UserCircle, LayoutDashboard, Menu, HelpCircle, Moon, Sun } from 'lucide-react';
import AppOnboarding from './components/AppOnboarding';
import AppSelector from './components/AppSelector';
import DeviceList from './components/DeviceList';
import DeviceSession from './components/DeviceSession';
import ProfileScreen from './components/ProfileScreen';
import SettingsModal from './components/SettingsModal';
import UserGuide from './components/UserGuide';
import { apiClient } from './services/apiClient';
import { AppDefinition, Device, Tab, AppConfig } from './types';
import UnifiedSidebar from './components/UnifiedSidebar';
import { Dashboard } from './components/dashboard2/Dashboard';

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
      <div className="h-screen w-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="absolute top-4 right-4 z-50">
          <button onClick={toggleTheme} className="p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg">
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
      <div className="h-screen w-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="absolute top-4 right-4 z-50">
          <button onClick={toggleTheme} className="p-2 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg">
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
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
            <Menu />
          </button>
          <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SpectraMonitor</span>
        </div>
        <div className="flex gap-1">
          <button onClick={toggleTheme} className="p-2.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
            {config.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setShowSettings(true)} className="p-2.5 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"><Settings size={20} /></button>
        </div>
      </div>

      {/* Unified Sidebar */}
      <div className={`fixed inset-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        {selectedApp ? (
          <UnifiedSidebar
            apps={apps}
            selectedAppId={selectedAppId}
            onSelectApp={(id) => { setSelectedAppId(id); setIsMobileMenuOpen(false); }}
            onAddApp={() => setIsOnboarding(true)}
            devices={devices}
            onSelectDevice={handleDeviceSelect}
            onDeviceAdded={handleDeviceAdded}
            appName={selectedApp.name}
            appId={selectedApp.id}
            isLoadingDevices={isLoadingDevices}
            onNavigateBack={() => setShowAppSelector(true)}
            className="h-full shadow-xl md:shadow-none"
          />
        ) : (
          <div className="w-[20vw] min-w-[280px] max-w-[320px] bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 h-full">
            {isLoadingApps ? <div className="w-8 h-8 border-4 border-zinc-300 border-t-blue-600 rounded-full animate-spin"></div> : "Select an App"}
          </div>
        )}

        <div
          className="md:hidden absolute inset-0 -z-10 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
          style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
        ></div>
      </div>

      {/* Floating Action Buttons */}
      <div className="hidden md:flex fixed bottom-6 left-6 z-50 flex-col gap-3">
        <button onClick={() => setShowGuide(true)} className="group w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-lg transition-all transform hover:scale-110 active:scale-95" title="User Guide">
          <HelpCircle size={20} className="group-hover:animate-pulse" />
        </button>
        <button onClick={openProfile} className="group w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-500 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-lg transition-all transform hover:scale-110 active:scale-95" title="Profile">
          <UserCircle size={20} />
        </button>
        <button onClick={() => setShowSettings(true)} className="group w-12 h-12 rounded-2xl flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-purple-500 dark:hover:border-purple-500 hover:text-purple-600 dark:hover:text-purple-400 hover:shadow-lg transition-all transform hover:scale-110 active:scale-95" title="Settings">
          <Settings size={20} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 bg-zinc-50 dark:bg-zinc-950 pt-14 md:pt-0 transition-colors">

        {/* Tabs Bar */}
        <div className="h-12 bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 flex items-end px-3 space-x-1 overflow-x-auto no-scrollbar pt-1.5 shadow-sm">

          {/* Apps Button */}
          <button
            onClick={() => setShowAppSelector(true)}
            className="
            mr-3 px-4 py-2 text-xs font-bold text-blue-600 dark:text-blue-400
            bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30
            hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/40 dark:hover:to-indigo-900/40
            border border-blue-200 dark:border-blue-800
            active:scale-95
            rounded-lg flex items-center gap-2 transition-all shadow-sm hover:shadow-md
        "
          >
            <Layers size={15} className="animate-pulse" /> Apps
          </button>

          {/* Divider */}
          <div className="w-[1px] h-6 bg-zinc-300/70 dark:bg-zinc-700/70 mx-1 self-center"></div>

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
                        bg-white dark:bg-black 
                        text-[#4F6BD8] 
                        border-zinc-200 dark:border-zinc-700 
                        border-b-white dark:border-b-zinc-900 
                        mb-[-1px] z-10 font-bold
                        shadow-[0_-1px_6px_rgba(0,0,0,0.08)] dark:shadow-[0_-1px_4px_rgba(0,0,0,0.4)]
                      `
                  : `
                        bg-transparent border-transparent text-zinc-500
                        hover:bg-zinc-100/80 dark:hover:bg-zinc-800/40 
                        hover:text-zinc-800 dark:hover:text-zinc-200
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
            // <AppDashboard app={activeTab.data} />
            // <Dashboard sessions={[
            //   {
            //     id: "sess_001",
            //     title: "Crash: NullPointerException",
            //     preview: "NullPointerException at MainActivity.onCreate",
            //     timestamp: "2025-02-01T10:12:03Z",
            //     severity: "error",
            //   },
            //   {
            //     id: "sess_002",
            //     title: "Slow Startup Detected",
            //     preview: "App startup exceeded threshold (3200ms)",
            //     timestamp: "2025-02-01T10:40:55Z",
            //     severity: "warning",
            //   },
            //   {
            //     id: "sess_003",
            //     title: "User Logged In",
            //     preview: "User completed login successfully",
            //     timestamp: "2025-02-01T11:02:18Z",
            //     severity: "info",
            //   },
            //   {
            //     id: "sess_004",
            //     title: "Network Timeout",
            //     preview: "Timeout calling /v2/orders",
            //     timestamp: "2025-02-01T11:14:10Z",
            //     severity: "warning",
            //   },
            //   {
            //     id: "sess_005",
            //     title: "Image Decode OOM",
            //     preview: "OutOfMemoryError in ImageLoader.decode",
            //     timestamp: "2025-02-01T11:35:29Z",
            //     severity: "error",
            //   },
            // ]} logs={[
            //   {
            //     id: "log_001",
            //     timestamp: "2025-02-01T10:05:12Z",
            //     level: "INFO",
            //     tag: "Auth",
            //     message: "User signed in (uid_9234)",
            //   },
            //   {
            //     id: "log_002",
            //     timestamp: "2025-02-01T10:12:56Z",
            //     level: "ERROR",
            //     tag: "Crash",
            //     message: "NullPointerException at MainActivity.onCreate",
            //     stack: "at MainActivity.onCreate(MainActivity.java:58)",
            //     sessionId: "sess_001",
            //   },
            //   {
            //     id: "log_003",
            //     timestamp: "2025-02-01T10:24:12Z",
            //     level: "WARN",
            //     tag: "Network",
            //     message: "Retrying call /orders (attempt 2)",
            //   },
            //   {
            //     id: "log_004",
            //     timestamp: "2025-02-01T10:40:44Z",
            //     level: "INFO",
            //     tag: "App",
            //     message: "App startup: 3240ms",
            //     sessionId: "sess_002",
            //   },
            //   {
            //     id: "log_005",
            //     timestamp: "2025-02-01T11:05:12Z",
            //     level: "INFO",
            //     tag: "UI",
            //     message: "User navigated to Sessions screen",
            //     sessionId: "sess_003",
            //   },
            //   {
            //     id: "log_006",
            //     timestamp: "2025-02-01T11:12:33Z",
            //     level: "ERROR",
            //     tag: "Image",
            //     message: "OutOfMemoryError decoding image",
            //     stack: "at ImageLoader.decode(ImageLoader.java:210)",
            //     sessionId: "sess_005",
            //   },
            // ]} />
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
    </div>
  );
};

export default App;
