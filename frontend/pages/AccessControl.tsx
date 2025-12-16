import React, { useState } from 'react';
import { GlassCard, Button, Input, Toggle, Checkbox } from '../components/GlassUI';
import { Shield, Globe, Server, Database, Save, RefreshCw, Key, Lock, AlertOctagon, Check } from 'lucide-react';
import { PermissionRule, Role } from '../types';

const INITIAL_PERMISSIONS: PermissionRule[] = [
  { id: '1', resource: 'Users', action: 'Create', roles: { Administrator: true, Standard: false, 'Read-only': false, Custom: false } },
  { id: '2', resource: 'Users', action: 'Delete', roles: { Administrator: true, Standard: false, 'Read-only': false, Custom: false } },
  { id: '3', resource: 'Logs', action: 'View', roles: { Administrator: true, Standard: true, 'Read-only': true, Custom: true } },
  { id: '4', resource: 'Logs', action: 'Export', roles: { Administrator: true, Standard: false, 'Read-only': false, Custom: false } },
  { id: '5', resource: 'Settings', action: 'Edit', roles: { Administrator: true, Standard: false, 'Read-only': false, Custom: false } },
  { id: '6', resource: 'API Keys', action: 'Generate', roles: { Administrator: true, Standard: true, 'Read-only': false, Custom: false } },
];

