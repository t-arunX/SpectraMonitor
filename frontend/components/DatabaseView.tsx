import { useEffect, useState } from "react";
import {
    ChevronDown,
    ChevronRight,
    Database,
    Save,
    Settings,
    Plus,
    Pencil,
    Trash2,
} from "lucide-react";

type DBType = "RealmDB" | "SQLite" | "MMKV" | "RoomDB" | "Custom";

interface DBConfig {
    id: string;
    type: DBType;
    version: string;
    filePath: string;
    encrypted: boolean;
    encryptionKey?: string;
    fileSize?: string;
    cacheSize?: string;
    journalMode?: string;
    autoBackup?: boolean;
    tables: DBCollection[];
}

interface DBCollection {
    name: string;
    rows: any[];
}

const mockConfigs: DBConfig[] = [
    {
        id: "realm_01",
        type: "RealmDB",
        version: "10.15.0",
        filePath: "/data/data/app/files/realm.db",
        encrypted: false,
        fileSize: "2.4MB",
        cacheSize: "128MB",
        journalMode: "write-ahead",
        autoBackup: true,
        tables: [
            {
                name: "devices2",
                rows: [
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                    { id: "3", deviceId: "C77", status: "online", props: "v22", kernal: "K12.4" },
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                ]
            },
            {
                name: "devices",
                rows: [
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                    { id: "3", deviceId: "C77", status: "online", props: "v22", kernal: "K12.4" },
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                ]
            },
            {
                name: "Users",
                rows: [
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                    { id: "3", deviceId: "C77", status: "online", props: "v22", kernal: "K12.4" },
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                ]
            },
            {
                name: "ones",
                rows: [
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                    { id: "3", deviceId: "C77", status: "online", props: "v22", kernal: "K12.4" },
                    {
                        id: "1",
                        deviceId: "A12",
                        status: "online",
                        props: "v21",
                        kernal: "K12.3"
                    },
                    { id: "2", deviceId: "B55", status: "offline", props: "v2" },
                ]
            }
        ]
    },
    {
        id: "sqlite_01",
        type: "SQLite",
        version: "3.43",
        filePath: "/data/data/app/databases/main.db",
        encrypted: true,
        encryptionKey: "secret-key-123",
        fileSize: "5.2MB",
        cacheSize: "64MB",
        journalMode: "normal",
        autoBackup: false,
        tables: [
            {
                name: "users",
                rows: [
                    { id: "u1", name: "Arun", age: 26 },
                    { id: "u2", name: "Kiran", age: 28 }
                ]
            }
        ]
    }
];

