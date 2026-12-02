import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Heart, Pause, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';
import { MAX_ROUNDS } from '../../engine/scenarioEngine';
import { cn } from '../../utils/cn';

export interface GameHeaderProps {
  round: number;
  score: number;
  lives: number;
  maxLives: number;
  streak: number;
  soundEnabled: boolean;
  onPause: () => void;
  onToggleSound: () => void;
}

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-slate-400">
      {children}
    </span>
  );
}

export function GameHeader({
  round,
  score,
  lives,
  maxLives,
  streak,
  soundEnabled,
  onPause,
  onToggleSound,
}: GameHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-night-950/85 px-3 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex flex-col">
            <Label>Round</Label>
            <span className="font-display text-xl leading-none text-gold-400">
              {round}
              <span className="text-sm text-slate-500">/{MAX_ROUNDS}</span>
            </span>
          </div>

          <div className="flex flex-col">
            <Label>Score</Label>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={score}
                initial={{ opacity: 0, y: -10, scale: 1.15 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25 }}
                className="font-display text-xl leading-none text-white"
              >
                {score.toLocaleString()}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="flex flex-col">
            <Label>Lives</Label>
            <div className="flex items-center gap-1" aria-label={`${lives} lives remaining`}>
              {Array.from({ length: maxLives }, (_, index) => {
                const alive = index < lives;
                return (
                  <motion.span
                    key={index}
                    initial={false}
                    animate={
                      alive ? { scale: 1, opacity: 1 } : { scale: [1.35, 0.85, 0.9], opacity: 0.3 }
                    }
                    transition={{ duration: 0.35 }}
                  >
                    <Heart
                      size={18}
                      className={cn(alive ? 'fill-blood-400 text-blood-400' : 'text-slate-600')}
                    />
                  </motion.span>
                );
              })}
            </div>
          </div>

          <div className="hidden flex-col sm:flex">
            <Label>Streak</Label>
            <span
              className={cn(
                'flex items-center gap-1 font-display text-xl leading-none',
                streak > 0 ? 'text-gold-400' : 'text-slate-600',
              )}
            >
              <Flame size={16} className={streak > 0 ? 'fill-gold-500' : ''} />
              {streak}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:bg-white/10"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:bg-white/10"
          >
            <Pause size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
