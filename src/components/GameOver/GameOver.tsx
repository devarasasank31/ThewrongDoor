import { motion, useReducedMotion } from 'framer-motion';
import { Home, Play, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { EndingType, GameOverSummary, LifetimeStats, ShareStatus } from '../../types/game';
import { summariseRun } from '../../engine/gameEngine';
import { mostCommonOutcome } from '../../utils/storage';
import { cn } from '../../utils/cn';
import { Button } from '../UI/Button';

const CATEGORY_LABEL: Record<string, string> = {
  'lucky-escape': 'Lucky escapes',
  'unexpected-reward': 'Rewards',
  disaster: 'Disasters',
  'funny-surprise': 'Funny surprises',
  'trick-question': 'Trick questions',
  mystery: 'Mysteries',
  legendary: 'Legendary',
};

const ENDING_COPY: Record<EndingType, { title: string; blurb: string; tone: string }> = {
  eliminated: {
    title: 'The Door Won',
    blurb: 'You ran out of lives. The doors have filed a formal victory report.',
    tone: 'text-blood-400',
  },
  champion: {
    title: 'Twenty Rounds Survived',
    blurb: 'You outlasted the entire building. The doors are in therapy.',
    tone: 'text-gold-400',
  },
  secret: {
    title: 'You Found The Real Exit',
    blurb: 'A door that was never supposed to exist let you through. Nobody believes you.',
    tone: 'text-arcane-300',
  },
};

const SHARE_STATUS_COPY: Record<ShareStatus, string> = {
  shared: 'Shared successfully.',
  copied: 'Result copied to your clipboard.',
  failed: 'Could not share or copy. Your browser blocked both actions.',
};

export interface GameOverProps {
  summary: GameOverSummary;
  lifetime: LifetimeStats;
  shareStatus: ShareStatus | null;
  onShare: () => void;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function GameOver({
  summary,
  lifetime,
  shareStatus,
  onShare,
  onPlayAgain,
  onHome,
}: GameOverProps) {
  const reduce = useReducedMotion();
  const [showLifetime, setShowLifetime] = useState(false);
  const ending = ENDING_COPY[summary.ending];
  const breakdown = summariseRun(summary.runStats);
  const totalOutcomes = breakdown.reduce((sum, entry) => sum + entry.count, 0);
  const common = mostCommonOutcome(lifetime);

  return (
    <main
      className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-10"
      aria-label="Run results"
    >
      <motion.header
        initial={{ opacity: 0, y: reduce ? 0 : -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-500">Run complete</p>
        <h1
          className={cn('font-display text-5xl uppercase tracking-wide sm:text-6xl', ending.tone)}
        >
          {ending.title}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{ending.blurb}</p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, scale: reduce ? 1 : 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: reduce ? 0 : 0.1 }}
        className="panel grain grid grid-cols-3 gap-3 px-4 py-6 text-center"
      >
        <Metric label="Final score" value={summary.score.toLocaleString()} accent />
        <Metric label="Doors survived" value={String(summary.rounds)} />
        <Metric label="Best streak" value={String(summary.bestStreak)} />
      </motion.div>

      {summary.achievements.length > 0 && (
        <section className="panel px-5 py-5">
          <h2 className="mb-3 font-display text-xl uppercase tracking-wide text-gold-400">
            Achievements earned
          </h2>
          <ul className="flex flex-wrap gap-2">
            {summary.achievements.map((achievement) => (
              <li
                key={achievement.id}
                className="flex items-center gap-2 rounded-full border border-gold-400/50 bg-gold-400/10 px-3 py-1.5 text-sm text-gold-200"
              >
                <span aria-hidden>{achievement.emoji}</span>
                {achievement.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel px-5 py-5">
        <h2 className="mb-4 font-display text-xl uppercase tracking-wide text-gold-400">
          Outcome statistics
        </h2>
        {totalOutcomes === 0 ? (
          <p className="text-sm text-slate-500">No doors were opened this run.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {breakdown.map((entry, index) => (
              <li key={entry.category}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-slate-300">{CATEGORY_LABEL[entry.category]}</span>
                  <span className="font-display text-gold-400">
                    {entry.count} ({Math.round((entry.count / totalOutcomes) * 100)}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(entry.count / totalOutcomes) * 100}%` }}
                    transition={{ delay: reduce ? 0 : 0.2 + index * 0.05, duration: 0.5 }}
                    className={cn(
                      'h-full rounded-full',
                      entry.category === 'disaster'
                        ? 'bg-blood-500'
                        : entry.category === 'legendary'
                          ? 'bg-gold-400'
                          : 'bg-arcane-400',
                    )}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel px-5 py-5">
        <button
          type="button"
          onClick={() => setShowLifetime((value) => !value)}
          className="flex w-full items-center justify-between font-display text-xl uppercase tracking-wide text-gold-400"
          aria-expanded={showLifetime}
        >
          Lifetime record
          <span className="text-sm text-slate-500">{showLifetime ? 'Hide' : 'Show'}</span>
        </button>
        {showLifetime && (
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <Lifetime label="Best score" value={lifetime.bestScore.toLocaleString()} />
            <Lifetime label="Games played" value={String(lifetime.totalGames)} />
            <Lifetime label="Doors opened" value={String(lifetime.totalDoors)} />
            <Lifetime label="Best streak" value={String(lifetime.bestStreak)} />
            <Lifetime
              label="Most common outcome"
              value={common ? CATEGORY_LABEL[common] : 'None yet'}
            />
            <Lifetime label="Achievements" value={`${lifetime.achievements.length} unlocked`} />
          </dl>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onPlayAgain} className="px-8">
          <Play size={18} /> Play again
        </Button>
        <Button variant="secondary" onClick={onShare}>
          <Share2 size={16} /> Share result
        </Button>
        <Button variant="ghost" onClick={onHome}>
          <Home size={16} /> Main menu
        </Button>
      </div>

      {shareStatus && (
        <p
          role="status"
          className={cn(
            'text-center text-sm',
            shareStatus === 'failed' ? 'text-blood-300' : 'text-emerald-300',
          )}
        >
          {SHARE_STATUS_COPY[shareStatus]}
        </p>
      )}
    </main>
  );
}

function Metric({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div>
      <dt className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-slate-400">{label}</dt>
      <dd
        className={cn('font-display text-3xl sm:text-4xl', accent ? 'text-gold-400' : 'text-white')}
      >
        {value}
      </dd>
    </div>
  );
}

function Lifetime({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
      <dt className="text-[0.6rem] font-bold uppercase tracking-widest text-slate-500">{label}</dt>
      <dd className="font-display text-lg text-gold-300">{value}</dd>
    </div>
  );
}
