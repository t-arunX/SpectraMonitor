import React from 'react';
import { useTabs } from '../context/TabsContext';
import { X, LayoutDashboard, Terminal, Settings, Users, Bug, Shield, Smartphone } from 'lucide-react';

const getIcon = (type: string) => {
  switch (type) {
    case 'dashboard': return LayoutDashboard;
    case 'logs': return Terminal;
    case 'settings': return Settings;
    case 'users': return Users;
    case 'crashes': return Bug;
    case 'access': return Shield;
    case 'device': return Smartphone;
    default: return Terminal;
  }
};

export const TabBar: React.FC = () => {
  const { tabs, activeTabId, setActiveTab, closeTab } = useTabs();

  return (
    <div className="flex items-center gap-1 overflow-x-auto bg-[#0f0518] border-b-2 border-[#361b54] px-2 pt-2">
      {tabs.map(tab => {
        const Icon = getIcon(tab.type);
        const isActive = tab.id === activeTabId;
        return (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2 min-w-[150px] max-w-[240px] cursor-pointer group select-none
              border-t-2 border-x-2 rounded-t-lg transition-colors
              ${isActive
                ? 'bg-[#180a29] border-[#361b54] border-b-[#180a29] -mb-[2px] z-10'
                : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/5 text-gray-500'}
            `}
          >
            <Icon size={14} className={isActive ? 'text-[#00f0ff]' : 'text-gray-500'} />
            <span className={`text-xs font-bold uppercase truncate flex-1 ${isActive ? 'text-white' : ''}`}>
              {tab.title}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
              className={`p-1 rounded-sm hover:bg-white/20 ${isActive ? 'text-white' : 'text-gray-500 opacity-0 group-hover:opacity-100'}`}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
