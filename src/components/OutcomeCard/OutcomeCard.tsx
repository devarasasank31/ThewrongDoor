import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, HeartCrack, HeartPulse, Sparkles, Zap } from 'lucide-react';
import type { Round, RoundResult } from '../../types/game';
import { rarityOf } from '../../engine/scoringEngine';
import { cn } from '../../utils/cn';
import { Button } from '../UI/Button';
import { CategoryBadge, RarityBadge } from '../UI/Badge';

export interface OutcomeCardProps {
  round: Round;
  result: RoundResult;
  isFinal: boolean;
  onContinue: () => void;
}

export function OutcomeCard({ round, result, isFinal, onContinue }: OutcomeCardProps) {
  const reduce = useReducedMotion();
  const { outcome } = result;
  const positive = result.scoreDelta >= 0;
  const rarity = rarityOf(outcome, round.scenario);

  return (
    <motion.section
      initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      className="panel grain relative mx-auto w-full max-w-2xl overflow-hidden px-5 py-7 text-center sm:px-8"
      role="status"
      aria-live="assertive"
    >
      <div
        aria-hidden
        className={cn(
          'absolute inset-x-0 top-0 h-1.5',
          positive
            ? 'bg-gradient-to-r from-emerald-500 via-gold-400 to-emerald-500'
            : 'bg-gradient-to-r from-blood-600 via-blood-400 to-blood-600',
        )}
      />

      <motion.div
        initial={{ scale: reduce ? 1 : 0.3, rotate: reduce ? 0 : -25 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14, delay: reduce ? 0 : 0.1 }}
        className="mx-auto mb-3 text-7xl leading-none sm:text-8xl"
        aria-hidden
      >
        {outcome.emoji}
      </motion.div>

      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <CategoryBadge category={outcome.category} />
        <RarityBadge rarity={rarity} />
      </div>

      <h2
        className={cn(
          'font-display text-3xl uppercase tracking-wide sm:text-4xl',
          positive ? 'text-gold-400' : 'text-blood-400',
        )}
      >
        {outcome.title}
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-300">
        {outcome.explanation}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <motion.span
          initial={{ opacity: 0, y: reduce ? 0 : -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.25 }}
          className={cn(
            'rounded-xl border px-4 py-2 font-display text-2xl',
            positive
              ? 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300'
              : 'border-blood-500/60 bg-blood-500/20 text-blood-300',
          )}
        >
          {positive ? '+' : ''}
          {result.scoreDelta.toLocaleString()} pts
        </motion.span>

        {round.special.multiplier > 1 && (
          <span className="flex items-center gap-1.5 rounded-xl border border-gold-400/60 bg-gold-400/15 px-3 py-2 text-xs font-black uppercase tracking-widest text-gold-300">
            <Zap size={14} /> Double or nothing
          </span>
        )}

        {result.lifeDelta > 0 && (
          <span className="flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-400/15 px-3 py-2 text-xs font-black uppercase tracking-widest text-emerald-300">
            <HeartPulse size={14} /> Life restored
          </span>
        )}

        {result.lifeDelta < 0 && (
          <span className="flex items-center gap-1.5 rounded-xl border border-blood-500/60 bg-blood-500/20 px-3 py-2 text-xs font-black uppercase tracking-widest text-blood-300">
            <HeartCrack size={14} /> Life lost
          </span>
        )}
      </div>

      {result.secondChanceUsed && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduce ? 0 : 0.4 }}
          className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-arcane-400/60 bg-arcane-500/20 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-arcane-200"
        >
          <Sparkles size={14} /> Second chance consumed &mdash; you survive
        </motion.p>
      )}

      {outcome.rarity === 'legendary' && (
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.3em] text-gold-400">
          Rare legendary outcome discovered
        </p>
      )}

      <div className="mt-6 flex justify-center">
        <Button onClick={onContinue} className="px-8">
          {isFinal ? 'See results' : 'Continue'}
          <ArrowRight size={18} />
        </Button>
      </div>
    </motion.section>
  );
}
