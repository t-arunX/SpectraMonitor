

// Mock data has been removed to enforce backend integration.
// All data types are now fetched via apiClient.ts

import { DirectoryItem, Crash, NetworkRequest, CrashReport } from "@/types";

export const MOCK_APPS = [];
export const generateDevices = () => [];
export const generateInitialLogs = () => [];
export const getRandomLog = () => null;
export const MOCK_DB = [];
export const MOCK_CRASHES = [];
export const MOCK_FLAGS = [];
export const MOCK_CAMPAIGNS = [];
export const MOCK_JOURNEY = [];
export const MOCK_ANALYTICS_EVENTS = [];
export const MOCK_FUNNEL_DATA = [];
export const MOCK_FILES = [];
export const MOCK_CHAT_SESSIONS = [];
export const generateNetworkRequests = () => [];


export const mockDirectory: DirectoryItem[] = [
  {
    id: "dir_001",
    name: "src",
    type: "folder",
    size: "4.2KB",
    modified: "2025-12-01T10:12:30Z",
    path: "/src",
    children: [
      {
        id: "file_001",
        name: "App.tsx",
        type: "file",
        size: "1.1KB",
        modified: "2025-12-01T10:12:00Z",
        path: "/src/App.tsx",
        content: `import React from "react";

export default function App() {
  return <div>Hello World</div>;
}`
      },
      {
        id: "file_002",
        name: "index.css",
        type: "file",
        size: "720B",
        modified: "2025-12-01T10:11:10Z",
        path: "/src/index.css",
        content: `body { 
  margin: 0; 
  background: #0f172a;
}`
      },
      {
        id: "dir_002",
        name: "components",
        type: "folder",
        size: "2.3KB",
        modified: "2025-12-01T10:12:10Z",
        path: "/src/components",
        children: [
          {
            id: "file_003",
            name: "Button.tsx",
            type: "file",
            size: "900B",
            modified: "2025-12-01T10:10:20Z",
            path: "/src/components/Button.tsx",
            content: `export const Button = ({ label }) => {
  return <button>{label}</button>;
};`
          },
          {
            id: "file_004",
            name: "Header.tsx",
            type: "file",
            size: "1.4KB",
            modified: "2025-12-01T10:09:50Z",
            path: "/src/components/Header.tsx",
            content: `export const Header = () => (
  <header className="header">App Header</header>
);`
          }
        ]
      }
    ]
  },
  {
    id: "dir_010",
    name: "public",
    type: "folder",
    size: "3.7KB",
    modified: "2025-12-01T09:58:22Z",
    path: "/public",
    children: [
      {
        id: "file_010",
        name: "index.html",
        type: "file",
        size: "1.2KB",
        modified: "2025-12-01T09:58:00Z",
        path: "/public/index.html",
        content: `<!DOCTYPE html>
<html>
  <head>
    <title>App</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`
      },
      {
        id: "file_011",
        name: "favicon.ico",
        type: "file",
        size: "512B",
        modified: "2025-12-01T09:57:50Z",
        path: "/public/favicon.ico",
        content: "BINARY_DATA"
      }
    ]
  },
  {
    id: "file_100",
    name: "package.json",
    type: "file",
    size: "680B",
    modified: "2025-12-01T10:05:01Z",
    path: "/package.json",
    content: `{
  "name": "spectramonitor",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.0.0",
    "vite": "^5.0.0"
  }
}`
  },
  {
    id: "file_101",
    name: "tsconfig.json",
    type: "file",
    size: "900B",
    modified: "2025-12-01T10:04:14Z",
    path: "/tsconfig.json",
    content: `{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "jsx": "react-jsx"
  }
}`
  }
];


