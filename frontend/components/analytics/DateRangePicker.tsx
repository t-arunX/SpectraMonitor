
import React from 'react';
import { Calendar } from 'lucide-react';

const DateRangePicker: React.FC = () => {
  return (
    <div className="flex items-center gap-2">
      <Calendar size={20} className="text-slate-500" />
      <select className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
        <option>Last 24 hours</option>
        <option>Last 7 days</option>
        <option>Last 30 days</option>
        <option>Custom Range</option>
      </select>
    </div>
  );
};

export default DateRangePicker;
