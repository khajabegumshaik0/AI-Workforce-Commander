import React from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'teal' | 'blue' | 'purple' | 'amber' | 'rose' | 'slate' | 'emerald';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'slate',
  size = 'md',
  className,
}) => {
  const variants = {
    teal: 'bg-teal-950/70 text-teal-300 border-teal-500/40',
    blue: 'bg-blue-950/70 text-blue-300 border-blue-500/40',
    purple: 'bg-purple-950/70 text-purple-300 border-purple-500/40',
    amber: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
    rose: 'bg-rose-950/70 text-rose-300 border-rose-500/40',
    emerald: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
    slate: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center font-medium rounded-full border',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  );
};
