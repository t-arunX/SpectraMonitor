import { ApiHeatmapData, ApiPerformanceMetric, CrashMetric, GeoData, LogEntry, SystemNode, UserActivityMetric } from "./types";

export const MOCK_CRASH_DATA: CrashMetric[] = Array.from({ length: 14 }).map((_, i) => ({
  date: new Date(Date.now() - (13 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  crashes: Math.floor(Math.random() * 50) + 10,
  handled: Math.floor(Math.random() * 200) + 50,
  anr: Math.floor(Math.random() * 20) + 2,
}));

export const MOCK_USER_ACTIVITY: UserActivityMetric[] = Array.from({ length: 24 }).map((_, i) => ({
  time: `${i}:00`,
  online: Math.floor(Math.random() * 5000) + 1000,
  offline: Math.floor(Math.random() * 2000) + 500,
}));

export const MOCK_API_PERFORMANCE: ApiPerformanceMetric[] = [
  { endpoint: '/v1/auth/login', hits: 45000, failures: 120, latency: 45, status: 'healthy' },
  { endpoint: '/v1/data/sync', hits: 12000, failures: 850, latency: 320, status: 'critical' },
  { endpoint: '/v1/user/profile', hits: 34000, failures: 45, latency: 85, status: 'healthy' },
  { endpoint: '/v1/media/upload', hits: 5600, failures: 230, latency: 1200, status: 'warning' },
  { endpoint: '/v1/notifications', hits: 89000, failures: 15, latency: 25, status: 'healthy' },
];

export const MOCK_GEO_DATA: GeoData[] = [
  { id: 'USA', country: 'United States', users: 12500, lat: 37.0902, lng: -95.7129 },
  { id: 'DEU', country: 'Germany', users: 8400, lat: 51.1657, lng: 10.4515 },
  { id: 'GBR', country: 'United Kingdom', users: 6200, lat: 55.3781, lng: -3.4360 },
  { id: 'BRA', country: 'Brazil', users: 5100, lat: -14.2350, lng: -51.9253 },
  { id: 'JPN', country: 'Japan', users: 4800, lat: 36.2048, lng: 138.2529 },
  { id: 'IND', country: 'India', users: 9800, lat: 20.5937, lng: 78.9629 },
];

// Generate heatmap data (Hour of day x Day of week)
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const MOCK_API_HEATMAP: ApiHeatmapData[] = [];
days.forEach(day => {
  for (let h = 0; h < 24; h++) {
    // Simulate higher latency during business hours
    const baseLatency = (h > 9 && h < 18) ? 200 : 50;
    const randomVar = Math.random() * 100;
    MOCK_API_HEATMAP.push({
      day,
      hour: h,
      value: Math.floor(baseLatency + randomVar)
    });
  }
});

export const VERSION_DISTRIBUTION = [
  { name: 'v2.4.0', value: 45 },
  { name: 'v2.3.9', value: 30 },
  { name: 'v2.3.8', value: 15 },
  { name: 'Legacy', value: 10 },
];

// --- New Analytics Data ---

export const MOCK_ENGAGEMENT_DATA = [
  { date: "Nov 10", value: 180 },
  { date: "Nov 13", value: 260 },
  { date: "Nov 16", value: 220 },
  { date: "Nov 19", value: 280 },
  { date: "Nov 22", value: 200 },
  { date: "Nov 25", value: 240 },
  { date: "Nov 28", value: 170 },
  { date: "Dec 01", value: 230 },
  { date: "Dec 04", value: 190 },
  { date: "Dec 07", value: 250 },
];

export const MOCK_RETENTION_DATA = Array.from({ length: 14 }).map((_, i) => ({ 
  day: i + 1, 
  pct: Math.max(72 - i * 3 + Math.round((Math.random() - 0.5) * 6), 8) 
}));

export const MOCK_COHORT_ROWS = [
  [100, 70, 45, 30, 20, 15],
  [110, 80, 50, 33, 22, 16],
  [95, 68, 40, 28, 19, 14],
  [130, 90, 60, 44, 30, 20],
  [120, 85, 55, 38, 25, 18],
  [140, 102, 73, 50, 33, 22],
];

export const MOCK_REALTIME_USERS = Array.from({ length: 30 }).map((_, i) => ({ 
  minute: i, 
  users: Math.round(140 + 70 * Math.abs(Math.sin(i / 3)) + Math.random() * 30) 
}));

export const MOCK_APP_VERSIONS_TREND = [
  { version: "4.7.6", active: 220 },
  { version: "4.6.1", active: 180 },
  { version: "2.4.3", active: 130 },
  { version: "1.1.5", active: 75 },
  { version: "1.0.0", active: 12 },
];

export const MOCK_DEVICE_MODELS = [
  { model: "iPhone 15 Pro", count: 113 },
  { model: "iPhone 13", count: 86 },
  { model: "Pixel 8a", count: 45 },
  { model: "Samsung S23", count: 39 },
  { model: "OnePlus 11", count: 36 },
];

export const MOCK_RELEASES = [
  { app: "NeonPulse (Android)", version: "4.7.6", status: "Successful" },
  { app: "NeonPulse (iOS)", version: "4.6.1", status: "Successful" },
  { app: "NeonPulse Beta", version: "1.1.5", status: "Needs investigation" },
];

export const MOCK_STABILITY = [
  { app: "NeonPulse (Prod)", crashFree: 99.6 },
  { app: "NeonPulse (iOS)", crashFree: 99.1 },
  { app: "NeonPulse Beta", crashFree: 97.4 },
];

export const MOCK_EVENTS = [
  { event: "screen_view", count: 540000 },
  { event: "location_details", count: 220000 },
  { event: "api_performance", count: 210000 },
  { event: "saved_track_details", count: 170000 },
  { event: "background_location", count: 52000 },
];

export const MOCK_PAGE_VIEWS = [
  ["StopDetailsActivity", 156000],
  ["CustomerOrderActivity", 138000],
  ["HomeActivity", 104000],
  ["CustomerOrdersActivity", 46000],
  ["SignatureReviewActivity", 33000],
];

export const MOCK_COUNTRY_SHAPES = [
  { id: 'US', name: 'United States', shape: "M 250 150 L 350 150 L 360 220 L 260 220 Z" }, 
  { id: 'IN', name: 'India', shape: "M 680 230 L 720 230 L 710 280 L 690 280 Z" },
  { id: 'CA', name: 'Canada', shape: "M 220 50 L 380 50 L 380 140 L 220 140 Z" },
  { id: 'DE', name: 'Germany', shape: "M 480 160 L 500 160 L 500 180 L 480 180 Z" },
  { id: 'MX', name: 'Mexico', shape: "M 260 230 L 320 230 L 330 280 L 280 270 Z" },
  { id: 'PH', name: 'Philippines', shape: "M 820 280 L 840 280 L 840 310 L 820 310 Z" },
  { id: 'DO', name: 'Dominican Republic', shape: "M 320 240 L 330 240 L 330 245 L 320 245 Z" },
];

export const MOCK_COUNTRY_STATS: Record<string, number> = {
  US: 816,
  IN: 218,
  MX: 5,
  PH: 3,
  CA: 1,
  DE: 1,
  DO: 1,
};

// --- SpectraMonitor Mock Data ---

export const MOCK_LOGS: LogEntry[] = [
  { id: '1', timestamp: '10:42:01.234', level: 'INFO', service: 'auth-service', message: 'User login successful: uid_992' },
  { id: '2', timestamp: '10:42:03.110', level: 'INFO', service: 'data-sync', message: 'Sync batch completed: 450ms' },
  { id: '3', timestamp: '10:42:05.500', level: 'WARN', service: 'payment-gateway', message: 'Latency spike detected in region: us-east-1' },
  { id: '4', timestamp: '10:42:08.005', level: 'ERROR', service: 'image-processor', message: 'Connection timeout: storage_bucket_04' },
  { id: '5', timestamp: '10:42:09.120', level: 'INFO', service: 'notification', message: 'Push notification sent: camp_883' },
  { id: '6', timestamp: '10:42:11.880', level: 'DEBUG', service: 'auth-service', message: 'Token refresh requested' },
  { id: '7', timestamp: '10:42:12.300', level: 'INFO', service: 'frontend-proxy', message: 'Request forwarded to v2-api' },
  { id: '8', timestamp: '10:42:15.000', level: 'ERROR', service: 'db-shard-02', message: 'Deadlock detected during transaction' },
];

export const MOCK_SYSTEM_NODES: SystemNode[] = [
  { id: 'n-1', name: 'worker-01', region: 'us-east', status: 'online', cpu: 45, memory: 60, disk: 30, uptime: '14d 2h' },
  { id: 'n-2', name: 'worker-02', region: 'us-east', status: 'online', cpu: 52, memory: 65, disk: 32, uptime: '14d 2h' },
  { id: 'n-3', name: 'db-primary', region: 'us-east', status: 'degraded', cpu: 88, memory: 92, disk: 85, uptime: '45d 10h' },
  { id: 'n-4', name: 'cache-01', region: 'us-west', status: 'online', cpu: 22, memory: 40, disk: 10, uptime: '2d 1h' },
];