export const AccessControlPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'rbac' | 'security' | 'quotas'>('rbac');
  const [permissions, setPermissions] = useState<PermissionRule[]>(INITIAL_PERMISSIONS);
  const [saved, setSaved] = useState(false);

  // Security State
  const [security, setSecurity] = useState({
    mfa: true,
    sso: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
  });

  // Quotas State
  const [quotas, setQuotas] = useState({
    apiRate: 5000,
    maxUsers: 50,
    storage: 100,
  });

  const togglePermission = (id: string, role: Role) => {
    setPermissions(prev => prev.map(p =>
      p.id === id ? { ...p, roles: { ...p.roles, [role]: !p.roles[role] } } : p
    ));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Access_Control</h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Global Permissions & Security</p>
        </div>
        <Button
            variant="primary"
            size="sm"
            icon={saved ? Check : Save}
            onClick={handleSave}
            disabled={saved}
        >
            {saved ? 'Applied' : 'Save_Config'}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-background p-1 border-2 border-border w-fit">
         {['rbac', 'security', 'quotas'].map((tab) => (
             <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest transition-all ${
                    activeTab === tab
                    ? 'bg-brand-purple text-white shadow-pixel'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
             >
                {tab.toUpperCase()}
             </button>
         ))}
      </div>

      {/* RBAC Matrix */}
      {activeTab === 'rbac' && (
        <div className="border-2 border-border bg-surface shadow-pixel">
           <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-background border-b-2 border-border">
                   <th className="p-4 w-48 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Resource</th>
                   <th className="p-4 w-48 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Action</th>
                   <th className="p-4 text-center text-brand-purple font-black text-xs uppercase tracking-widest">Administrator</th>
                   <th className="p-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Standard</th>
                   <th className="p-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Read-only</th>
                   <th className="p-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Custom</th>
                 </tr>
               </thead>
               <tbody className="divide-y-2 divide-border">
                 {permissions.map((p) => (
                   <tr key={p.id} className="hover:bg-white/5 transition-colors">
                     <td className="p-4 text-xs font-bold text-white uppercase">{p.resource}</td>
                     <td className="p-4 text-xs text-brand-cyan font-bold">{p.action}</td>
                     {(['Administrator', 'Standard', 'Read-only', 'Custom'] as Role[]).map(role => (
                        <td key={role} className="p-4 text-center bg-black/10">
                           <div className="flex justify-center">
                              <Checkbox
                                checked={p.roles[role]}
                                onChange={() => togglePermission(p.id, role)}
                                disabled={role === 'Administrator'}
                              />
                           </div>
                        </td>
                     ))}
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
           <div className="p-4 bg-background border-t-2 border-border flex items-center gap-2 text-brand-purple">
              <Shield size={14} />
              <p className="text-[10px] font-bold uppercase tracking-widest">
                 Root policies are immutable.
              </p>
           </div>
        </div>
      )}

      {/* Security Policies */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <GlassCard className="p-6 space-y-6">
              <div className="flex items-center gap-3 mb-2 border-b-2 border-border pb-4">
                  <Key size={20} className="text-brand-cyan"/>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">Authentication</h3>
              </div>
              <div className="space-y-4">
                  <Toggle
                    label="Enforce Multi-Factor Auth (MFA)"
                    checked={security.mfa}
                    onChange={(v) => setSecurity({...security, mfa: v})}
                  />
                  <Toggle
                    label="Enable SSO (SAML 2.0)"
                    checked={security.sso}
                    onChange={(v) => setSecurity({...security, sso: v})}
                  />
                  <div className="space-y-2 pt-2">
                      <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Password Rotation (Days)</label>
                      <Input
                        type="number"
                        value={security.passwordExpiry}
                        onChange={(e) => setSecurity({...security, passwordExpiry: parseInt(e.target.value)})}
                        icon={RefreshCw}
                      />
                  </div>
              </div>
          </GlassCard>

          <GlassCard className="p-6 space-y-6">
              <div className="flex items-center gap-3 mb-2 border-b-2 border-border pb-4">
                  <Globe size={20} className="text-brand-cyan"/>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest">Network Firewall</h3>
              </div>
              <div className="space-y-4">
                  <div className="space-y-2">
                      <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Idle Session Timeout (Min)</label>
                      <Input
                        type="number"
                        value={security.sessionTimeout}
                        onChange={(e) => setSecurity({...security, sessionTimeout: parseInt(e.target.value)})}
                        icon={Lock}
                      />
                  </div>
                   <div className="space-y-2">
                      <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">IP Whitelist (CIDR)</label>
                      <textarea
                        className="w-full bg-background border-2 border-border px-4 py-3 text-xs text-white font-mono h-32 focus:outline-none focus:border-brand-cyan focus:shadow-pixel resize-none"
                        defaultValue={`192.168.1.0/24\n10.0.0.5`}
                      />
                  </div>
              </div>
          </GlassCard>

           <GlassCard className="p-4 md:col-span-2 flex items-center justify-between border-brand-pink bg-brand-pink/5">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-brand-pink text-white shadow-pixel"><AlertOctagon size={24}/></div>
                    <div>
                        <h4 className="text-sm font-black text-brand-pink uppercase tracking-widest">Emergency Lockdown</h4>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Terminates all active sessions immediately.</p>
                    </div>
                </div>
                <Button variant="danger" size="sm">Execute</Button>
           </GlassCard>
        </div>
      )}

      {/* System Quotas */}
      {activeTab === 'quotas' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <GlassCard className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Server size={20} className="text-gray-400" />
                        <h3 className="text-xs font-bold text-white uppercase tracking-widest">API Rate</h3>
                    </div>
                    <span className="text-xs font-mono text-brand-cyan font-bold">{quotas.apiRate}/hr</span>
                </div>
                <input
                    type="range" min="1000" max="50000" step="1000"
                    value={quotas.apiRate}
                    onChange={(e) => setQuotas({...quotas, apiRate: parseInt(e.target.value)})}
                    className="w-full h-2 bg-background border border-border appearance-none cursor-pointer accent-brand-cyan"
                />
                <p className="text-[10px] text-gray-500 font-bold uppercase">Requests per user/hr</p>
            </GlassCard>

            <GlassCard className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Database size={20} className="text-gray-400" />
                        <h3 className="text-xs font-bold text-white uppercase tracking-widest">Storage</h3>
                    </div>
                    <span className="text-xs font-mono text-brand-cyan font-bold">{quotas.storage} GB</span>
                </div>
                <input
                    type="range" min="10" max="1000" step="10"
                    value={quotas.storage}
                    onChange={(e) => setQuotas({...quotas, storage: parseInt(e.target.value)})}
                    className="w-full h-2 bg-background border border-border appearance-none cursor-pointer accent-brand-cyan"
                />
                <p className="text-[10px] text-gray-500 font-bold uppercase">Max Allocated Storage</p>
            </GlassCard>

             <GlassCard className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Globe size={20} className="text-gray-400" />
                        <h3 className="text-xs font-bold text-white uppercase tracking-widest">Seats</h3>
                    </div>
                    <span className="text-xs font-mono text-brand-cyan font-bold">{quotas.maxUsers}</span>
                </div>
                <input
                    type="range" min="5" max="500" step="5"
                    value={quotas.maxUsers}
                    onChange={(e) => setQuotas({...quotas, maxUsers: parseInt(e.target.value)})}
                    className="w-full h-2 bg-background border border-border appearance-none cursor-pointer accent-brand-cyan"
                />
                <p className="text-[10px] text-gray-500 font-bold uppercase">Max User Count</p>
            </GlassCard>
        </div>
      )}
    </div>
  );
};