export const crashList: Crash[] = [
  {
    id: "CRASH-2023-10-12-001",
    date: "2023-10-12 11:20:14",
    location: "LoginActivity.kt:57",
    level: "Fatal",
    description: "NullPointerException while accessing user token",
    StackTrace: [
      "java.lang.NullPointerException: Attempt to invoke virtual method 'String getToken()' on a null object reference",
      "at com.app.LoginActivity.onLogin(LoginActivity.kt:57)",
      "at android.view.View.performClick(View.java:7448)",
      "at android.os.Handler.handleCallback(Handler.java:938)"
    ],
  },
  {
    id: "CRASH-2023-10-12-002",
    date: "2023-10-12 08:45:55",
    location: "DatabaseHelper.java:102",
    level: "Error",
    description: "SQLiteDatabaseLockedException: Database is locked",
    StackTrace: [
      "android.database.sqlite.SQLiteDatabaseLockedException: database is locked",
      "at android.database.sqlite.SQLiteConnection.nativeExecute(Native Method)",
      "at com.app.data.DatabaseHelper.query(DatabaseHelper.java:102)"
    ],
  },
  {
    id: "CRASH-2023-10-11-003",
    date: "2023-10-11 19:22:11",
    location: "ApiService.kt:221",
    level: "Error",
    description: "Retrofit timeout during GET request",
    StackTrace: [
      "java.net.SocketTimeoutException: timeout",
      "at okhttp3.RealCall.timeoutExit(RealCall.kt:350)",
      "at com.app.network.ApiService.getUser(ApiService.kt:221)"
    ],
  },
  {
    id: "CRASH-2023-10-11-004",
    date: "2023-10-11 17:30:09",
    location: "MainActivity.kt:34",
    level: "Fatal",
    description: "IllegalStateException due to missing ViewModel",
    StackTrace: [
      "java.lang.IllegalStateException: ViewModel not initialized",
      "at com.app.ui.MainActivity.onCreate(MainActivity.kt:34)",
      "at android.app.Activity.performCreate(Activity.java:8000)"
    ],
  },
  {
    id: "CRASH-2023-10-11-005",
    date: "2023-10-11 14:00:47",
    location: "ImageProcessor.java:76",
    level: "Warning",
    description: "OutOfMemoryError processing large bitmap",
    StackTrace: [
      "java.lang.OutOfMemoryError: Failed to allocate a 2031240 byte allocation",
      "at com.app.media.ImageProcessor.process(ImageProcessor.java:76)"
    ],
  },
  {
    id: "CRASH-2023-10-10-006",
    date: "2023-10-10 20:11:30",
    location: "UserRepository.kt:89",
    level: "Error",
    description: "JSONException: Invalid JSON response parsing",
    StackTrace: [
      "org.json.JSONException: Expected ':' after key",
      "at org.json.JSONTokener.syntaxError(JSONTokener.java:453)",
      "at com.app.repo.UserRepository.parse(UserRepository.kt:89)"
    ],
  },
  {
    id: "CRASH-2023-10-10-007",
    date: "2023-10-10 18:22:10",
    location: "NotificationManager.kt:113",
    level: "Warning",
    description: "SecurityException: Notifications disabled at OS level",
    StackTrace: [
      "java.lang.SecurityException: Permission Denial",
      "at com.app.notifications.NotificationManager.send(NotificationManager.kt:113)"
    ],
  },
  {
    id: "CRASH-2023-10-10-008",
    date: "2023-10-10 16:00:54",
    location: "MapFragment.kt:45",
    level: "Fatal",
    description: "IllegalStateException: Fragment not attached",
    StackTrace: [
      "java.lang.IllegalStateException: Fragment MapFragment not attached to activity",
      "at com.app.map.MapFragment.loadData(MapFragment.kt:45)"
    ],
  },
  {
    id: "CRASH-2023-10-09-009",
    date: "2023-10-09 23:40:12",
    location: "PaymentService.kt:303",
    level: "Error",
    description: "SSLHandshakeException connecting to payment gateway",
    StackTrace: [
      "javax.net.ssl.SSLHandshakeException: SSL handshake aborted",
      "at com.app.payment.PaymentService.submit(PaymentService.kt:303)"
    ],
  },
  {
    id: "CRASH-2023-10-09-010",
    date: "2023-10-09 20:18:22",
    location: "MediaPlayer.kt:150",
    level: "Fatal",
    description: "IllegalStateException: MediaPlayer prepared twice",
    StackTrace: [
      "java.lang.IllegalStateException",
      "at android.media.MediaPlayer._prepare(Native Method)",
      "at com.app.player.MediaPlayer.start(MediaPlayer.kt:150)"
    ],
  },
  {
    id: "CRASH-2023-10-08-011",
    date: "2023-10-08 10:12:28",
    location: "SessionManager.kt:50",
    level: "Error",
    description: "KotlinNullPointerException: missing session token",
    StackTrace: null,
  },
  {
    id: "CRASH-2023-10-08-012",
    date: "2023-10-08 08:14:43",
    location: "AnalyticsManager.java:199",
    level: "Warning",
    description: "StackOverflowError: recursive event logging",
    StackTrace: [
      "java.lang.StackOverflowError",
      "at com.app.analytics.AnalyticsManager.logEvent(AnalyticsManager.java:199)"
    ],
  },
  {
    id: "CRASH-2023-10-07-013",
    date: "2023-10-07 21:50:12",
    location: "UploadWorker.kt:77",
    level: "Error",
    description: "WorkManager: File upload failed",
    StackTrace: [
      "java.io.IOException: failed to read file",
      "at com.app.worker.UploadWorker.doWork(UploadWorker.kt:77)"
    ],
  },
  {
    id: "CRASH-2023-10-07-014",
    date: "2023-10-07 19:45:31",
    location: "CacheManager.kt:63",
    level: "Warning",
    description: "DiskLruCache: Eviction limit exceeded",
    StackTrace: null,
  },
  {
    id: "CRASH-2023-10-06-015",
    date: "2023-10-06 17:25:55",
    location: "AuthInterceptor.kt:29",
    level: "Fatal",
    description: "NullPointerException injecting auth header",
    StackTrace: [
      "java.lang.NullPointerException",
      "at com.app.network.AuthInterceptor.intercept(AuthInterceptor.kt:29)"
    ],
  },
  {
    id: "CRASH-2023-10-06-016",
    date: "2023-10-06 15:55:12",
    location: "FormValidator.java:71",
    level: "Error",
    description: "IllegalArgumentException: phone number invalid",
    StackTrace: [
      "java.lang.IllegalArgumentException: Invalid phone number",
      "at com.app.utils.FormValidator.validate(FormValidator.java:71)"
    ],
  },
  {
    id: "CRASH-2023-10-05-017",
    date: "2023-10-05 12:13:29",
    location: "ImageCache.kt:99",
    level: "Warning",
    description: "LruCache: entry eviction warning",
    StackTrace: null,
  },
  {
    id: "CRASH-2023-10-05-018",
    date: "2023-10-05 09:55:33",
    location: "MapRenderer.java:117",
    level: "Fatal",
    description: "RenderScript crash during map tile rendering",
    StackTrace: [
      "android.renderscript.RSIllegalArgumentException",
      "at com.map.engine.MapRenderer.render(MapRenderer.java:117)"
    ],
  },
  {
    id: "CRASH-2023-10-04-019",
    date: "2023-10-04 22:10:41",
    location: "WebViewActivity.kt:40",
    level: "Error",
    description: "WebViewClient: SSL error received",
    StackTrace: [
      "android.webkit.SslErrorHandler",
      "at com.app.web.WebViewActivity.onReceivedError(WebViewActivity.kt:40)"
    ],
  },
  {
    id: "CRASH-2023-10-04-020",
    date: "2023-10-04 20:05:55",
    location: "ANRMonitor.kt:12",
    level: "Fatal",
    description: "ANR detected: main thread blocked for 5s",
    StackTrace: [
      "android.app.ActivityManager: Application Not Responding",
      "at com.app.monitor.ANRMonitor.start(ANRMonitor.kt:12)"
    ],
  },
];


