import React, { useState } from 'react';
import { GlassCard, Button, Badge } from '../components/GlassUI';
import { Bug, CheckCircle2, XCircle, AlertTriangle, ArrowRight, Activity } from 'lucide-react';
import { CrashReport } from '../types';

const MOCK_CRASHES: CrashReport[] = [
  { id: '1', exception: 'NullPointerException', message: 'Attempt to invoke virtual method on a null object reference', file: 'MainActivity.java', line: 45, occurrences: 1240, usersAffected: 850, status: 'Open', lastSeen: '2m ago' },
  { id: '2', exception: 'TimeoutError', message: 'Network request timed out after 30000ms', file: 'ApiClient.kt', line: 120, occurrences: 45, usersAffected: 12, status: 'Resolved', lastSeen: '1h ago' },
  { id: '3', exception: 'RenderFlex Overflow', message: 'A RenderFlex overflowed by 24 pixels on the bottom.', file: 'profile_view.dart', line: 88, occurrences: 8900, usersAffected: 4100, status: 'Open', lastSeen: 'Just now' },
];

export const CrashesPage: React.FC = () => {
  const [selectedCrash, setSelectedCrash] = useState<CrashReport | null>(null);

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col md:flex-row gap-6 animate-fade-in pb-4">

      {/* List View */}
      <div className={`${selectedCrash ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 flex-col gap-4`}>
         <div>
            <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Crash_Reports</h2>
            <div className="flex gap-4 mt-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase"><span className="w-2 h-2 bg-brand-pink animate-pulse"></span> 98% Crash Free</div>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase"><Activity size={12} className="text-brand-cyan"/> 12 Active</div>
            </div>
         </div>

         <div className="flex-1 overflow-y-auto space-y-2 pr-2">
             {MOCK_CRASHES.map(crash => (
                 <GlassCard
                    key={crash.id}
                    onClick={() => setSelectedCrash(crash)}
                    className={`cursor-pointer transition-all hover:translate-x-1 group ${selectedCrash?.id === crash.id ? 'border-brand-cyan bg-white/5' : 'hover:border-white/30'}`}
                 >
                     <div className="flex justify-between items-start mb-2">
                        <Badge variant={crash.status === 'Open' ? 'error' : 'success'}>{crash.status}</Badge>
                        <span className="text-[9px] font-mono text-gray-500">{crash.lastSeen}</span>
                     </div>
                     <h3 className="text-sm font-bold text-white mb-1 group-hover:text-brand-cyan truncate">{crash.exception}</h3>
                     <p className="text-[10px] text-gray-500 font-mono truncate">{crash.file}:{crash.line}</p>
                 </GlassCard>
             ))}
         </div>
      </div>

      {/* Detail View */}
      <div className={`${selectedCrash ? 'flex' : 'hidden md:flex'} flex-1 flex-col`}>
         {selectedCrash ? (
             <GlassCard className="h-full flex flex-col" noPadding>
                <div className="p-6 border-b-2 border-border bg-surface">
                    <div className="flex justify-between items-start mb-4">
                         <div className="flex items-center gap-3">
                             <div className="p-2 bg-brand-pink text-white border-2 border-white shadow-pixel"><Bug size={20}/></div>
                             <div>
                                 <h2 className="text-xl font-black text-white">{selectedCrash.exception}</h2>
                                 <p className="text-xs text-gray-400 font-mono mt-0.5">{selectedCrash.file}:{selectedCrash.line}</p>
                             </div>
                         </div>
                         <Button variant="outline" size="xs" onClick={() => setSelectedCrash(null)} className="md:hidden">Back</Button>
                    </div>

                    <div className="grid grid-cols-3 gap-4 bg-background border-2 border-border p-4">
                        <div>
                            <div className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Occurrences</div>
                            <div className="text-xl font-black text-white">{selectedCrash.occurrences}</div>
                        </div>
                        <div>
                            <div className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Affected</div>
                            <div className="text-xl font-black text-white">{selectedCrash.usersAffected}</div>
                        </div>
                         <div>
                            <div className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Severity</div>
                            <div className="text-xl font-black text-brand-pink">CRITICAL</div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-background">
                    <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-2 flex items-center gap-2"><AlertTriangle size={14} className="text-brand-yellow"/> Stack Trace</h4>
                    <div className="font-mono text-[10px] text-gray-400 leading-relaxed bg-[#0a0212] p-4 border-2 border-border border-dashed">
                        <p className="text-brand-pink font-bold mb-2">{selectedCrash.message}</p>
                        <p className="pl-4 border-l border-gray-800">at {selectedCrash.file}:{selectedCrash.line}</p>
                        <p className="pl-4 border-l border-gray-800">at com.example.app.ui.View.render(View.java:140)</p>
                        <p className="pl-4 border-l border-gray-800">at com.android.internal.os.ZygoteInit.main(ZygoteInit.java:858)</p>
                        <p className="pl-4 border-l border-gray-800 text-gray-600">... 15 more</p>
                    </div>
                </div>

                <div className="p-4 border-t-2 border-border bg-surface flex justify-end gap-3">
                    <Button variant="secondary" size="sm" icon={CheckCircle2}>Mark Resolved</Button>
                    <Button variant="outline" size="sm" icon={XCircle}>Ignore</Button>
                </div>
             </GlassCard>
         ) : (
             <div className="h-full flex flex-col items-center justify-center border-2 border-border border-dashed bg-white/5">
                 <Bug size={48} className="text-gray-700 mb-4" strokeWidth={1} />
                 <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">Select a report to analyze</p>
             </div>
         )}
      </div>
    </div>
  );
};