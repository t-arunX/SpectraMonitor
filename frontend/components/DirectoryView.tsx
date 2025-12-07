import { useEffect, useState } from "react";
import { ArrowLeft, Folder, File, ChevronDown, ChevronRight } from "lucide-react";
import { DirectoryItem } from "../frontend/types";
import { mockDirectory } from "../services/mockData";

const DirectoryView = ({ deviceId }: { deviceId: string }) => {
  const [items, setItems] = useState<DirectoryItem[]>([]);
  const [selected, setSelected] = useState<DirectoryItem | null>(null);
  const [breadcrumb, setBreadcrumb] = useState<DirectoryItem[]>([]);

  useEffect(() => {
    const fetchDir = async () => {
      setItems(mockDirectory);
      setBreadcrumb([{ id: "root", name: "/", type: "folder", size: "", modified: "", path: "/", children: mockDirectory }]);
    };
    fetchDir();
  }, [deviceId]);

  //──────────────────────────────────────────────
  // Collapsible Section
  //──────────────────────────────────────────────
  const Section = ({ title, children }: any) => {
    const [open, setOpen] = useState(true);

    return (
      <div className="border border-slate-700 rounded">
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-3 py-2 
                     bg-slate-800 text-white text-sm"
        >
          <span>{title}</span>
          <ChevronDown
            size={18}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="p-3 bg-slate-900 text-slate-300 text-xs font-mono overflow-auto">
            {children}
          </div>
        )}
      </div>
    );
  };

  //──────────────────────────────────────────────
  // BREADCRUMB UI
  //──────────────────────────────────────────────
  const renderBreadcrumbs = () => (
    <div className="flex items-center space-x-1 text-sm text-slate-300 mb-4">
      {breadcrumb.map((item, index) => {
        const isLast = index === breadcrumb.length - 1;

        return (
          <div key={item.id} className="flex items-center space-x-1">
            <button
              disabled={isLast}
              onClick={() => {
                setSelected(item.children ? item : null);
                setBreadcrumb(breadcrumb.slice(0, index + 1));
              }}
              className={`${
                isLast
                  ? "font-semibold text-white cursor-default"
                  : "hover:text-white"
              }`}
            >
              {item.name === "/" ? "root" : item.name}
            </button>

            {!isLast && (
              <ChevronRight size={14} className="text-slate-400" />
            )}
          </div>
        );
      })}
    </div>
  );

  //──────────────────────────────────────────────
  // Folder / File Details View
  //──────────────────────────────────────────────
  const renderDetails = (item: DirectoryItem) => (
    <div className="p-6 h-full flex flex-col bg-slate-900 text-white">

      {/* Go Back */}
      <div className="flex items-center mb-4">
        <button
          onClick={() => {
            const newCrumbs = breadcrumb.slice(0, breadcrumb.length - 1);
            setBreadcrumb(newCrumbs);
            setSelected(newCrumbs[newCrumbs.length - 1] || null);
          }}
          className="flex items-center text-slate-300 hover:text-white mr-3"
        >
          <ArrowLeft size={20} /> Back
        </button>

        <h2 className="text-xl font-semibold">
          {item.type === "folder" ? "Folder Details" : "File Details"}
        </h2>
      </div>

      {/* Breadcrumbs */}
      {renderBreadcrumbs()}

      <div className="space-y-4 flex-1 overflow-y-auto pr-1">

        {/* General Info */}
        <Section title="General">
          <pre>
            {JSON.stringify(
              {
                name: item.name,
                type: item.type,
                size: item.size,
                modified: item.modified,
                path: item.path,
              },
              null,
              2
            )}
          </pre>
        </Section>

        {/* File Content */}
        {item.type === "file" && (
          <Section title="Content Preview">
            <pre>{item.content || "No content available"}</pre>
          </Section>
        )}

        {/* Folder Children */}
        {item.type === "folder" && (
          <Section title="Children">
            {!item.children || item.children.length === 0 ? (
              <div className="text-slate-500">Empty folder</div>
            ) : (
              <ul className="space-y-2">
                {item.children.map((child) => (
                  <li
                    key={child.id}
                    onClick={() => {
                      setSelected(child);
                      setBreadcrumb([...breadcrumb, child]);
                    }}
                    className="p-2 rounded-md border border-slate-700 hover:bg-slate-800 
                               cursor-pointer flex items-center gap-2"
                  >
                    {child.type === "folder" ? (
                      <Folder size={18} className="text-blue-400" />
                    ) : (
                      <File size={18} className="text-slate-400" />
                    )}

                    <div className="flex flex-col">
                      <span className="text-white text-sm">{child.name}</span>
                      <span className="text-xs text-slate-400">
                        {child.type} • {child.size} • {child.modified}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}
      </div>
    </div>
  );

  //──────────────────────────────────────────────
  // Main Directory List View
  //──────────────────────────────────────────────
  if (selected) return renderDetails(selected);

  return (
    <div className="p-6 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
        Directory
      </h2>

      {/* Breadcrumbs */}
      {renderBreadcrumbs()}

      {items.length === 0 ? (
        <div className="text-slate-500 dark:text-slate-400">No items found</div>
      ) : (
        <div className="overflow-y-auto flex-1 pr-1">
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                onClick={() => {
                  setSelected(item);
                  setBreadcrumb([
                    breadcrumb[0], // root
                    item
                  ]);
                }}
                className="bg-white dark:bg-[#1e293b] p-4 rounded-lg 
                           border border-slate-200 dark:border-slate-700 
                           hover:bg-slate-50 dark:hover:bg-slate-800 
                           transition-colors cursor-pointer flex items-center gap-3"
              >
                {item.type === "folder" ? (
                  <Folder size={20} className="text-blue-400" />
                ) : (
                  <File size={20} className="text-slate-400" />
                )}

                <div className="flex flex-col">
                  <span className="font-mono text-sm text-slate-900 dark:text-white">
                    {item.name}
                  </span>

                  <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 flex gap-2">
                    {item.type} • {item.size} • {item.modified}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DirectoryView;