export const sampleNetworkRequests: NetworkRequest[] = [
  {
    id: "req_001",
    method: "GET",
    url: "/api/users?limit=20",
    statusCode: 200,
    duration: 118,
    timestamp: "2025-02-10T12:14:32.523Z",
    size: "12.3 KB",
    requestHeaders: {
      Accept: "application/json",
      Authorization: "Bearer abc123",
    },
    responseHeaders: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
    },
    responseBody: JSON.stringify({
      users: [{ id: 1, name: "Alice" }, { id: 2, name: "Bob" }],
      count: 2,
    }),
  },

  {
    id: "req_002",
    method: "POST",
    url: "/api/auth/login",
    statusCode: 201,
    duration: 245,
    timestamp: "2025-02-10T12:15:01.101Z",
    size: "2.8 KB",
    requestHeaders: {
      "Content-Type": "application/json",
    },
    requestBody: JSON.stringify({
      email: "user@example.com",
      password: "••••••",
    }),
    responseHeaders: {
      "Content-Type": "application/json",
    },
    responseBody: JSON.stringify({
      token: "jwt_token_123",
      expiresIn: 3600,
    }),
  },

  {
    id: "req_003",
    method: "PUT",
    url: "/api/profile/9918",
    statusCode: 204,
    duration: 331,
    timestamp: "2025-02-10T12:16:40.022Z",
    size: "1.1 KB",
    requestHeaders: {
      "Content-Type": "application/json",
      Authorization: "Bearer jwt_token_123",
    },
    requestBody: JSON.stringify({
      name: "John Doe",
      avatar: "https://example.com/avatar.png",
    }),
    responseHeaders: {
      "Content-Type": "application/json",
    },
  },

  {
    id: "req_004",
    method: "DELETE",
    url: "/api/users/55",
    statusCode: 404,
    duration: 192,
    timestamp: "2025-02-10T12:17:11.319Z",
    size: "0.9 KB",
    requestHeaders: {
      Authorization: "Bearer jwt_token_123",
    },
    responseHeaders: {
      "Content-Type": "application/json",
    },
    responseBody: JSON.stringify({
      error: "User not found",
    }),
  },

  {
    id: "req_005",
    method: "GET",
    url: "https://cdn.example.com/assets/main.css",
    statusCode: 200,
    duration: 89,
    timestamp: "2025-02-10T12:17:55.602Z",
    size: "45.7 KB",
    requestHeaders: {
      Accept: "text/css",
    },
    responseHeaders: {
      "Content-Type": "text/css",
    },
  },
];


