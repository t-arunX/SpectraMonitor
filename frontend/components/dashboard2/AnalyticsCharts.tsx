import { CrashMetric, UserActivityMetric } from '@/types';
import React from 'react';
import { 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, ReferenceLine
} from 'recharts';

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 dark:bg-black/95 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-lg shadow-lg z-50 backdrop-blur-sm">
        <p className="text-zinc-500 dark:text-zinc-400 text-[10px] mb-1 font-medium font-mono uppercase">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// --- Existing Charts ---

interface CrashChartProps {
  data: CrashMetric[];
}

export const CrashTrendChart: React.FC<CrashChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={data}>
        <defs>
          <linearGradient id="crashGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#71717a" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#71717a" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#52525b" strokeOpacity={0.2} vertical={false} />
        <XAxis dataKey="date" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#52525b', strokeWidth: 1, strokeDasharray: '3 3' }} />
        <Line 
          type="monotone" 
          dataKey="crashes" 
          stroke="#e4e4e7" 
          strokeWidth={2} 
          dot={{ r: 3, fill: '#e4e4e7', strokeWidth: 0 }} 
          activeDot={{ r: 5, stroke: '#000', strokeWidth: 2 }}
        />
        <Line 
          type="monotone" 
          dataKey="handled" 
          stroke="#52525b" 
          strokeWidth={2} 
          strokeDasharray="4 4"
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

interface UserActivityChartProps {
  data: UserActivityMetric[];
}

export const UserOnlineChart: React.FC<UserActivityChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorOnline" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#d4d4d8" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#d4d4d8" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#52525b" strokeOpacity={0.2} vertical={false} />
        <XAxis dataKey="time" stroke="#71717a" fontSize={10} interval={4} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#52525b', strokeWidth: 1 }} />
        <Area type="monotone" dataKey="online" stroke="#a1a1aa" fillOpacity={1} fill="url(#colorOnline)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

interface VersionDonutProps {
  data: { name: string; value: number }[];
}

const COLORS = ['#18181b', '#3f3f46', '#71717a', '#a1a1aa'];

export const VersionDonut: React.FC<VersionDonutProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={70}
          fill="#8884d8"
          paddingAngle={4}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
};

// --- New Analytics Charts ---

// Utility for Custom Dots
const HeatDot = (props: any) => {
  const { cx, cy, value } = props;
  if (cx == null || cy == null) return null;
  const fill = value >= 240 ? "#e4e4e7" : value >= 200 ? "#a1a1aa" : "#52525b";
  return <circle cx={cx} cy={cy} r={3} fill={fill} strokeWidth={0} />;
};

interface EngagementChartProps {
  data: { date: string; value: number }[];
}

export const EngagementChart: React.FC<EngagementChartProps> = ({ data }) => {
  const highT = 240;
  const midT = 200;
  
  const splitData = {
    high: data.map((d) => ({ ...d, value: d.value >= highT ? d.value : null })),
    mid: data.map((d) => ({ ...d, value: d.value < highT && d.value >= midT ? d.value : null })),
    low: data.map((d) => ({ ...d, value: d.value < midT ? d.value : null })),
  };

  const avgValue = Math.round(data.reduce((a, b) => a + b.value, 0) / data.length);

  return (
    <ResponsiveContainer width="100%" height={140}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="g_eng" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e4e4e7" stopOpacity={0.45} />
            <stop offset="50%" stopColor="#a1a1aa" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#52525b" stopOpacity={0.18} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#52525b" strokeOpacity={0.2} vertical={false} />
        <XAxis dataKey="date" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#52525b', strokeWidth: 1 }} />
        
        <Line type="monotone" data={data} dataKey="value" stroke="#52525b" strokeWidth={1} strokeOpacity={0.3} dot={false} />
        
        <Line connectNulls type="monotone" data={splitData.high} dataKey="value" stroke="#e4e4e7" strokeWidth={2} dot={HeatDot} />
        <Line connectNulls type="monotone" data={splitData.mid} dataKey="value" stroke="#a1a1aa" strokeWidth={2} dot={HeatDot} />
        <Line connectNulls type="monotone" data={splitData.low} dataKey="value" stroke="#52525b" strokeWidth={2} dot={HeatDot} />

        <Area type="monotone" dataKey="value" stroke="none" fill="url(#g_eng)" fillOpacity={0.1} />
        <ReferenceLine y={avgValue} stroke="#52525b" strokeDasharray="3 3" />
      </LineChart>
    </ResponsiveContainer>
  );
};

interface RetentionChartProps {
  data: { day: number; pct: number }[];
}

export const RetentionChart: React.FC<RetentionChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="g_ret" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4d4d8" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#d4d4d8" stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#52525b" strokeOpacity={0.2} vertical={false} />
        <XAxis dataKey="day" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#52525b', strokeWidth: 1 }} />
        <Area type="monotone" dataKey="pct" stroke="#a1a1aa" strokeWidth={2} fill="url(#g_ret)" />
        <ReferenceLine y={50} stroke="#52525b" strokeDasharray="3 3" />
      </AreaChart>
    </ResponsiveContainer>
  );
};

interface RealtimeUserChartProps {
  data: { minute: number; users: number }[];
}

export const RealtimeUserChart: React.FC<RealtimeUserChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={120}>
      <BarChart data={data} barCategoryGap={1}>
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#52525b', opacity: 0.1 }} />
        <Bar dataKey="users" radius={[2, 2, 0, 0]}>
          {data.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={entry.users > 200 ? '#e4e4e7' : entry.users > 150 ? '#a1a1aa' : '#52525b'} 
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

interface AppVersionTrendProps {
  data: { version: string; active: number }[];
}

export const AppVersionTrendChart: React.FC<AppVersionTrendProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={100}>
      <LineChart data={data} margin={{ top: 5, bottom: 5, left: -20, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#52525b" strokeOpacity={0.2} vertical={false} />
        <XAxis dataKey="version" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#52525b', strokeWidth: 1 }} />
        <Line type="monotone" dataKey="active" stroke="#e4e4e7" strokeWidth={2} dot={{ r: 3, fill: '#e4e4e7', strokeWidth: 0 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

// --- Custom Cohort Heatmap Component ---
interface CohortHeatmapProps {
  rows: number[][];
}

export const CohortHeatmap: React.FC<CohortHeatmapProps> = ({ rows }) => {
  const max = Math.max(...rows.flat());
  
  return (
    <div className="flex flex-col gap-1.5 mt-2">
      {rows.map((row, i) => (
        <div key={i} className="flex gap-1.5 items-center">
          <div className="w-8 text-[10px] text-zinc-400 font-mono">W{i + 1}</div>
          <div className="flex gap-1 flex-1">
            {row.map((v, j) => {
              const intensity = v / max;
              let bgClass = "bg-zinc-200 dark:bg-zinc-800";
              if (intensity > 0.8) bgClass = "bg-zinc-900 dark:bg-zinc-100";
              else if (intensity > 0.6) bgClass = "bg-zinc-600 dark:bg-zinc-400";
              else if (intensity > 0.4) bgClass = "bg-zinc-400 dark:bg-zinc-600";
              else if (intensity > 0.2) bgClass = "bg-zinc-300 dark:bg-zinc-700";
              
              return (
                <div 
                  key={j} 
                  className={`flex-1 h-5 rounded-sm ${bgClass} transition-all hover:scale-105 hover:brightness-110 cursor-pointer`}
                  title={`${v} users`} 
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};