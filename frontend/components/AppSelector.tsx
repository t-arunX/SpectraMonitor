import React, { useState } from 'react';
import { AppDefinition } from '../frontend/types';
import { Plus, ChevronRight, Trash2 } from 'lucide-react';
import { apiClient } from '../services/apiClient';

interface AppSelectorProps {
    apps: AppDefinition[];
    onSelect: (appId: string) => void;
    onCreate: () => void;
    onAppDeleted?: (appId: string) => void;
}

const AppSelector: React.FC<AppSelectorProps> = ({ apps, onSelect, onCreate, onAppDeleted }) => {

    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDelete = async (e: React.MouseEvent, appId: string) => {
        e.stopPropagation();
        if (confirm('Delete this app and all its devices? This cannot be undone.')) {
            try {
                await apiClient.deleteApp(appId);
                onAppDeleted?.(appId);
            } catch (err) {
                console.error('Failed to delete app:', err);
            }
        }
    };

    // FIX: Prevent AppSelector → Tab activation race
    const handleSelectApp = (appId: string) => {
        setTimeout(() => onSelect(appId), 0);
    };

    return (
        <div className="relative flex flex-col h-full px-6 py-10 bg-slate-50 dark:bg-slate-950 overflow-y-auto">

            {/* ✨ Light Gradient Overlay */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-slate-50/40 dark:to-black/30"></div>

            <div className="max-w-6xl mx-auto w-full relative">

                {/* Header */}
                <div className="flex justify-between items-end mb-10 animate-fade-in-up">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-700 to-slate-500 dark:from-white dark:via-slate-200 dark:to-slate-400">
                            Select Application
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">
                            Choose a project to monitor, or create a new one.
                        </p>
                    </div>

                    <button 
                        onClick={onCreate}
                        className="px-6 py-2.5 bg-[#607AD6] hover:bg-indigo-600 text-white rounded-lg font-semibold shadow-lg shadow-indigo-500/30 flex items-center gap-2 transition-all hover:scale-[1.03] active:scale-[0.98]"
                    >
                        <Plus size={18} /> New App
                    </button>
                </div>

                {/* Grid */}
                <div className="grid gap-7 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">

                    {/* Add App Card */}
                    <div 
                        onClick={onCreate}
                        className="group min-h-[200px] rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 
                                   hover:border-indigo-500 dark:hover:border-indigo-400 
                                   flex flex-col items-center justify-center cursor-pointer
                                   hover:bg-slate-100/60 dark:hover:bg-slate-800/30
                                   transition-all duration-300 hover:shadow-lg animate-fade-in-up"
                    >
                        <div className="w-14 h-14 bg-slate-200 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-500 group-hover:text-indigo-500 group-hover:bg-slate-300/60 dark:group-hover:bg-slate-700 transition-all mb-4">
                            <Plus size={28} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-300 group-hover:text-indigo-500">Add New Application</h3>
                    </div>

                    {/* App Cards */}
                    {apps.map((app, index) => (
                        <div 
                            key={app.id}
                            onClick={() => handleSelectApp(app.id)}
                            style={{ animationDelay: `${index * 60}ms` }}
                            className="group bg-white/80 dark:bg-slate-900/70 backdrop-blur-xl 
                                       rounded-2xl p-6 border border-slate-200/60 dark:border-slate-700/50 
                                       shadow-sm hover:shadow-2xl hover:border-indigo-500/40 dark:hover:border-indigo-400/40
                                       transition-all cursor-pointer relative overflow-hidden animate-fade-in-up"
                        >
                            {/* Hover overlay */}
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 group-hover:from-indigo-500/5 group-hover:to-indigo-500/10 transition-all"></div>

                            {/* Delete + Arrow */}
                            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 flex gap-2">
                                <button
                                    onClick={(e) => handleDelete(e, app.id)}
                                    className="p-1.5 rounded-lg hover:bg-red-500/20 hover:text-red-500 transition-all"
                                    title="Delete app"
                                >
                                    <Trash2 size={16} />
                                </button>

                                <ChevronRight className="text-indigo-500 group-hover:translate-x-1 transition-transform" />
                            </div>

                            {/* Icon + Platform */}
                            <div className="flex items-start justify-between mb-6">

                                {/* Icon */}
                                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-slate-100 via-slate-200 to-slate-300 dark:from-slate-700 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center text-3xl shadow-inner">
                                    {app.icon || '📱'}
                                </div>

                                {/* Platform badge */}
                                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 tracking-wide shadow-sm">
                                    {app.platform.toUpperCase()}
                                </span>
                            </div>

                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                                {app.name}
                            </h3>

                            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">
                                {app.description}
                            </p>

                            <div className="flex items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-500 border-t border-slate-200 dark:border-slate-700 pt-3">
                                <span>ID: {app.id.slice(0, 8)}...</span>
                                {app.createdAt && (
                                    <span>• {new Date(app.createdAt).toLocaleDateString()}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AppSelector;
