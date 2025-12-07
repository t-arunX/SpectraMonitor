
import React, { useState } from 'react';
import Crashlytics from './analytics/Crashlytics';
import Timeline from './analytics/Timeline';
import SessionReplay from './analytics/SessionReplay';
import DateRangePicker from './analytics/DateRangePicker';

type AnalyticsTab = 'crashlytics' | 'timeline' | 'sessionReplay';

const Analytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>('crashlytics');

  const renderContent = () => {
    switch (activeTab) {
      case 'timeline':
        return <Timeline />;
      case 'sessionReplay':
        return <SessionReplay />;
      case 'crashlytics':
      default:
        return <Crashlytics />;
    }
  };

  const TabButton: React.FC<{ tab: AnalyticsTab, label: string }> = ({ tab, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeTab === tab
          ? 'bg-blue-600 text-white'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="p-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-200">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Analytics</h1>
          <div className="flex items-center gap-2">
            <TabButton tab="crashlytics" label="Crashlytics" />
            <TabButton tab="timeline" label="Timeline" />
            <TabButton tab="sessionReplay" label="Session Replay" />
          </div>
        </div>
        <DateRangePicker />
      </div>
      {renderContent()}
    </div>
  );
};

export default Analytics;
