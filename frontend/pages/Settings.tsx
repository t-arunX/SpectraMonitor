import React, { useContext } from 'react';
import { GlassCard, Button } from '../components/GlassUI';
import { Type, Moon, Eye, Zap, Smartphone, Check, Monitor, Palette } from 'lucide-react';
import { SettingsContext } from '../App';

export const SettingsPage: React.FC = () => {
  const context = useContext(SettingsContext);

  if (!context) return null;
  const { settings, updateSetting } = context;

  const accentColors = [
    { name: 'White', value: '#ffffff' },
    { name: 'Neon Blue', value: '#60a5fa' }, // Blue 400
    { name: 'Neon Green', value: '#4ade80' }, // Green 400
    { name: 'Neon Purple', value: '#c084fc' }, // Purple 400
    { name: 'Neon Orange', value: '#fb923c' }, // Orange 400
  ];

  return (
    <div className="space-y-3 animate-fade-in pb-10 max-w-xl mx-auto">
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-2">
         <div>
            <h2 className="text-base font-bold text-white">Settings</h2>
            <p className="text-gray-500 text-[10px] font-mono mt-0.5">System Configuration</p>
         </div>
         <Button variant="secondary" size="xs">Reset</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Accent Color */}
          <section className="space-y-1.5 col-span-1 md:col-span-2">
             <h3 className="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Accent</h3>
             <GlassCard className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Palette size={14} className="text-gray-400" />
                    <span className="text-xs text-white">System Tint</span>
                </div>
                <div className="flex gap-2">
                    {accentColors.map((color) => (
                        <button
                            key={color.name}
                            onClick={() => updateSetting('accentColor', color.value)}
                            className={`w-5 h-5 rounded-full border transition-all duration-300 relative group`}
                            style={{
                                backgroundColor: color.value,
                                borderColor: settings.accentColor === color.value ? 'white' : 'transparent',
                                opacity: settings.accentColor === color.value ? 1 : 0.6
                            }}
                            title={color.name}
                        >
                             {settings.accentColor === color.value && <div className="absolute inset-0 m-auto w-1.5 h-1.5 bg-black rounded-full" />}
                        </button>
                    ))}
                </div>
             </GlassCard>
          </section>

          {/* Theme */}
          <section className="space-y-1.5">
            <h3 className="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Interface</h3>
            <GlassCard className="p-2 space-y-1.5">
                <button
                    onClick={() => updateSetting('highContrast', false)}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg transition-all ${!settings.highContrast ? 'bg-white text-black' : 'hover:bg-white/5 text-gray-400'}`}
                >
                    <Moon size={12} />
                    <span className="text-xs font-medium">Standard</span>
                    {!settings.highContrast && <Check size={12} className="ml-auto" />}
                </button>
                <button
                    onClick={() => updateSetting('highContrast', true)}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg transition-all ${settings.highContrast ? 'bg-white text-black' : 'hover:bg-white/5 text-gray-400'}`}
                >
                    <Eye size={12} />
                    <span className="text-xs font-medium">High Contrast</span>
                    {settings.highContrast && <Check size={12} className="ml-auto" />}
                </button>
            </GlassCard>
          </section>

          {/* Performance */}
          <section className="space-y-1.5">
            <h3 className="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Performance</h3>
            <GlassCard className="p-2 space-y-1.5">
                <div className="flex items-center justify-between p-2">
                    <div className="flex items-center gap-2">
                        <Smartphone size={12} className="text-gray-400" />
                        <span className="text-xs text-gray-300">Reduced Motion</span>
                    </div>
                    <button
                        onClick={() => updateSetting('reduceMotion', !settings.reduceMotion)}
                        className={`w-7 h-3.5 rounded-full transition-colors relative ${settings.reduceMotion ? 'bg-white' : 'bg-white/10'}`}
                    >
                        <div className={`w-2.5 h-2.5 rounded-full bg-black absolute top-0.5 transition-all ${settings.reduceMotion ? 'left-4' : 'left-0.5'}`} />
                    </button>
                </div>
                <div className="flex items-center justify-between p-2">
                     <div className="flex items-center gap-2">
                        <Zap size={12} className="text-gray-400" />
                        <span className="text-xs text-gray-300">GPU Accel</span>
                    </div>
                    <div className="text-[9px] text-[var(--accent-color)] font-mono">ON</div>
                </div>
            </GlassCard>
          </section>
      </div>

      {/* Typography Scale */}
      <section className="space-y-1.5">
        <h3 className="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1">Typography</h3>
        <GlassCard className="p-3">
           <div className="flex items-center gap-4 mb-3">
               <Type className="text-gray-400" size={14} />
               <div className="flex-1">
                  <div className="flex justify-between mb-2">
                      <span className="text-xs text-white font-medium">Scale</span>
                      <span className="text-xs font-mono text-gray-400">{settings.fontSize}%</span>
                  </div>
                  <input
                    type="range"
                    min="85"
                    max="115"
                    step="5"
                    value={settings.fontSize}
                    onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                  />
               </div>
           </div>

           <div className="bg-black/40 rounded-lg border border-white/5 p-2">
               <p className="text-[10px] text-gray-500 mb-0.5">Preview</p>
               <p className="text-xs text-white font-mono">The quick brown fox jumps over the lazy dog.</p>
           </div>
        </GlassCard>
      </section>

      {/* System Info */}
      <section className="pt-2 text-center">
        <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full border border-white/5 bg-white/5 text-gray-600">
            <Monitor size={10} />
            <span className="text-[9px] font-mono">ID: admin-node-01 • v2.4.0</span>
        </div>
      </section>
    </div>
  );
};