export const sampleCrashReport: CrashReport = {
  title:
    "android.app.RemoteServiceException$ForegroundServiceDidNotStartInTimeException",
  summary:
    "Context.startForegroundService() did not then call Service.startForeground().",
  eventId: "evt_001",

  appVersion: "1.1.5 (17)",
  device: "Pixel 6a",
  osVersion: "Android 14",
  timestamp: "2025-12-09T11:21:47Z",

  causedBy: "android.app.StackTrace",
  downloadable: true,
  textFormat: "",

  keys: {
    sessionId: "abc-99118",
    loggedIn: true,
    region: "IN",
  },

  logs: [
    "12:11:04 Service created",
    "12:11:05 Attempting startForegroundService",
    "12:11:47 ERROR Foreground service did not start",
  ],

  data: {
    battery: "82%",
    memoryUsed: "411 MB",
    memoryFree: "1.4 GB",
    network: "WiFi",
    isRooted: false,
  },

  deviceInfo: {
    model: "Pixel 6a",
    brand: "Google",
    cpu: "ARM64",
    ram: "6 GB",
    storage: "128 GB",
    orientation: "portrait",
  },

  networkAnalytics: {
    totalRequests: 6,
    avgDuration: 188,
    totalBytesSent: 4321,
    totalBytesReceived: 88412,

    fastestRequest: {
      url: "/auth/login",
      duration: 92,
    },

    slowestRequest: {
      url: "/api/v1/profile",
      duration: 411,
    },

    requests: [
      {
        method: "GET",
        url: "/api/v1/profile",
        status: 200,
        duration: 411,
        bytesSent: 210,
        bytesReceived: 20480,
      },
      {
        method: "POST",
        url: "/auth/login",
        status: 201,
        duration: 92,
        bytesSent: 890,
        bytesReceived: 4096,
      },
      {
        method: "GET",
        url: "/cdn/main.js",
        status: 200,
        duration: 132,
        bytesSent: 112,
        bytesReceived: 502400,
      },
      {
        method: "PUT",
        url: "/api/user/553",
        status: 500,
        duration: 332,
        bytesSent: 1520,
        bytesReceived: 1024,
      },
      {
        method: "GET",
        url: "/api/config",
        status: 200,
        duration: 143,
        bytesSent: 130,
        bytesReceived: 1290,
      },
      {
        method: "DELETE",
        url: "/api/cart/88",
        status: 404,
        duration: 220,
        bytesSent: 540,
        bytesReceived: 450,
      },
    ],
  },

  rollouts: [],
  stackFrames: [
    {
      method:
        "android.app.ActivityThread.generateForegroundServiceDidNotStartInTimeException",
      file: "ActivityThread.java",
      lineNumber: 2404,
    },
    {
      method: "android.app.ContextImpl.startServiceCommon",
      file: "ContextImpl.java",
      lineNumber: 2049,
    },
    {
      method: "androidx.core.content.ContextCompat.startForegroundService",
      file: "ContextCompat.java",
      lineNumber: 1,
    },
    {
      method:
        "id.flutter.background_service.FlutterBackgroundServicePlugin.start",
      file: "FlutterBackgroundServicePlugin.java",
      lineNumber: 24,
    },
    {
      method:
        "android.app.ActivityThread.generateForegroundServiceDidNotStartInTimeException",
      file: "ActivityThread.java",
      lineNumber: 2404,
    },
    {
      method: "android.app.ContextImpl.startServiceCommon",
      file: "ContextImpl.java",
      lineNumber: 2049,
    },
    {
      method: "androidx.core.content.ContextCompat.startForegroundService",
      file: "ContextCompat.java",
      lineNumber: 1,
    },
    {
      method:
        "id.flutter.background_service.FlutterBackgroundServicePlugin.start",
      file: "FlutterBackgroundServicePlugin.java",
      lineNumber: 24,
    },
  ],
};

