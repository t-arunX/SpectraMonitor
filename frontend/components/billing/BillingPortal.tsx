import React from 'react';
import { Check, CreditCard, Shield } from 'lucide-react';

export const BillingPortal = () => {
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Billing & Subscription</h1>

      {/* Current Plan */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-8 rounded-xl shadow-lg mb-12">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold">Pro Plan</h2>
            <p className="mt-2 opacity-90">Next billing date: November 24, 2024</p>
          </div>
          <span className="bg-white text-blue-800 px-4 py-1 rounded-full font-bold text-sm">ACTIVE</span>
        </div>
        <div className="mt-8 flex gap-4">
          <button className="bg-white text-blue-800 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
            Manage Subscription
          </button>
          <button className="bg-transparent border border-white text-white px-6 py-2 rounded-lg font-semibold hover:bg-white/10 transition">
            View Invoices
          </button>
        </div>
      </div>

      {/* Usage */}
      <div className="bg-white p-6 rounded-xl shadow border border-gray-200 mb-12">
        <h3 className="text-lg font-bold mb-6">Current Usage</h3>
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Log Ingestion</span>
              <span className="text-sm text-gray-500">450GB / 1TB</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '45%' }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Retention</span>
              <span className="text-sm text-gray-500">30 Days</span>
            </div>
             <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Plans */}
      <div className="grid md:grid-cols-3 gap-8">
        {['Starter', 'Pro', 'Enterprise'].map((plan) => (
          <div key={plan} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition">
            <h3 className="text-xl font-bold">{plan}</h3>
            <p className="text-gray-500 mt-2 text-sm">Perfect for growing teams</p>
            <div className="my-6">
              <span className="text-4xl font-bold">$29</span>
              <span className="text-gray-500">/mo</span>
            </div>
            <button className="w-full py-2 border border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50">
              {plan === 'Pro' ? 'Current Plan' : 'Upgrade'}
            </button>
            <ul className="mt-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <li key={i} className="flex items-center text-sm text-gray-600">
                  <Check size={16} className="text-green-500 mr-2" /> Feature {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
