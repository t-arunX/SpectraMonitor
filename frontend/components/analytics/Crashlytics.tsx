
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertTriangle, Shield, FileText } from 'lucide-react';

const crashesOverTime = [
  { name: 'Day 1', crashes: 5 },
  { name: 'Day 2', crashes: 8 },
  { name: 'Day 3', crashes: 3 },
  { name: 'Day 4', crashes: 6 },
  { name: 'Day 5', crashes: 4 },
  { name: 'Day 6', crashes: 7 },
  { name: 'Day 7', crashes: 2 },
];

const issues = [
  { id: 1, type: 'Fatal', title: 'NullPointerException in MainActivity.java', count: 45, users: 20 },
  { id: 2, type: 'Non-fatal', title: 'API Timeout in NetworkClient.java', count: 120, users: 80 },
  { id: 3, type: 'ANR', title: 'ANR in ProfileFragment.java', count: 12, users: 10 },
  { id: 4, type: 'Fatal', title: 'IllegalStateException in PaymentsUtil.java', count: 23, users: 15 },
];

const Crashlytics: React.FC = () => {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Crash-free users</h2>
          <p className="text-3xl font-bold">98.5%</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Crashes</h2>
          <p className="text-3xl font-bold text-red-500">35</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">Non-fatals</h2>
          <p className="text-3xl font-bold text-yellow-500">120</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm">
          <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">ANRs</h2>
          <p className="text-3xl font-bold text-orange-500">12</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-5 rounded-lg shadow-sm mb-6">
        <h2 className="text-xl font-semibold mb-4">Crashes over time</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={crashesOverTime}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip contentStyle={{ backgroundColor: '#333', border: 'none' }} />
            <Legend />
            <Line type="monotone" dataKey="crashes" stroke="#ef4444" activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div>
        <h2 className="text-xl font-semibold mb-4">Issues</h2>
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm">
          <div className="grid grid-cols-4 font-bold p-4 border-b border-slate-200 dark:border-slate-700">
            <span>Type</span>
            <span>Title</span>
            <span>Events</span>
            <span>Users</span>
          </div>
          {issues.map((issue) => (
            <div key={issue.id} className="grid grid-cols-4 p-4 border-b border-slate-200 dark:border-slate-700 items-center hover:bg-slate-50 dark:hover:bg-slate-700/50">
              <div className="flex items-center gap-2">
                {issue.type === 'Fatal' && <AlertTriangle className="text-red-500" size={16} />}
                {issue.type === 'Non-fatal' && <Shield className="text-yellow-500" size={16} />}
                {issue.type === 'ANR' && <FileText className="text-orange-500" size={16} />}
                <span>{issue.type}</span>
              </div>
              <span className="font-medium">{issue.title}</span>
              <span>{issue.count}</span>
              <span>{issue.users}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Crashlytics;
