import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';

import AppOnboarding from './components/AppOnboarding';
import SplashScreen from './components/SplashScreen';
import DashboardLayout from './components/DashboardLayout';
import { AppConfig, AppDefinition } from './types';
import ServerDown from './components/ServerDown';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { VerifyEmailPage } from './components/auth/VerifyEmailPage';
import { MFAChallengePage } from './components/auth/MFAChallengePage';
import { BillingPortal } from './components/billing/BillingPortal';
import { AuditLogViewer } from './components/audit/AuditLogViewer';

// Wrapper for Onboarding to handle navigation after create
const OnboardingWrapper: React.FC = () => {
  const navigate = useNavigate();

  // We could pass a prop to update global apps list if needed, 
  // but Dashboard will re-fetch.
  const handleComplete = (newApp: AppDefinition) => {
    // App created, go to dashboard
    navigate('/dashboard');
  };

  return (
    <AppOnboarding
      onComplete={handleComplete}
      onCancel={() => navigate('/')}
    />
  );
}


const App: React.FC = () => {
  // Global Config (Theme)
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

  return (
    <Router>
      <div className="bg-zinc-50 dark:bg-zinc-950 min-h-screen text-zinc-900 dark:text-zinc-200">
        <Routes>
          {/* 1. Splash Screen at Root */}
          <Route path="/" element={<SplashScreen />} />

          {/* 1. Error Screen */}
          <Route path="/ServerDown" element={<ServerDown />} />

          {/* 2. Onboarding Page */}
          <Route path="/onboarding" element={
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
              <OnboardingWrapper />
            </div>
          } />

          {/* Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/mfa" element={<MFAChallengePage />} />

          {/* Management Routes */}
          <Route path="/billing" element={<BillingPortal />} />
          <Route path="/audit" element={<AuditLogViewer />} />

          {/* 3. Main Dashboard */}
          <Route path="/dashboard/*" element={
            <DashboardLayout
              toggleTheme={toggleTheme}
              config={config}
              setConfig={setConfig}
            />
          } />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
