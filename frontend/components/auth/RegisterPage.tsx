import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, Building } from 'lucide-react';

export const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const navigate = useNavigate();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Registering', email, orgName);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-scale-in">
        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2 tracking-tight">Create Account</h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">Join Watchdog and start monitoring</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <Building className="absolute left-3 top-3 text-zinc-400" size={18} />
              <input
                type="text"
                placeholder="Organization Name"
                className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-3 text-zinc-400" size={18} />
              <input
                type="email"
                placeholder="Email address"
                className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-3 text-zinc-400" size={18} />
              <input
                type="password"
                placeholder="Password"
                className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white pl-10 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-zinc-900 dark:bg-white text-white dark:text-black font-semibold py-3 rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all transform active:scale-95 flex items-center justify-center gap-2 mt-2"
            >
              Get Started <ArrowRight size={18} />
            </button>
          </form>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900/50 p-4 text-center border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Already have an account? <a href="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">Sign in</a>
          </p>
        </div>
      </div>
    </div>
  );
};
