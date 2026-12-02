import { motion, useReducedMotion } from 'framer-motion';
import { Award, BookOpen, Info, Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';
import { Door } from '../Door/Door';
import { Button } from '../UI/Button';
import { Logo } from '../UI/Logo';

export interface MainMenuProps {
  bestScore: number;
  totalGames: number;
  totalRounds: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlay: () => void;
  onHowToPlay: () => void;
  onCredits: () => void;
}

const SUBTITLES = [
  'Two doors. One is fine. Neither is probably fine.',
  'You have a 50% chance of regret and a 100% chance of consequences.',
  'Pick a door. Blame yourself later.',
  'Statistically, one of these doors is a bad idea.',
];

export function MainMenu({
  bestScore,
  totalGames,
  totalRounds,
  achievementsUnlocked,
  achievementsTotal,
  soundEnabled,
  onToggleSound,
  onPlay,
  onHowToPlay,
  onCredits,
}: MainMenuProps) {
  const reduce = useReducedMotion();
  const subtitle = SUBTITLES[totalGames % SUBTITLES.length];

  const stagger = (index: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 22 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: reduce ? 0 : 0.08 * index, duration: reduce ? 0 : 0.45 },
  });

  return (
    <main
      className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center gap-8 px-4 py-12"
      aria-label="Main menu"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <motion.div
          className="absolute left-[2%] top-[16%] hidden opacity-25 lg:block"
          animate={reduce ? undefined : { y: [0, -18, 0], rotate: [-4, -1, -4] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Door side="left" label="" decorative />
        </motion.div>
        <motion.div
          className="absolute right-[2%] top-[24%] hidden opacity-25 lg:block"
          animate={reduce ? undefined : { y: [0, -22, 0], rotate: [4, 1, 4] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Door side="right" label="" decorative />
        </motion.div>
      </div>

      <motion.div {...stagger(0)} className="relative z-10 flex flex-col items-center gap-3">
        <Logo />
        <p className="max-w-xl text-center text-sm uppercase tracking-[0.3em] text-arcane-300 sm:text-base">
          {subtitle}
        </p>
      </motion.div>

      <motion.div
        {...stagger(1)}
        className="relative z-10 flex w-full max-w-3xl justify-center gap-6 sm:gap-12"
      >
        <div className="hidden opacity-90 sm:block sm:w-40 md:w-48">
          <Door side="left" label="" decorative />
        </div>
        <div className="hidden opacity-90 sm:block sm:w-40 md:w-48">
          <Door side="right" label="" decorative />
        </div>
        <div className="flex w-full max-w-[15rem] flex-col justify-center gap-3 sm:hidden">
          <Door side="left" label="" decorative />
          <Door side="right" label="" decorative />
        </div>
      </motion.div>

      <motion.div {...stagger(2)} className="relative z-10 flex flex-col items-center gap-4">
        <Button
          onClick={onPlay}
          className="px-12 py-4 text-2xl shadow-glow-gold"
          aria-label="Start a new run"
        >
          <Play size={22} /> Play
        </Button>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="ghost" onClick={onHowToPlay}>
            <BookOpen size={16} /> How to play
          </Button>
          <Button variant="ghost" onClick={onCredits}>
            <Info size={16} /> Credits
          </Button>
          <Button
            variant="ghost"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {soundEnabled ? 'Sound on' : 'Sound off'}
          </Button>
        </div>
      </motion.div>

      <motion.dl
        {...stagger(3)}
        className="relative z-10 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4"
      >
        <Stat label="High score" value={bestScore.toLocaleString()} icon={<Trophy size={15} />} />
        <Stat label="Games played" value={totalGames.toLocaleString()} icon={<Play size={15} />} />
        <Stat
          label="Doors survived"
          value={totalRounds.toLocaleString()}
          icon={<Info size={15} />}
        />
        <Stat
          label="Achievements"
          value={`${achievementsUnlocked}/${achievementsTotal}`}
          icon={<Award size={15} />}
        />
      </motion.dl>
    </main>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="panel flex flex-col items-center gap-1 px-3 py-3">
      <dt className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-slate-400">
        {icon}
        {label}
      </dt>
      <dd className="font-display text-2xl text-gold-400">{value}</dd>
    </div>
  );
}
