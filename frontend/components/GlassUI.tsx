
import React from 'react';
import { LucideIcon, Check, ChevronDown } from 'lucide-react';

// --- Base Container ---
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  noPadding?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', onClick, noPadding = false }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-surface border-2 border-border shadow-pixel relative ${noPadding ? '' : 'p-4 md:p-6'} ${className}`}
    >
      {/* Corner Accents - Mono Style */}
      <div className="absolute top-0 left-0 w-1 h-1 bg-brand-cyan/50"></div>
      <div className="absolute top-0 right-0 w-1 h-1 bg-brand-cyan/50"></div>
      <div className="absolute bottom-0 left-0 w-1 h-1 bg-brand-cyan/50"></div>
      <div className="absolute bottom-0 right-0 w-1 h-1 bg-brand-cyan/50"></div>

      {children}
    </div>
  );
};

// --- Buttons ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'warning';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'sm', icon: Icon, fullWidth = false, className = '', ...props }) => {
  const baseStyles = "font-bold uppercase tracking-widest transition-transform active:translate-y-[2px] active:translate-x-[2px] active:shadow-none border-2 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed";

  const sizeStyles = {
    xs: "px-2 py-1 text-[10px] h-7",
    sm: "px-4 py-2 text-xs h-10",
    md: "px-6 py-3 text-sm h-12",
    lg: "px-8 py-4 text-base h-14"
  };

  const variants = {
    primary: "bg-brand-cyan border-brand-cyan text-black shadow-pixel hover:brightness-110",
    secondary: "bg-brand-purple border-brand-purple text-white shadow-pixel hover:brightness-110",
    outline: "bg-transparent border-brand-purple text-brand-purple hover:bg-brand-purple hover:text-white",
    danger: "bg-brand-pink border-brand-pink text-white shadow-pixel hover:brightness-110",
    warning: "bg-brand-yellow border-brand-yellow text-black shadow-pixel hover:brightness-110",
    ghost: "border-transparent text-gray-500 hover:text-white hover:bg-white/5 shadow-none"
  };

  return (
    <button className={`${baseStyles} ${sizeStyles[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`} {...props}>
      {Icon && <Icon size={size === 'xs' ? 12 : size === 'sm' ? 16 : 18} strokeWidth={3} />}
      {children}
    </button>
  );
};

// --- Form Elements ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
}

export const Input: React.FC<InputProps> = ({ label, error, icon: Icon, className = '', ...props }) => {
  return (
    <div className="w-full">
      {label && <label className="block text-[10px] font-bold text-gray-400 mb-1.5 uppercase tracking-widest pl-1">{label}</label>}
      <div className="relative group">
        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-brand-cyan transition-colors" size={16} strokeWidth={2} />}
        <input
          className={`w-full bg-background border-2 border-border px-4 py-3 ${Icon ? 'pl-11' : ''} text-sm text-white placeholder-gray-700 focus:outline-none focus:border-brand-cyan focus:shadow-pixel transition-all font-mono ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-brand-pink text-[10px] mt-1.5 font-bold uppercase pl-1 font-mono">* {error}</p>}
    </div>
  );
};

export const Select: React.FC<{
  label?: string;
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string }[]
}> = ({ label, value, onChange, options }) => (
  <div className="w-full">
     {label && <label className="block text-[10px] font-bold text-gray-400 mb-1.5 uppercase tracking-widest pl-1">{label}</label>}
     <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-background border-2 border-border px-4 py-3 text-sm text-white font-mono uppercase appearance-none cursor-pointer hover:border-brand-cyan focus:outline-none focus:shadow-pixel transition-all"
        >
          {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
     </div>
  </div>
);

// --- Visual Elements ---
export const Badge: React.FC<{ children: React.ReactNode; variant?: 'neutral' | 'success' | 'warning' | 'error' | 'outline' }> = ({ children, variant = 'neutral' }) => {
  const styles = {
    neutral: 'bg-white/5 text-gray-400 border-transparent',
    success: 'bg-brand-cyan text-black border-brand-cyan',
    warning: 'bg-brand-yellow text-black border-brand-yellow',
    error: 'bg-brand-pink text-white border-brand-pink',
    outline: 'bg-transparent text-gray-500 border-border border',
  };

  return (
    <span className={`px-2 py-0.5 text-[10px] font-bold border ${styles[variant]} uppercase tracking-widest inline-flex items-center font-mono`}>
      {children}
    </span>
  );
};

export const Sparkline: React.FC<{ data: number[]; color?: string; height?: number }> = ({ data, color = '#00f0ff', height = 40 }) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((d - min) / range) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full overflow-hidden" style={{ height: `${height}px` }}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
         <polyline
            points={points}
            fill="none"
            stroke={color}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="square"
            strokeLinejoin="miter"
         />
         <polygon
            points={`0,100 ${points} 100,100`}
            fill={color}
            fillOpacity="0.1"
         />
      </svg>
    </div>
  );
};

export const TerminalBlock: React.FC<{ lines: string[] }> = ({ lines }) => (
  <div className="bg-[#0a0212] border-2 border-border p-4 font-mono text-xs overflow-y-auto h-full scrollbar-thin">
     {lines.map((line, i) => (
       <div key={i} className="mb-1 break-all">
         <span className="text-gray-600 mr-2 select-none">$</span>
         <span className={line.includes('ERROR') ? 'text-brand-pink' : line.includes('WARN') ? 'text-brand-yellow' : 'text-brand-cyan'}>
            {line}
         </span>
       </div>
     ))}
     <div className="w-2 h-4 bg-brand-cyan animate-pulse mt-2" />
  </div>
);

export const Checkbox: React.FC<{ checked?: boolean; onChange?: (checked: boolean) => void; disabled?: boolean }> = ({ checked, onChange, disabled }) => (
  <button
    onClick={() => !disabled && onChange?.(!checked)}
    disabled={disabled}
    className={`w-5 h-5 flex items-center justify-center border-2 transition-all duration-75 ${
      checked
        ? 'bg-brand-cyan border-brand-cyan text-black'
        : 'bg-background border-border text-transparent hover:border-brand-cyan'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <Check size={14} strokeWidth={4} />
  </button>
);

export const Toggle: React.FC<{ label?: string; checked: boolean; onChange: (val: boolean) => void }> = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between">
    {label && <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>}
    <button
      onClick={() => onChange(!checked)}
      className={`w-9 h-5 rounded-full relative transition-colors border-2 ${checked ? 'bg-brand-cyan border-brand-cyan' : 'bg-transparent border-gray-600'}`}
    >
      <div className={`absolute top-0.5 w-3 h-3 bg-white shadow-sm transition-all ${checked ? 'left-4 bg-black' : 'left-1 bg-gray-400'}`} />
    </button>
  </div>
);
