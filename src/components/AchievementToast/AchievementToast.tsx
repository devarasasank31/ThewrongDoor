import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import type { AchievementUnlock } from '../../types/game';

const TOAST_LIFETIME = 4200;

export interface AchievementToastProps {
  items: AchievementUnlock[];
  onDismiss: (id: string) => void;
}

/** Fires a self-dismissing timer for each toast as it appears. */
function ToastItem({
  item,
  onDismiss,
}: {
  item: AchievementUnlock;
  onDismiss: (id: string) => void;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(item.id), TOAST_LIFETIME);
    return () => window.clearTimeout(timer);
  }, [item.id, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: reduce ? 0 : 80, scale: reduce ? 1 : 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: reduce ? 0 : 80, scale: reduce ? 1 : 0.9 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="pointer-events-auto flex w-72 items-start gap-3 rounded-xl border border-gold-400/60 bg-night-800/95 px-4 py-3 shadow-glow-gold backdrop-blur"
      role="status"
    >
      <span className="text-3xl leading-none" aria-hidden>
        {item.emoji}
      </span>
      <div className="min-w-0">
        <p className="text-[0.62rem] font-black uppercase tracking-[0.25em] text-gold-400">
          Achievement unlocked
        </p>
        <p className="truncate font-display text-lg uppercase tracking-wide text-white">
          {item.name}
        </p>
        <p className="text-xs leading-snug text-slate-400">{item.description}</p>
      </div>
    </motion.div>
  );
}

export function AchievementToast({ items, onDismiss }: AchievementToastProps) {
  return (
    <div
      className="pointer-events-none fixed right-3 top-3 z-[60] flex flex-col gap-3 sm:right-5 sm:top-5"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <ToastItem key={item.id} item={item} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
