import React from 'react';
import { useTabs } from '../context/TabsContext';
import { LayoutDashboard, Users, Settings, Activity, LogOut, Terminal, Bug, Shield, ChevronsUpDown } from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
  onCloseMobileMenu?: () => void;
}

const NavItem = ({
  active,
  icon: Icon,
  label,
  onClick
}: {
  active: boolean;
  icon: any;
  label: string;
  onClick: () => void;
}) => (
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

export const Sidebar: React.FC<SidebarProps> = ({ onLogout, onCloseMobileMenu }) => {
  const { openTab, activeTabId, tabs } = useTabs();

  // Find the type of the active tab to highlight the sidebar item
  const activeTab = tabs.find(t => t.id === activeTabId);
  const currentType = activeTab?.type;

  const handleNavigation = (type: any, title: string) => {
    openTab({ type, title });
    if (onCloseMobileMenu) {
      onCloseMobileMenu();
    }
  };

  return (
    <div className="w-72 h-screen fixed left-0 top-0 bg-background border-r-2 border-border flex flex-col z-50 overflow-y-auto">
      {/* Org Switcher Header */}
      <div className="p-4 border-b-2 border-border bg-surface">
        <button className="w-full flex items-center justify-between p-2 border-2 border-border hover:border-brand-cyan bg-background transition-colors group">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-brand-cyan flex items-center justify-center shadow-pixel-sm">
                    <span className="font-black text-black">W</span>
                </div>
                <div className="text-left">
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Organization</div>
                    <div className="text-xs font-bold text-white uppercase group-hover:text-brand-cyan">Watchdog_Inc</div>
                </div>
            </div>
            <ChevronsUpDown size={14} className="text-gray-500" />
        </button>
      </div>

      <div className="flex-1 py-6 px-4 space-y-1">
        <p className="px-5 text-[10px] font-bold text-brand-cyan/70 uppercase tracking-[0.2em] mb-3">:: Monitor</p>
        <NavItem
          active={currentType === 'dashboard'}
          icon={LayoutDashboard}
          label="Overview"
          onClick={() => handleNavigation('dashboard', 'Overview')}
        />
        <NavItem
          active={currentType === 'logs'}
          icon={Terminal}
          label="Live_Console"
          onClick={() => handleNavigation('logs', 'Live Console')}
        />
        <NavItem
          active={currentType === 'crashes'}
          icon={Bug}
          label="Crash_Reports"
          onClick={() => handleNavigation('crashes', 'Crash Reports')}
        />

        <div className="my-6 border-t-2 border-border border-dashed mx-4"></div>

        <p className="px-5 text-[10px] font-bold text-brand-pink/70 uppercase tracking-[0.2em] mb-3">:: Admin</p>
         <NavItem
          active={currentType === 'users'}
          icon={Users}
          label="Team_Access"
          onClick={() => handleNavigation('users', 'Team Access')}
        />
        <NavItem
          active={currentType === 'access'}
          icon={Shield}
          label="Permissions"
          onClick={() => handleNavigation('access', 'Permissions')}
        />
        <NavItem
          active={currentType === 'settings'}
          icon={Settings}
          label="Settings"
          onClick={() => handleNavigation('settings', 'Settings')}
        />
      </div>

      <div className="p-4 border-t-2 border-border bg-surface">
        <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 bg-brand-purple border-2 border-white grayscale"></div>
            <div>
                <div className="text-xs font-bold text-white uppercase">Dev_User</div>
                <div className="text-[10px] text-gray-500 uppercase">Role: Owner</div>
            </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-brand-pink/30 text-brand-pink hover:bg-brand-pink hover:text-white hover:border-brand-pink transition-all font-bold text-xs uppercase tracking-widest shadow-none hover:shadow-pixel"
        >
          <LogOut size={16} />
          <span>Disconnect</span>
        </button>
      </div>
    </div>
  );
};
