
/* --- Legacy Types --- */
export interface AppDefinition {
  id: string;
  name: string;
  icon: string;
  platform: 'ios' | 'android' | 'flutter' | 'react-native';
  apiKey?: string;
  description?: string;
  createdAt?: string;
}

export interface AppHealth {
  score: number; // 0-100
  uxScore: number;
  performanceIndex: number;
  crashFreeSessions: number; // Percentage
  churnRisk: 'Low' | 'Medium' | 'High';
}

export interface Device {
  deviceId: string;
  appId: string;
  model: string;
  osVersion: string;
  batteryLevel: number;
  userName: string;
  status: 'online' | 'background' | 'offline';
  ip: string;
  sessionDuration: string;
  networkSpeed: number; // Mbps
  health: AppHealth;
}

export interface LegacyLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug' | 'fatal';
  data: string;
  raw: string;
  tag?: string;
  isAnomaly?: boolean;
}

export interface LogsPage {
  data: LegacyLogEntry[];
  total: number;
  page: number;
  size: number;
}


export interface DatabaseNode {
  key: string;
  value: any;
  type: 'object' | 'string' | 'number' | 'boolean' | 'array';
  children?: DatabaseNode[];
}

export interface ChatSession {
  id: string;
  status: 'active' | 'archived';
  startedAt: string;
  title: string;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  sender: 'agent' | 'user' | 'system';
  text: string;
  timestamp: string;
}

export interface Tab {
  id: string;
  type: 'dashboard' | 'device' | 'settings' | 'profile' | 'app-overview' | 'logs' | 'users' | 'crashes' | 'access';
  title: string;
  data?: any; 
  params?: any;
}

export interface AppConfig {
  theme: 'dark' | 'light';
  fontSize: 'small' | 'medium' | 'large';
  compactMode: boolean;
  showAnomalies: boolean;
}

// --- New Feature Types ---

export interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  description: string;
  enabled: boolean;
  rolloutPercentage: number; // 0-100
}

export interface PushCampaign {
  id: string;
  name: string;
  topic: string; // e.g., 'all_users', 'beta_testers', 'ios_users'
  status: 'draft' | 'scheduled' | 'sent';
  sentCount: number;
  openRate: number;
  scheduledTime?: string;
}

export interface AnalyticsEvent {
  name: string;
  count: number;
  trend: 'up' | 'down' | 'neutral';
}

export interface FunnelStep {
  name: string;
  count: number;
  dropOffRate: number;
}

export interface UserJourneyStep {
  id: string;
  screen: string;
  timestamp: string;
  duration: string;
  action: 'tap' | 'scroll' | 'input' | 'navigation';
  details: string;
}

export interface FileNode {
  id: string;
  name: string;
  type: 'folder' | 'file';
  size?: string;
  modified?: string;
  mimeType?: string;
  url?: string; // For images
  children?: FileNode[];
}

export interface SdkConfig {
  apiKey: string;
  endpoint: string;
  logLevel: 'debug' | 'info' | 'error';
  enableCrashReporting: boolean;
  enableAnalytics: boolean;
  sessionTimeout: number;
}

export interface NetworkRequest {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  statusCode: number;
  duration: number; // ms
  timestamp: string;
  size: string;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestBody?: string;
  responseBody?: string;
}

export interface DirectoryItem {
  id: string;
  name: string;
  type: "file" | "folder";
  size: string;
  modified: string;
  path: string;
  content?: string;
  children?: DirectoryItem[];
}

export interface Crash {
  id: string;
  date: string;
  location: string;
  level: string;
  description: string;
  StackTrace: string[] | null;
}

export interface SessionCard {
  id: string;
  title: string;
  preview: string;
  timestamp: string;
}

export interface Props {
  deviceId: string | null;
  onSelect: (id: string) => void;
  onNewSession: () => void;
}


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
  offlineCount?: number;
}

export interface ApiHeatmapData {
  hour: number;
  day: string;
  value: number;
}

export interface StackFrame {
  method: string;
  file: string;
  lineNumber: number;
}

export interface NetworkRequestItem {
  method: string;
  url: string;
  status: number;
  duration: number; // ms
  bytesSent: number;
  bytesReceived: number;
}

export interface NetworkAnalytics {
  totalRequests: number;
  avgDuration: number;
  totalBytesSent: number;
  totalBytesReceived: number;

  fastestRequest: {
    url: string;
    duration: number;
  };

  slowestRequest: {
    url: string;
    duration: number;
  };

  requests: NetworkRequestItem[];
}

export interface DeviceInfo {
  model: string;
  brand: string;
  cpu: string;
  ram: string;
  storage: string;
  orientation: string;
}

export interface CrashReportLegacy {
  title: string;
  summary: string;
  eventId: string;

  appVersion: string;
  device: string;
  osVersion: string;
  timestamp: string;

  causedBy?: string;

  keys: Record<string, any>;
  logs: string[];
  data: Record<string, any>;
  deviceInfo: DeviceInfo;

  networkAnalytics?: NetworkAnalytics;

  rollouts?: string[];
  downloadable?: boolean;
  textFormat?: string;

  stackFrames: StackFrame[];
}


/* --- New Watchdog Types --- */

export type Role = 'Owner' | 'Admin' | 'Developer' | 'Viewer' | 'Auditor' | 'Administrator' | 'Standard' | 'Read-only' | 'Custom';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: 'Free' | 'Pro' | 'Enterprise';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  orgId?: string;
  avatar: string;
  mfaEnabled?: boolean;
  status: 'active' | 'inactive';
  lastActive: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'FATAL' | 'info' | 'warn' | 'error' | 'debug' | 'fatal';
  service: string;
  message: string;
  // Support for legacy/Mqtt fields
  tag?: string;
  data?: string;
  raw?: string;
  isAnomaly?: boolean;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
}

export interface CrashReport {
  id: string;
  exception: string;
  message: string;
  file: string;
  line: number;
  occurrences: number;
  usersAffected: number;
  status: 'Open' | 'Resolved' | 'Ignored';
  lastSeen: string;
}

export interface AppSettings {
  fontSize: number;
  reduceMotion: boolean;
  highContrast: boolean;
  theme: 'dark';
  accentColor: string;
}

export interface PermissionRule {
  id: string;
  resource: string;
  action: string;
  roles: {
    [key in Role]?: boolean;
  };
}

export type View = 'dashboard' | 'logs' | 'crashes' | 'users' | 'settings' | 'access' | 'activity';
