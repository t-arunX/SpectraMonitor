import React, { useState, useEffect } from 'react';
import { Sidebar } from './layout/Sidebar';
import { MainLayout } from './layout/MainLayout';
import { Login } from './pages/Login';
import { AppSettings } from './types';
import { TabsProvider } from './context/TabsContext';

export const SettingsContext = React.createContext<{
  settings: AppSettings;
  updateSetting: (key: keyof AppSettings, value: any) => void;
} | null>(null);

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    fontSize: 100,
    reduceMotion: false,
    highContrast: false,
    theme: 'dark',
    accentColor: '#00f0ff',
  });

  const updateSetting = (key: keyof AppSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => setIsAuthenticated(false);

  useEffect(() => {
    if (settings.highContrast) {
      document.documentElement.classList.add('contrast-125', 'brightness-110');
    } else {
      document.documentElement.classList.remove('contrast-125', 'brightness-110');
    }
  }, [settings.highContrast]);

  if (!isAuthenticated) {
    return (
       <SettingsContext.Provider value={{ settings, updateSetting }}>
           <Login onLogin={handleLogin} />
       </SettingsContext.Provider>
    );
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSetting }}>
      <TabsProvider>
          <MainLayout onLogout={handleLogout} />
      </TabsProvider>
    </SettingsContext.Provider>
  );
};

export default App;
