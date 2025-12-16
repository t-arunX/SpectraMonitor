import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ServerDown: React.FC = () => {
    const navigate = useNavigate();
    return (
        <div className="flex flex-col items-center justify-center h-full w-full text-center p-8">
            <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-6 animate-pulse">
                <WifiOff size={48} className="text-red-500 dark:text-red-400" />
            </div>
            <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100 mb-3">Server Unreachable</h1>
            <p className="text-zinc-600 dark:text-zinc-400 max-w-md mb-8 leading-relaxed">
                We can't connect to the SpectraMonitor server. It might be down or you might be experiencing network issues.
            </p>
            <button
                onClick={() => {
                    navigate('/dashboard');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95 shadow-lg hover:shadow-xl"
            >
                <RefreshCw size={18} />
                Retry Connection
            </button>
        </div>
    );
};

export default ServerDown;
