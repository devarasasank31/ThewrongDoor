import { AnimatePresence, motion } from 'framer-motion';
import { useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

export interface ScreenTransitionProps {
  /** Changing this value re-runs the entrance animation. */
  activeKey: string;
  children: ReactNode;
}

/** Cross-fades between top-level views so navigation feels intentional. */
export function ScreenTransition({ activeKey, children }: ScreenTransitionProps) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeKey}
        initial={{ opacity: 0, y: reduce ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduce ? 0 : -18 }}
        transition={{ duration: reduce ? 0 : 0.32, ease: 'easeOut' }}
        className="min-h-screen w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
