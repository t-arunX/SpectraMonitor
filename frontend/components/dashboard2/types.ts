export interface CrashMetric {
  date: string;
  crashes: number;
  handled: number;
  anr: number;
}

export interface UserActivityMetric {
  time: string;
  online: number;
  offline: number;
}

export interface ApiPerformanceMetric {
  endpoint: string;
  hits: number;
  failures: number;
  latency: number;
  status: 'critical' | 'warning' | 'healthy';
}

export interface GeoData {
  id: string;
  country: string;
  users: number;
  lat: number;
  lng: number;
}

export interface ApiHeatmapData {
  hour: number;
  day: string;
  value: number; // latency or failure rate
}

export enum AnalyticsPeriod {
  DAY = '24h',
  WEEK = '7d',
  MONTH = '30d'
}

export interface GeminiInsightResponse {
  summary: string;
  suggestions: string[];
  severity: 'low' | 'medium' | 'high';
}

// --- SpectraMonitor Types ---

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  service: string;
  message: string;
}

export interface SystemNode {
  id: string;
  name: string;
  region: string;
  status: 'online' | 'degraded' | 'offline';
  cpu: number;
  memory: number;
  disk: number;
  uptime: string;
}

export interface RevenueMetric {
  total: number;
  purchase: number;
  ad: number;
}

export interface KeyEventMetric {
  name: string;
  count: number;
}