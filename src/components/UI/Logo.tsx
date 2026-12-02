import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../utils/cn';

export interface LogoProps {
  className?: string;
  /** Scales the whole lockup down for compact headers. */
  compact?: boolean;
}

function DoorGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 80" className={className} role="img" aria-label="A door standing ajar">
      <defs>
        <linearGradient id="logo-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe6a3" />
          <stop offset="100%" stopColor="#f5b93c" />
        </linearGradient>
      </defs>
      <path
        d="M6 76V26C6 13.85 15.85 4 28 4h8c12.15 0 22 9.85 22 22v50"
        fill="#141126"
        stroke="url(#logo-glow)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M32 12h4c9 0 16 7 16 16v48H32z" fill="#372066" stroke="#a67cff" strokeWidth="2" />
      <path
        d="M32 12v64"
        fill="none"
        stroke="url(#logo-glow)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M36 24h6M36 40h6M36 56h6"
        stroke="#ffe6a3"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />
      <circle cx="34" cy="44" r="3" fill="#fcd66b" />
      <path
        d="M32 12 12 22v46l20-8z"
        fill="#5d1823"
        stroke="#ff6b6b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="27" cy="46" r="2.4" fill="#fcd66b" />
    </svg>
  );
}

export function Logo({ className, compact = false }: LogoProps) {
  const reduce = useReducedMotion();

  return (
    <div className={cn('flex flex-col items-center gap-2 text-center', className)}>
      <motion.div
        initial={{ rotateY: reduce ? 0 : -18, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: 'easeOut' }}
        className="flex items-center gap-3"
      >
        <DoorGlyph
          className={cn(
            'h-14 w-auto drop-shadow-[0_0_14px_rgba(245,185,60,0.5)]',
            compact && 'h-9',
          )}
        />
        <div className="text-left">
          <span
            className={cn(
              'gold-text block font-display uppercase leading-[0.85] tracking-wide',
              compact ? 'text-2xl' : 'text-5xl sm:text-6xl md:text-7xl',
            )}
          >
            The Wrong
          </span>
          <span
            className={cn(
              'gold-text block font-display uppercase leading-[0.85] tracking-[0.2em]',
              compact ? 'text-2xl' : 'text-5xl sm:text-6xl md:text-7xl',
            )}
          >
            Door
          </span>
        </div>
      </motion.div>
    </div>
  );
}
