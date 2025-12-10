import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Folder,
  File,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { mockDirectory } from "../services/mockData";
import { DirectoryItem } from "@/types";

const DirectoryView = ({ deviceId }: { deviceId: string }) => {
  const [items, setItems] = useState<DirectoryItem[]>([]);
  const [selected, setSelected] = useState<DirectoryItem | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<DirectoryItem[]>([]);

  useEffect(() => {
    setItems(mockDirectory);
    setBreadcrumb([
      {
        id: "root",
        name: "/",
        type: "folder",
        size: "",
        modified: "",
        path: "/",
        children: mockDirectory,
      },
    ]);
  }, [deviceId]);

  //──────────────────────────────────────────────
  // COLLAPSIBLE PANEL (Finder-like)
  //──────────────────────────────────────────────
  const Section = ({ title, children }: any) => {
    const [open, setOpen] = useState(true);

    return (
      <div className="border border-zinc-200 dark:border-zinc-700 rounded">
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-3 py-2 
                   bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm"
        >
          <span>{title}</span>
          <ChevronDown
            size={18}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            className="
              p-3 
              bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 text-xs font-mono 
              overflow-auto            // <-- ADD THIS
              max-h-60                 // <-- OPTIONAL: sets scroll box height
           "
          >
            {children}
          </div>
        )}
      </div>
    );
  };


  //──────────────────────────────────────────────
  // PREMIUM BREADCRUMB (Finder / GitHub style)
  //──────────────────────────────────────────────
  const renderBreadcrumbs = () => (
    <div className="flex items-center gap-2 text-sm px-2 py-2 
                    bg-zinc-100 dark:bg-zinc-800/30 rounded-lg mb-4 backdrop-blur-md shadow-sm
                    border border-zinc-200 dark:border-zinc-700/40">
      {breadcrumb.map((item, idx) => {
        const isLast = idx === breadcrumb.length - 1;
        return (
          <div key={item.id} className="flex items-center gap-2">
            <button
              onClick={() => {
                if (!isLast) {
                  setBreadcrumb(breadcrumb.slice(0, idx + 1));
                  setSelected(item.children ? item : null);
                }
              }}
              className={`transition ${isLast
                  ? "text-zinc-900 dark:text-white font-semibold cursor-default"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
            >
              {item.name === "/" ? "root" : item.name}
            </button>

            {!isLast && (
              <ChevronRight size={14} className="text-zinc-500 dark:text-zinc-500" />
            )}
          </div>
        );
      })}
    </div>
  );

  //──────────────────────────────────────────────
  // DETAILS VIEW (Glass + Shadows)
  //──────────────────────────────────────────────
  const renderDetails = (item: DirectoryItem) => (
    <div className="p-6 h-full flex flex-col bg-gradient-to-b
                    from-zinc-50 via-white to-zinc-100 dark:from-zinc-900 dark:via-zinc-950 dark:to-black text-zinc-900 dark:text-white">

      {/* Back */}
      <div className="flex items-center mb-5">
        <button
          onClick={() => {
            const newCrumbs = breadcrumb.slice(0, breadcrumb.length - 1);
            setBreadcrumb(newCrumbs);
            setSelected(newCrumbs[newCrumbs.length - 1] || null);
          }}
          className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <h2 className="ml-4 text-xl font-bold">
          {item.type === "folder" ? "Folder" : "File"} Details
        </h2>
      </div>

      {renderBreadcrumbs()}

      <div className="space-y-4 flex-1 overflow-y-auto pr-2">

        <Section title="General Info">
          <pre>{JSON.stringify(item, null, 2)}</pre>
        </Section>

        {item.type === "file" && (
          <Section title="Content Preview">
            <pre>{item.content || "No content available"}</pre>
          </Section>
        )}

        {item.type === "folder" && (
          <Section title="Children">
            {!item.children?.length ? (
              <div className="text-zinc-500 dark:text-zinc-500">Empty folder</div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {item.children.map((child) => (
                  <div
                    key={child.id}
                    onClick={() => {
                      setSelected(child);
                      setBreadcrumb([...breadcrumb, child]);
                    }}
                    className="flex items-center gap-3 p-3 rounded-lg border 
                               border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 
                               cursor-pointer transition"
                  >
                    {child.type === "folder" ? (
                      <Folder size={18} className="text-blue-400" />
                    ) : (
                      <File size={18} className="text-zinc-400 dark:text-zinc-400" />
                    )}

                    <div>
                      <div className="text-sm tracking-tight">{child.name}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-500">
                        {child.type} • {child.size} • {child.modified}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}
      </div>
    </div>
  );

  //──────────────────────────────────────────────
  // MAIN DIRECTORY VIEW (UPGRADED)
  //──────────────────────────────────────────────
  if (selected) return renderDetails(selected);

  return (
    <div className="p-6 h-full bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-900 dark:to-black">

      <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-3">
        <Folder className="text-blue-400" /> File System
      </h2>

      {renderBreadcrumbs()}

      <div className="overflow-y-auto flex-1 pr-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                setSelected(item);
                setBreadcrumb([breadcrumb[0], item]);
              }}
              className="
                p-4 rounded-xl border border-zinc-200 dark:border-zinc-800
                bg-white dark:bg-zinc-900/60 backdrop-blur-md 
                shadow-lg hover:shadow-xl 
                hover:bg-zinc-100 dark:hover:bg-zinc-800/70 cursor-pointer 
                transition-all duration-200 flex items-center gap-4"
            >
              <div className="p-3 rounded-lg bg-zinc-100 dark:bg-zinc-800">
                {item.type === "folder" ? (
                  <Folder size={20} className="text-blue-400" />
                ) : (
                  <File size={20} className="text-zinc-400 dark:text-zinc-400" />
                )}
              </div>

              <div>
                <div className="text-zinc-900 dark:text-white font-medium">{item.name}</div>
                <div className="text-xs text-zinc-400 dark:text-zinc-400 mt-1">
                  {item.type} • {item.size} • {item.modified}
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default DirectoryView;
