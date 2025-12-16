import React, { useState } from 'react';
import { GlassCard, Button, Input } from '../components/GlassUI';
import { Mail, Lock, ArrowRight, CheckCircle2, Cpu, ShieldCheck } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(2);
    }, 600);
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
        setLoading(false);
        setStep(3); // Go to MFA
    }, 800);
  };

  const handleMFA = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
        setLoading(false);
        onLogin();
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#0f0518] flex items-center justify-center p-4 relative overflow-hidden bg-dot-grid">

      {/* Decorative BG Elements */}
      <div className="absolute top-10 left-10 text-brand-cyan/20 text-6xl font-black select-none pointer-events-none">+</div>
      <div className="absolute bottom-10 right-10 text-brand-pink/20 text-6xl font-black select-none pointer-events-none">+</div>

      <GlassCard className="w-full max-w-sm p-8 animate-fade-in relative z-10 !border-2 !border-white !shadow-[8px_8px_0px_#7c3aed]">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-cyan border-4 border-black mx-auto flex items-center justify-center mb-4 shadow-[4px_4px_0px_rgba(0,0,0,1)]">
            <Cpu size={32} className="text-black" />
          </div>
          <h2 className="text-2xl font-black text-white mb-2 tracking-tighter uppercase">Watchdog Admin</h2>
          <p className="text-brand-purple text-xs font-bold uppercase tracking-widest border border-brand-purple/30 py-1 px-2 inline-block">Secure Gateway</p>
        </div>

        <div className="min-h-[220px] relative">
            {step === 1 && (
              <form onSubmit={handleNext} className="animate-fade-in space-y-6">
                 <Input
                   label="Identity"
                   type="email"
                   placeholder="USER@WATCHDOG.IO"
                   icon={Mail}
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   required
                   autoFocus
                   className="uppercase"
                 />
                 <Button type="submit" variant="primary" fullWidth size="md" disabled={loading}>
                    {loading ? 'SCANNING...' : 'INITIALIZE'}
                    {!loading && <ArrowRight size={16} />}
                 </Button>

                 <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t-2 border-white/10 border-dashed"></div></div>
                    <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold"><span className="bg-[#1e0b36] px-2 text-gray-500">Or Continue With</span></div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                   <Button type="button" variant="outline" size="sm" className="text-xs">GOOGLE</Button>
                   <Button type="button" variant="outline" size="sm" className="text-xs">GITHUB</Button>
                 </div>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleAuth} className="animate-fade-in space-y-6">
                 <div className="flex items-center gap-3 p-3 bg-black/20 border-2 border-white/10 mb-6">
                    <div className="w-8 h-8 bg-brand-cyan/20 flex items-center justify-center border border-brand-cyan text-brand-cyan">
                        <CheckCircle2 size={16} />
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Target_ID</p>
                        <p className="text-sm text-white font-bold truncate">{email}</p>
                    </div>
                    <button type="button" onClick={() => setStep(1)} className="text-[10px] text-brand-pink font-bold hover:underline uppercase">Reset</button>
                 </div>

                 <Input
                   label="Passcode"
                   type="password"
                   placeholder="••••••••"
                   icon={Lock}
                   required
                   autoFocus
                 />

                 <Button type="submit" variant="secondary" fullWidth size="md" disabled={loading}>
                    {loading ? 'DECRYPTING...' : 'AUTHORIZE'}
                    {!loading && <ArrowRight size={16} />}
                 </Button>
              </form>
            )}

            {step === 3 && (
                <form onSubmit={handleMFA} className="animate-fade-in space-y-6 text-center">
                    <div className="flex flex-col items-center mb-6">
                        <ShieldCheck size={48} className="text-brand-cyan mb-2" strokeWidth={1}/>
                        <h3 className="text-white font-bold uppercase tracking-widest">MFA Required</h3>
                        <p className="text-[10px] text-gray-500 font-mono mt-1">Enter code from Authenticator</p>
                    </div>

                     <Input
                        placeholder="000 000"
                        className="text-center text-xl tracking-[0.5em] font-black"
                        required
                        autoFocus
                        maxLength={6}
                    />

                    <Button type="submit" variant="danger" fullWidth size="md" disabled={loading}>
                        {loading ? 'VERIFYING...' : 'CONFIRM ACCESS'}
                        {!loading && <ArrowRight size={16} />}
                    </Button>
                </form>
            )}
        </div>
      </GlassCard>
    </div>
  );
};