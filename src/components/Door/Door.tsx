import { motion, useReducedMotion } from 'framer-motion';
import type { MouseEventHandler } from 'react';
import { cn } from '../../utils/cn';

export type DoorSide = 'left' | 'right';

export interface DoorProps {
  side: DoorSide;
  /** Door copy shown on the plaque underneath. */
  label: string;
  /** Mystery rounds replace the copy with an unreadable shimmer. */
  hidden?: boolean;
  open?: boolean;
  selected?: boolean;
  disabled?: boolean;
  /** Non-interactive doors used for decoration on the menu screen. */
  decorative?: boolean;
  onSelect?: () => void;
}

const SKIN: Record<DoorSide, { leaf: string; frame: string; glow: string; tint: string }> = {
  left: {
    leaf: 'bg-gradient-to-b from-[#7d2431] via-[#5d1823] to-[#3a0f16]',
    frame: 'border-blood-500/50',
    glow: 'shadow-[0_0_36px_-6px_rgba(239,68,68,0.65)]',
    tint: 'from-blood-400/70 via-orange-400/50 to-gold-400/70',
  },
  right: {
    leaf: 'bg-gradient-to-b from-[#4b2c94] via-[#372066] to-[#221342]',
    frame: 'border-arcane-400/50',
    glow: 'shadow-[0_0_36px_-6px_rgba(139,92,246,0.65)]',
    tint: 'from-arcane-300/70 via-fuchsia-400/40 to-gold-400/70',
  },
};

function DoorLeaf({ side }: { side: DoorSide }) {
  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden rounded-t-[46%] rounded-b-lg border-2 border-black/40',
        SKIN[side].leaf,
      )}
    >
      <div className="absolute inset-3 rounded-t-[46%] rounded-b border border-white/10" />
      <div className="absolute left-[16%] right-[16%] top-[10%] h-[27%] rounded-md border-2 border-black/35 bg-black/15" />
      <div className="absolute bottom-[12%] left-[16%] right-[16%] top-[46%] rounded-md border-2 border-black/35 bg-black/15" />
      <div className="absolute inset-0 bg-gradient-to-br from-white/12 via-transparent to-black/30" />
      <span
        aria-hidden
        className="absolute right-[11%] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-gold-600/70 bg-gradient-to-br from-gold-300 to-gold-600 shadow-[0_0_10px_rgba(245,185,60,0.8)]"
      />
    </div>
  );
}

export function Door({
  side,
  label,
  hidden = false,
  open = false,
  selected = false,
  disabled = false,
  decorative = false,
  onSelect,
}: DoorProps) {
  const reduce = useReducedMotion();
  const skin = SKIN[side];

  const handleClick: MouseEventHandler<HTMLButtonElement> = () => {
    if (disabled || decorative || !onSelect) return;
    onSelect();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled && !decorative}
      aria-keyshortcuts={decorative ? undefined : 'ArrowLeft ArrowRight'}
      aria-label={
        decorative
          ? `${side} door decoration`
          : `Choose the ${side} door: ${hidden ? 'hidden' : label}`
      }
      aria-pressed={selected}
      className={cn(
        'group flex w-full max-w-[15rem] flex-col items-center gap-3 outline-none sm:max-w-[17rem]',
        decorative ? 'cursor-default' : 'cursor-pointer',
        !disabled && !decorative && 'hover:-translate-y-1',
        'transition-transform duration-300',
      )}
    >
      <div
        className={cn(
          'relative w-full aspect-[3/4] rounded-t-[46%] rounded-b-lg border-4 p-1.5 transition-shadow duration-300',
          skin.frame,
          skin.glow,
          selected && 'ring-4 ring-gold-400/80',
          !disabled && !decorative && 'group-hover:shadow-glow-gold',
          decorative && 'animate-drift',
        )}
        style={{ perspective: '1100px' }}
      >
        {/* Light spilling out from behind the door leaf. */}
        <div
          aria-hidden
          className={cn(
            'absolute inset-1.5 overflow-hidden rounded-t-[46%] rounded-b bg-gradient-to-b',
            skin.tint,
          )}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.9),transparent_65%)]" />
        </div>

        <motion.div
          className="absolute inset-1.5 origin-left"
          initial={false}
          animate={{ rotateY: open ? -112 : 0 }}
          transition={
            reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 16, mass: 0.9 }
          }
          style={{ transformStyle: 'preserve-3d' }}
        >
          <DoorLeaf side={side} />
        </motion.div>

        {selected && !open && !reduce && (
          <motion.div
            aria-hidden
            className="absolute inset-0 rounded-t-[46%] rounded-b-lg border-2 border-gold-300/70"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>

      {!(decorative && label === '') && (
        <div
          className={cn(
            'w-full rounded-xl border px-3 py-2.5 text-center text-sm leading-snug transition-colors duration-300 sm:text-[0.8rem]',
            hidden
              ? 'border-arcane-400/50 bg-arcane-500/15 text-arcane-200'
              : 'border-white/10 bg-night-800/80 text-slate-300 group-hover:border-gold-400/50 group-hover:text-gold-300',
            selected && 'border-gold-400/70 text-gold-300',
          )}
        >
          {hidden ? (
            <span className="animate-shimmer bg-gradient-to-r from-arcane-300/40 via-white/70 to-arcane-300/40 bg-[length:200%_100%] bg-clip-text font-display text-lg tracking-[0.4em] text-transparent">
              ? ? ?
            </span>
          ) : (
            label
          )}
        </div>
      )}
    </button>
  );
}
