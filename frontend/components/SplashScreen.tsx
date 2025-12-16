import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../services/apiClient';

const SplashScreen: React.FC = () => {
    const navigate = useNavigate();
    const [fadingOut, setFadingOut] = useState(false);

    useEffect(() => {
        const initApp = async () => {
            // 1. Minimum timer for splash visibility (2 seconds)
            const minTimer = new Promise(resolve => setTimeout(resolve, 1000));

            // 2. Load necessary data
            // We check server status here silently
            const serverCheck = apiClient.getServerStatus().catch(() => false);
            const appsCheck = apiClient.getApps().catch(() => []);
            console.log("Server status:", await serverCheck);
            console.log("Apps:", await appsCheck);
            await Promise.all([minTimer, serverCheck, appsCheck]);

            // Get the results (we know they are resolved now)
            const isServerUp = await serverCheck;
            const apps = await appsCheck;

            setFadingOut(true);

            // Wait for fade out animation
            setTimeout(() => {
                if (!isServerUp) {
                    // If server is down, we might want to stay here or go to a specific error route?
                    // For now, let's go to dashboard which handles ServerDown state, 
                    // OR ideally we pass state. But the current App.tsx handles ServerDown globally.
                    // Let's navigate to dashboard, and let the layout handle the error.
                    navigate('/ServerDown');
                    return;
                }

                if (apps.length === 0) {
                    navigate('/onboarding', { replace: true });
                } else {
                    navigate('/dashboard', { replace: true });
                }
            }, 500); // Animation duration
        };

        initApp();
    }, [navigate]);

    return (
        <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-zinc-50 dark:bg-black transition-opacity duration-500 ${fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
                <Layers size={64} className="relative z-10 text-blue-600 dark:text-blue-500 animate-bounce-slow" />
            </div>

            <h1 className="text-4xl font-bold tracking-tighter bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent animate-fade-in-up">
                SpectraMonitor
            </h1>

            <div className="mt-8 flex gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
        </div>
    );
};

export default SplashScreen;
