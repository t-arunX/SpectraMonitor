import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Tab {
  id: string;
  type: 'dashboard' | 'logs' | 'settings' | 'users' | 'crashes' | 'access' | 'device';
  title: string;
  params?: any;
}

interface TabsContextType {
  tabs: Tab[];
  activeTabId: string | null;
  openTab: (tab: Omit<Tab, 'id'>) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

export const TabsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 'default-dashboard', type: 'dashboard', title: 'Overview' }
  ]);
  const [activeTabId, setActiveTabId] = useState<string | null>('default-dashboard');

  const openTab = (newTab: Omit<Tab, 'id'>) => {
    // Check if a similar tab exists (optional, maybe we want duplicates for different contexts)
    // For now, let's allow duplicates but maybe check based on params if provided
    const id = crypto.randomUUID();
    setTabs(prev => [...prev, { ...newTab, id }]);
    setActiveTabId(id);
  };

  const closeTab = (id: string) => {
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (activeTabId === id) {
        // If closing active tab, switch to the last one available
        const lastTab = newTabs[newTabs.length - 1];
        setActiveTabId(lastTab ? lastTab.id : null);
      }
      return newTabs;
    });
  };

  return (
    <TabsContext.Provider value={{ tabs, activeTabId, openTab, closeTab, setActiveTab: setActiveTabId }}>
      {children}
    </TabsContext.Provider>
  );
};

export const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('useTabs must be used within a TabsProvider');
  }
  return context;
};