const DatabaseManager = () => {
    const [dbConfigs, setDbConfigs] = useState<DBConfig[]>(mockConfigs);
    const [activeDB, setActiveDB] = useState<DBConfig | null>(mockConfigs[0]);
    const [activeTable, setActiveTable] = useState<DBCollection | null>(
        mockConfigs[0].tables[0]
    );

    const [editingRowId, setEditingRowId] = useState<string | null>(null);
    const [editRowData, setEditRowData] = useState<any>({});
    const [showAddDB, setShowAddDB] = useState(false);

    const newDBTemplate: DBConfig = {
        id: `db_${Date.now()}`,
        type: "Custom",
        version: "1.0.0",
        filePath: "/path/to/db",
        encrypted: false,
        fileSize: "0MB",
        cacheSize: "32MB",
        journalMode: "normal",
        autoBackup: false,
        tables: []
    };

    const addDatabase = () => {
        setDbConfigs((prev) => [newDBTemplate, ...prev]);
        setActiveDB(newDBTemplate);
        setActiveTable(null);
        setShowAddDB(false);
    };

    const saveRowChanges = () => {
        if (!activeDB || !activeTable) return;

        const updatedTables = activeDB.tables.map((tbl) =>
            tbl.name === activeTable.name
                ? {
                    ...tbl,
                    rows: tbl.rows.map((row) =>
                        row.id === editingRowId ? editRowData : row
                    )
                }
                : tbl
        );

        const updatedDB = { ...activeDB, tables: updatedTables };

        setDbConfigs((prev) =>
            prev.map((d) => (d.id === updatedDB.id ? updatedDB : d))
        );

        setActiveDB(updatedDB);
        setActiveTable(
            updatedTables.find((t) => t.name === activeTable.name) || null
        );

        setEditingRowId(null);
    };

    const renderConfigEditor = () => {
        if (!activeDB) return null;

        return (
            <div className="p-4 border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-black rounded-lg mb-4 shadow-sm">
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3 text-zinc-700 dark:text-zinc-200">
                    <Settings size={18} className="text-indigo-500" />
                    Database Configuration
                </h3>

                <div className="grid grid-cols-2 gap-4 text-xs">
                    {[
                        "type",
                        "version",
                        "filePath",
                        "fileSize",
                        "cacheSize",
                        "journalMode"
                    ].map((key) => (
                        <div key={key}>
                            <label className="text-zinc-600 dark:text-zinc-400">
                                {key}
                            </label>
                            <input
                                className="w-full bg-white dark:bg-zinc-800 text-zinc-800 dark:text-white border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1"
                                value={(activeDB as any)[key]}
                                onChange={(e) =>
                                    setActiveDB({
                                        ...activeDB,
                                        [key]: e.target.value
                                    })
                                }
                            />
                        </div>
                    ))}

                    <div>
                        <label className="text-zinc-600 dark:text-zinc-400">
                            Encrypted
                        </label>
                        <select
                            className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1"
                            value={activeDB.encrypted ? "yes" : "no"}
                            onChange={(e) =>
                                setActiveDB({
                                    ...activeDB,
                                    encrypted: e.target.value === "yes"
                                })
                            }
                        >
                            <option value="yes">Enabled</option>
                            <option value="no">Disabled</option>
                        </select>
                    </div>

                    {activeDB.encrypted && (
                        <div>
                            <label className="text-zinc-600 dark:text-zinc-400">
                                Encryption Key
                            </label>
                            <input
                                className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1"
                                value={activeDB.encryptionKey || ""}
                                onChange={(e) =>
                                    setActiveDB({
                                        ...activeDB,
                                        encryptionKey: e.target.value
                                    })
                                }
                            />
                        </div>
                    )}

                    <div>
                        <label className="text-zinc-600 dark:text-zinc-400">
                            Auto Backup
                        </label>
                        <select
                            className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded px-2 py-1"
                            value={activeDB.autoBackup ? "yes" : "no"}
                            onChange={(e) =>
                                setActiveDB({
                                    ...activeDB,
                                    autoBackup: e.target.value === "yes"
                                })
                            }
                        >
                            <option value="yes">Enabled</option>
                            <option value="no">Disabled</option>
                        </select>
                    </div>
                </div>
            </div>
        );
    };

    const renderTables = () => {
        if (!activeDB) return null;

        return (
            <div className="flex border border-zinc-300 dark:border-zinc-800 rounded-lg overflow-hidden">
                <aside className="w-52 bg-zinc-100 dark:bg-black border-r border-zinc-300 dark:border-zinc-800">
                    <h3 className="p-3 font-semibold text-sm border-b border-zinc-300 dark:border-zinc-800 flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Database size={16} /> Tables
                    </h3>

                    <ul className="text-xs p-2 space-y-1">
                        {activeDB.tables.map((table) => (
                            <li key={table.name}>
                                <button
                                    onClick={() => {
                                        setActiveTable(table);
                                        setEditingRowId(null);
                                    }}
                                    className={`w-full px-2 py-1 rounded text-left ${activeTable?.name === table.name
                                        ? "bg-black-100 dark:bg-black text-zinc-900 dark:text-white border border-black-400 dark:border-black-500"
                                        : "hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                                        }`}
                                >
                                    {table.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>

                <div className="flex-1 p-4 overflow-auto bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200">
                    {activeTable ? (
                        <table className="w-full text-xs border border-zinc-300 dark:border-zinc-700">
                            <thead className="bg-zinc-200 dark:bg-zinc-800">
                                <tr>
                                    {Object.keys(activeTable.rows[0] || {}).map((key) => (
                                        <th
                                            className="border border-zinc-300 dark:border-zinc-700 p-2 text-zinc-700 dark:text-zinc-200"
                                            key={key}
                                        >
                                            {key}
                                        </th>
                                    ))}
                                    <th className="border border-zinc-300 dark:border-zinc-700 p-2 text-zinc-700 dark:text-zinc-200">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {activeTable.rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="bg-white dark:bg-black hover:bg-zinc-50 dark:hover:bg-zinc-800"
                                    >
                                        {Object.keys(row).map((key) => (
                                            <td
                                                key={key}
                                                className="border border-zinc-300 dark:border-zinc-700 p-2"
                                            >
                                                {editingRowId === row.id ? (
                                                    <input
                                                        className="w-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded px-1 py-0.5 text-zinc-700 dark:text-zinc-200"
                                                        value={editRowData[key]}
                                                        onChange={(e) =>
                                                            setEditRowData({
                                                                ...editRowData,
                                                                [key]: e.target.value
                                                            })
                                                        }
                                                    />
                                                ) : (
                                                    <span>{row[key]}</span>
                                                )}
                                            </td>
                                        ))}

                                        <td className="border border-zinc-300 dark:border-zinc-700 p-2">
                                            {editingRowId === row.id ? (
                                                <button
                                                    className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-xs flex gap-1 items-center"
                                                    onClick={saveRowChanges}
                                                >
                                                    <Save size={12} /> Save
                                                </button>
                                            ) : (
                                                <button
                                                    className="px-2 py-1 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 rounded text-xs flex gap-1 items-center text-zinc-700 dark:text-zinc-200"
                                                    onClick={() => {
                                                        setEditingRowId(row.id);
                                                        setEditRowData(row);
                                                    }}
                                                >
                                                    <Pencil size={12} /> Edit
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="text-zinc-500 dark:text-zinc-400">
                            Select a table
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="h-full flex bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-white rounded-lg border border-zinc-300 dark:border-zinc-800 overflow-hidden">

            <aside className="w-60 border-r border-zinc-300 dark:border-zinc-800 bg-white dark:bg-black">
                <div className="p-3 border-b border-zinc-300 dark:border-zinc-800 flex items-center justify-between">
                    <span className="font-semibold text-sm flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                        <Database size={16} className="text-indigo-500" /> Databases
                    </span>

                    <button
                        onClick={() => setShowAddDB(true)}
                        className="bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 p-1.5 rounded text-zinc-700 dark:text-zinc-200"
                    >
                        <Plus size={14} />
                    </button>
                </div>

                <ul className="p-2 space-y-1 text-xs">
                    {dbConfigs.map((db) => (
                        <li key={db.id}>
                            <button
                                className={`w-full px-3 py-2 rounded-lg text-left ${activeDB?.id === db.id
                                    ? "bg-indigo-100 dark:bg-zinc-700 border border-indigo-400 dark:border-indigo-500 text-zinc-900 dark:text-white"
                                    : "hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                                    }`}
                                onClick={() => {
                                    setActiveDB(db);
                                    setActiveTable(db.tables[0] || null);
                                }}
                            >
                                <div className="font-medium">{db.type}</div>
                                <div className="text-zinc-500 dark:text-zinc-400 text-[11px]">
                                    v{db.version} • {db.fileSize}
                                </div>
                            </button>
                        </li>
                    ))}
                </ul>
            </aside>

            {showAddDB && (
                <div className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center">
                    <div className="bg-white dark:bg-black border border-zinc-300 dark:border-zinc-800 p-6 rounded-lg w-80 text-center shadow-lg">
                        <h3 className="font-semibold text-sm mb-4 text-zinc-700 dark:text-zinc-200">
                            Add Database
                        </h3>

                        <button
                            className="w-full bg-indigo-600 hover:bg-indigo-700 py-2 rounded text-sm text-white"
                            onClick={addDatabase}
                        >
                            Add
                        </button>

                        <button
                            onClick={() => setShowAddDB(false)}
                            className="text-zinc-500 dark:text-zinc-400 text-xs mt-3"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            <main className="flex-1 p-4 overflow-y-auto">
                {renderConfigEditor()}
                {renderTables()}
            </main>
        </div>
    );
};

export default DatabaseManager;
