import React, { useState } from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export const MFAChallengePage = () => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Verifying MFA', code);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-xl p-8">

        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
            <ShieldCheck size={28} />
          </div>
        </div>

        <h2 className="text-xl font-bold text-center text-zinc-900 dark:text-white mb-2">Two-Factor Authentication</h2>
        <p className="text-center text-zinc-500 dark:text-zinc-400 text-sm mb-6">Enter the 6-digit code from your authenticator app.</p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="000000"
            className="w-full text-center text-3xl font-mono tracking-[0.5em] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white py-4 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all mb-6"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={6}
          />
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
            Verify <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};
