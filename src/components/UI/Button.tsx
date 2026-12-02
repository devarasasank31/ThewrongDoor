import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-gold-300 to-gold-600 text-night-950 shadow-[0_10px_30px_-12px_rgba(245,185,60,0.8)] hover:from-gold-300 hover:to-gold-500',
  secondary:
    'border border-arcane-400/60 bg-arcane-500/15 text-arcane-300 hover:bg-arcane-500/30 hover:text-arcane-200',
  ghost: 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10',
  danger: 'border border-blood-500/60 bg-blood-500/20 text-blood-300 hover:bg-blood-500/35',
};

export function Button({
  variant = 'primary',
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-display text-base uppercase tracking-wider transition-all duration-150 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45',
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
