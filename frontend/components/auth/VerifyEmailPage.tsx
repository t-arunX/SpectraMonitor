import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');

  useEffect(() => {
    if (token) {
      setTimeout(() => setStatus('success'), 1500);
    } else {
      setStatus('error');
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-xl text-center p-8">

        {status === 'verifying' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Verifying...</h2>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center animate-scale-in">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-4">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Email Verified!</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">Your account is now active.</p>
            <a href="/login" className="px-6 py-2 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-xl font-semibold hover:opacity-90 transition-opacity">
              Continue to Login
            </a>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center animate-scale-in">
             <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mb-4">
              <XCircle size={32} />
            </div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">Verification Failed</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">The link is invalid or expired.</p>
            <a href="/login" className="text-blue-600 dark:text-blue-400 hover:underline text-sm">
              Back to Login
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
