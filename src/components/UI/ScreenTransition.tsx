import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

export interface ScreenTransitionProps {
  /** Changing this value re-runs the entrance animation. */
  activeKey: string;
  children: ReactNode;
}

/**
 * Cross-fades between top-level views so navigation feels intentional, and
 * moves focus onto the new view so screen-reader and keyboard users are not
 * left tabbing through a stale page.
 */
export function ScreenTransition({ activeKey, children }: ScreenTransitionProps) {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.focus({ preventScroll: true });
  }, [activeKey]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        ref={containerRef}
        key={activeKey}
        tabIndex={-1}
        role="presentation"
        initial={{ opacity: 0, y: reduce ? 0 : 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reduce ? 0 : -18 }}
        transition={{ duration: reduce ? 0 : 0.32, ease: 'easeOut' }}
        className="relative z-10 min-h-screen w-full outline-none"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
