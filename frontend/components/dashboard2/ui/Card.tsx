import React from 'react';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, glow, ...props }) => {
  return (
    <div 
      className={twMerge(
        "bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 shadow-sm relative overflow-hidden transition-all duration-300 hover:border-zinc-300 dark:hover:border-zinc-700",
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className, ...props }) => (
  <div className={twMerge("mb-3 flex items-center justify-between", className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className, ...props }) => (
  <h3 className={twMerge("text-zinc-800 dark:text-zinc-100 font-semibold text-sm tracking-tight", className)} {...props}>
    {children}
  </h3>
);