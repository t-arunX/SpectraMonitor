import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  ChevronDown,
  PanelLeft,
  PanelRight,
  Minus,
  Plus,
} from "lucide-react";
import { apiClient } from "../services/apiClient";
import { NetworkRequest } from "@/types";
import { sampleNetworkRequests } from "../services/mockData";

const NetworkLogs = ({ deviceId }: { deviceId: string }) => {
  const [networkRequests, setNetworkRequests] = useState<NetworkRequest[]>([]);
  const [selected, setSelected] = useState<NetworkRequest | null>(null);
  const [splitView, setSplitView] = useState(true);
  const [fontSize, setFontSize] = useState(13);

  // Sidebar resize
  const [sidebarSize, setSidebarSize] = useState(360);
  const dragging = useRef(false);

  const startDrag = () => (dragging.current = true);

  const onDrag = (e: MouseEvent) => {
    if (!dragging.current) return;
    const newWidth = Math.min(Math.max(260, e.clientX), 600);
    setSidebarSize(newWidth);
  };

  const stopDrag = () => (dragging.current = false);

  useEffect(() => {
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", stopDrag);
    return () => {
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("mouseup", stopDrag);
    };
  }, []);

  // Load logs
  useEffect(() => {
    const load = async () => {
      const logs = await apiClient.getNetworkLogs(deviceId);
      console.warn("Fetched network logs:", logs);
      setNetworkRequests(logs);
    };
    load();
  }, [deviceId]);

  // Collapsible Section (new modern design)
  const Section = ({ title, children }: any) => {
    const [open, setOpen] = useState(true);

    return (
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800/40 bg-zinc-100 dark:bg-zinc-900/40 overflow-hidden backdrop-blur">
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-4 py-3 bg-zinc-200 dark:bg-zinc-900/60 hover:bg-zinc-300 dark:hover:bg-zinc-900/80 transition text-zinc-900 dark:text-zinc-200 text-sm font-semibold"
        >
          {title}
          <ChevronDown
            size={18}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            className="px-4 py-3 bg-white dark:bg-black/30 text-zinc-700 dark:text-zinc-300 font-mono rounded-b-lg overflow-x-auto whitespace-pre-wrap"
            style={{ fontSize }}
          >
            {children}
          </div>
        )}
      </div>
    );
  };

  // Details UI
  const Details = (req: NetworkRequest) => (
    <div className="flex flex-col h-full px-8 py-6 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      {/* header */}
      <div className="flex items-center justify-between mb-6">
        {!splitView && (
          <button
            onClick={() => setSelected(null)}
            className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition"
          >
            <ArrowLeft size={20} />
            Back
          </button>
        )}

        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">Request Details</h2>
      </div>

      <div className="space-y-6 pb-16">
        <Section title="General Info">
          {JSON.stringify(
            {
              method: req.method,
              url: req.url,
              status: req.statusCode,
              duration: req.duration,
              size: req.size,
              timestamp: req.timestamp,
            },
            null,
            2
          )}
        </Section>

        <Section title="Request Headers">
          {JSON.stringify(req.requestHeaders || {}, null, 2)}
        </Section>

        <Section title="Response Headers">
          {JSON.stringify(req.responseHeaders || {}, null, 2)}
        </Section>

        <Section title="Request Body">
          {req.requestBody || "No Request Body"}
        </Section>

        <Section title="Response Body">
          {req.responseBody || "No Response Body"}
        </Section>
      </div>
    </div>
  );

  // List UI – NEW CLEAN DESIGN
  const Sidebar = (
    <div
      className="h-full bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 shadow-xl flex flex-col"
      style={{ width: sidebarSize }}
    >
      {/* Header */}
      <div className="px-5 py-4 flex justify-between items-center border-b border-zinc-200 dark:border-zinc-800/80 bg-zinc-100 dark:bg-zinc-900/70 backdrop-blur">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white tracking-wide">
          Network Logs
        </h2>

        {/* Mode toggle */}
        <button
          onClick={() => setSplitView(!splitView)}
          className="p-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 transition text-zinc-600 dark:text-zinc-300"
        >
          {splitView ? <PanelLeft size={18} /> : <PanelRight size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {networkRequests.length === 0 ? (
          <p className="text-zinc-500">No requests yet</p>
        ) : (
          networkRequests.map((req) => {
            const statusColor =
              req.statusCode >= 500
                ? "text-red-500 dark:text-red-400"
                : req.statusCode >= 400
                  ? "text-yellow-600 dark:text-yellow-400"
                  : "text-green-600 dark:text-green-400";

            return (
              <div
                key={req.id}
                onClick={() => setSelected(req)}
                className="p-4 bg-zinc-100 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/40 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800/70 cursor-pointer transition shadow-sm"
                style={{ fontSize }}
              >
                <p className="font-mono text-zinc-900 dark:text-white truncate">{req.url}</p>
                <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 flex gap-3">
                  <span>{req.method}</span>
                  <span className={statusColor}>{req.statusCode}</span>
                  <span>{req.duration}ms</span>
                  <span>{req.size}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={startDrag}
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize bg-zinc-700/20 hover:bg-blue-400/40"
      />
    </div>
  );

  // Font Controls (new design)
  const FontControls = (
    <div className="fixed bottom-5 right-5 flex items-center gap-2 bg-white dark:bg-zinc-900/80 backdrop-blur px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-lg">
      <button
        onClick={() => setFontSize((f) => Math.max(10, f - 1))}
        className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
      >
        <Minus size={16} />
      </button>
      <span className="text-zinc-700 dark:text-zinc-300 text-sm">Font</span>
      <button
        onClick={() => setFontSize((f) => Math.min(20, f + 1))}
        className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300"
      >
        <Plus size={16} />
      </button>
    </div>
  );

  return (
    <div className="flex h-full w-full bg-white dark:bg-zinc-950 relative">
      {Sidebar}

      {/* divider */}
      <div className="w-px bg-zinc-200 dark:bg-zinc-800"></div>

      {/* Details panel */}
      <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
        {selected ? (
          Details(selected)
        ) : (
          <div className="h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600">
            Select a request to inspect details
          </div>
        )}
      </div>

      {FontControls}
    </div>
  );
};

export default NetworkLogs;
