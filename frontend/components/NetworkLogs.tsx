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
      <div className="rounded-lg border border-slate-800/40 bg-slate-900/40 overflow-hidden backdrop-blur">
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-900/60 hover:bg-slate-900/80 transition text-slate-200 text-sm font-semibold"
        >
          {title}
          <ChevronDown
            size={18}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            className="px-4 py-3 bg-black/30 text-slate-300 font-mono rounded-b-lg overflow-x-auto whitespace-pre-wrap"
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
    <div className="flex flex-col h-full px-8 py-6 bg-slate-950 overflow-y-auto">
      {/* header */}
      <div className="flex items-center justify-between mb-6">
        {!splitView && (
          <button
            onClick={() => setSelected(null)}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft size={20} />
            Back
          </button>
        )}

        <h2 className="text-xl font-semibold text-white">Request Details</h2>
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
      className="h-full bg-slate-900 border-r border-slate-800 shadow-xl flex flex-col"
      style={{ width: sidebarSize }}
    >
      {/* Header */}
      <div className="px-5 py-4 flex justify-between items-center border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
        <h2 className="text-lg font-semibold text-white tracking-wide">
          Network Logs
        </h2>

        {/* Mode toggle */}
        <button
          onClick={() => setSplitView(!splitView)}
          className="p-2 rounded hover:bg-slate-800 transition text-slate-300"
        >
          {splitView ? <PanelLeft size={18} /> : <PanelRight size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {networkRequests.length === 0 ? (
          <p className="text-slate-500">No requests yet</p>
        ) : (
          networkRequests.map((req) => {
            const statusColor =
              req.statusCode >= 500
                ? "text-red-400"
                : req.statusCode >= 400
                ? "text-yellow-400"
                : "text-green-400";

            return (
              <div
                key={req.id}
                onClick={() => setSelected(req)}
                className="p-4 bg-slate-800/40 border border-slate-700/40 rounded-lg hover:bg-slate-800/70 cursor-pointer transition shadow-sm"
                style={{ fontSize }}
              >
                <p className="font-mono text-white truncate">{req.url}</p>
                <div className="text-xs text-slate-400 mt-2 flex gap-3">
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
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize bg-slate-700/20 hover:bg-blue-400/40"
      />
    </div>
  );

  // Font Controls (new design)
  const FontControls = (
    <div className="fixed bottom-5 right-5 flex items-center gap-2 bg-slate-900/80 backdrop-blur px-4 py-2 rounded-xl border border-slate-700 shadow-lg">
      <button
        onClick={() => setFontSize((f) => Math.max(10, f - 1))}
        className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300"
      >
        <Minus size={16} />
      </button>
      <span className="text-slate-300 text-sm">Font</span>
      <button
        onClick={() => setFontSize((f) => Math.min(20, f + 1))}
        className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300"
      >
        <Plus size={16} />
      </button>
    </div>
  );

  return (
    <div className="flex h-full w-full bg-slate-950 relative">
      {Sidebar}

      {/* divider */}
      <div className="w-px bg-slate-800"></div>

      {/* Details panel */}
      <div className="flex-1 bg-slate-950 overflow-hidden">
        {selected ? (
          Details(selected)
        ) : (
          <div className="h-full flex items-center justify-center text-slate-600">
            Select a request to inspect details
          </div>
        )}
      </div>

      {FontControls}
    </div>
  );
};

export default NetworkLogs;
