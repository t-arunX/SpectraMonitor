
import React from 'react';
import { PlayCircle } from 'lucide-react';

const SessionReplay: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Session Replay</h2>
      <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
        <PlayCircle className="text-slate-400 dark:text-slate-600" size={64} />
        <p className="mt-4 text-slate-500">Session replay is not available for this session.</p>
        <p className="text-sm text-slate-400">This is a placeholder for the session replay feature.</p>
      </div>
    </div>
  );
};

export default SessionReplay;
