import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogOut, Play } from 'lucide-react';
import { Button } from '../UI/Button';

export interface PauseOverlayProps {
  paused: boolean;
  onResume: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ paused, onResume, onQuit }: PauseOverlayProps) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {paused && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-night-950/90 px-4 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-label="Game paused"
        >
          <motion.h2
            initial={{ scale: reduce ? 1 : 0.9 }}
            animate={{ scale: 1 }}
            className="font-display text-5xl uppercase tracking-widest text-gold-400"
          >
            Paused
          </motion.h2>
          <p className="max-w-sm text-center text-sm text-slate-400">
            The doors are waiting patiently. They are very good at that.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={onResume}>
              <Play size={16} /> Resume
            </Button>
            <Button variant="danger" onClick={onQuit}>
              <LogOut size={16} /> Abandon run
            </Button>
          </div>
          <p className="text-xs uppercase tracking-widest text-slate-600">Press Esc to resume</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
