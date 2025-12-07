
import React from 'react';
import { AlertTriangle, Shield, GitCommit } from 'lucide-react';

const timelineEvents = [
  { id: 1, type: 'Crash', title: 'NullPointerException in MainActivity.java', time: '10:45 AM', details: 'Occurred on device Pixel 6 Pro' },
  { id: 2, type: 'Release', title: 'Version 1.2.3 deployed', time: '10:30 AM', details: 'New feature: Dark Mode' },
  { id: 3, type: 'Non-fatal', title: 'API Timeout in NetworkClient.java', time: '10:15 AM', details: 'Endpoint: /api/v2/users' },
  { id: 4, type: 'Crash', title: 'IllegalStateException in PaymentsUtil.java', time: '9:50 AM', details: 'Occurred on device Samsung Galaxy S21' },
];

const Timeline: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Timeline</h2>
      <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-3">
        {timelineEvents.map((event, index) => (
          <div key={event.id} className="mb-8 flex items-start">
            <div className="absolute -left-3.5 mt-1.5">
              <span className="flex items-center justify-center w-6 h-6 bg-blue-500 rounded-full ring-8 ring-white dark:ring-slate-800">
                {event.type === 'Crash' && <AlertTriangle className="text-white" size={14} />}
                {event.type === 'Non-fatal' && <Shield className="text-white" size={14} />}
                {event.type === 'Release' && <GitCommit className="text-white" size={14} />}
              </span>
            </div>
            <div className="ml-8">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">{event.title}</h3>
                <span className="text-sm text-slate-500 dark:text-slate-400">{event.time}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300">{event.details}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
