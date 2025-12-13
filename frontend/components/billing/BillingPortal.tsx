import React from 'react';
import { Check, CreditCard, Shield, Zap, ArrowUpRight } from 'lucide-react';

export const BillingPortal = () => {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-12 text-zinc-900 dark:text-zinc-200">
      <div className="max-w-6xl mx-auto animate-fade-in">
        <h1 className="text-3xl font-bold mb-2 tracking-tight">Billing & Subscription</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mb-10">Manage your plan, invoices, and usage limits.</p>

        {/* Current Plan Card */}
        <div className="relative overflow-hidden bg-zinc-900 dark:bg-black text-white p-8 rounded-3xl shadow-xl mb-12 border border-zinc-800">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold">Pro Plan</h2>
                <span className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-full text-xs font-bold uppercase tracking-wider">Active</span>
              </div>
              <p className="text-zinc-400 text-sm">Renews on November 24, 2024</p>
            </div>

            <div className="flex gap-3">
              <button className="bg-white text-black px-5 py-2.5 rounded-xl font-semibold hover:bg-zinc-200 transition-colors flex items-center gap-2">
                Manage Subscription <ArrowUpRight size={16} />
              </button>
              <button className="bg-zinc-800 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-zinc-700 transition-colors border border-zinc-700">
                Invoices
              </button>
            </div>
          </div>
        </div>

        {/* Usage Section */}
        <div className="bg-white dark:bg-black p-8 rounded-3xl shadow-sm border border-zinc-200 dark:border-zinc-800 mb-12">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Zap className="text-yellow-500" size={20} /> Current Usage
          </h3>

          <div className="grid md:grid-cols-2 gap-10">
            <div>
              <div className="flex justify-between mb-2 text-sm">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Log Ingestion</span>
                <span className="text-zinc-500">450GB / 1TB</span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-900 rounded-full h-3 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full w-[45%]"></div>
              </div>
              <p className="text-xs text-zinc-400 mt-2">Resets in 12 days</p>
            </div>

            <div>
              <div className="flex justify-between mb-2 text-sm">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Data Retention</span>
                <span className="text-zinc-500">30 Days</span>
              </div>
               <div className="w-full bg-zinc-100 dark:bg-zinc-900 rounded-full h-3 overflow-hidden">
                <div className="bg-green-500 h-full rounded-full w-full"></div>
              </div>
              <p className="text-xs text-zinc-400 mt-2">Included in Pro Plan</p>
            </div>
          </div>
        </div>

        {/* Pricing Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {['Starter', 'Pro', 'Enterprise'].map((plan) => {
            const isPro = plan === 'Pro';
            return (
              <div key={plan} className={`
                relative p-6 rounded-3xl border transition-all duration-200
                ${isPro
                  ? 'bg-white dark:bg-zinc-900 border-blue-500 ring-4 ring-blue-500/10 shadow-lg z-10'
                  : 'bg-white dark:bg-black border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                }
              `}>
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                    Recommended
                  </div>
                )}

                <h3 className="text-xl font-bold mb-2">{plan}</h3>
                <p className="text-zinc-500 text-xs mb-6 h-8">
                  {plan === 'Starter' ? 'For hobby projects' : plan === 'Pro' ? 'For scaling teams' : 'For large organizations'}
                </p>

                <div className="flex items-baseline mb-6">
                  <span className="text-3xl font-bold">${plan === 'Starter' ? '0' : plan === 'Pro' ? '29' : '99'}</span>
                  <span className="text-zinc-500 ml-1">/mo</span>
                </div>

                <button className={`
                  w-full py-2.5 rounded-xl font-semibold mb-8 transition-colors
                  ${isPro
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  }
                `}>
                  {isPro ? 'Current Plan' : 'Upgrade'}
                </button>

                <ul className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <li key={i} className="flex items-start text-sm text-zinc-600 dark:text-zinc-400">
                      <Check size={16} className="text-green-500 mr-2 mt-0.5 shrink-0" />
                      <span>Feature capability {i}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
