import React from 'react';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';
import { useTabs } from '../context/TabsContext';
import { Dashboard } from '../pages/Dashboard';
import { LiveLogsPage } from '../pages/LiveLogs';
import { UsersPage } from '../pages/Users';
import { SettingsPage } from '../pages/Settings';
import { AccessControlPage } from '../pages/AccessControl';
import { CrashesPage } from '../pages/Crashes';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const ActiveTabView = () => {
  const { tabs, activeTabId } = useTabs();
  const activeTab = tabs.find(t => t.id === activeTabId);

  if (!activeTab) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 font-bold uppercase tracking-widest">
        Select a view or open a new tab
      </div>
    );
  }

  // Render content based on tab type and params
  switch (activeTab.type) {
    case 'dashboard': return <Dashboard />;
    case 'logs': return <LiveLogsPage />; // In future, pass activeTab.params.deviceId
    case 'users': return <UsersPage />;
    case 'settings': return <SettingsPage />;
    case 'access': return <AccessControlPage />;
    case 'crashes': return <CrashesPage />;
    case 'device': return <LiveLogsPage />; // Reuse logs for device session for now
    default: return <Dashboard />;
  }
};

interface MainLayoutProps {
  onLogout: () => void;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ onLogout }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-white font-mono">
      {/* Sidebar */}
      <div className="hidden md:block">
        <Sidebar onLogout={onLogout} />
      </div>

       {/* Mobile Header */}
       <div className="md:hidden fixed top-0 left-0 w-full z-40 bg-surface border-b-2 border-border p-4 flex justify-between items-center shadow-lg">
           <span className="font-black text-white text-lg tracking-tighter uppercase">WATCH<span className="text-brand-purple">DOG</span></span>
           <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-brand-cyan border-2 border-brand-cyan p-2 active:bg-brand-cyan active:text-black">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
              <div className="w-72 h-full bg-background border-r-2 border-border shadow-2xl">
                  <Sidebar
                      onLogout={onLogout}
                      onCloseMobileMenu={() => setMobileMenuOpen(false)}
                  />
              </div>
              <div className="flex-1 bg-black/90" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:ml-72 min-w-0">
        <TabBar />
        <div className="flex-1 overflow-y-auto bg-dot-grid relative p-4 md:p-8 pt-20 md:pt-4">
           <ActiveTabView />
        </div>
      </div>
    </div>
  );
};
