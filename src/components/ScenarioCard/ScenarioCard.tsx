import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, Lightbulb, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { HintRead } from '../../engine/scenarioEngine';
import type { Round } from '../../types/game';
import { Button } from '../UI/Button';

export interface ScenarioCardProps {
  round: Round;
  hint: HintRead | null;
  hintUsed: boolean;
  onUseHint: () => void;
}

const SPECIAL_STYLES: Record<string, string> = {
  mystery: 'border-arcane-400/60 bg-arcane-500/15 text-arcane-200',
  lucky: 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200',
  trap: 'border-blood-500/60 bg-blood-500/20 text-blood-200',
  'double-or-nothing': 'border-gold-400/70 bg-gold-400/15 text-gold-200',
};

export function ScenarioCard({ round, hint, hintUsed, onUseHint }: ScenarioCardProps) {
  const [revealed, setRevealed] = useState(false);
  const special = round.special;
  const isSpecial = special.type !== 'normal';

  return (
    <motion.section
      key={round.number}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-3xl text-center"
      aria-live="polite"
    >
      <AnimatePresence>
        {isSpecial && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`mx-auto mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-black uppercase tracking-[0.25em] ${SPECIAL_STYLES[special.type] ?? ''}`}
          >
            <Sparkles size={14} />
            {special.label}
            <span className="font-normal normal-case tracking-normal opacity-80">
              &mdash; {special.description}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <h1 className="font-display text-3xl uppercase tracking-wide text-gold-400 sm:text-4xl">
        {round.scenario.title}
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
        {round.scenario.setup}
      </p>

      <div className="mt-4 flex flex-col items-center gap-3">
        {!hintUsed ? (
          <Button variant="ghost" onClick={onUseHint} className="px-4 py-2 text-sm">
            <Lightbulb size={15} /> Use one-time hint
          </Button>
        ) : (
          <div className="w-full max-w-xl rounded-xl border border-gold-400/40 bg-gold-400/10 px-4 py-3 text-sm text-gold-200">
            <span className="mb-1 flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-gold-300">
              <Lightbulb size={14} /> Instinct
            </span>
            {hint && (
              <>
                <p>{hint.read}</p>
                <p className="mt-1 italic text-gold-100/70">&ldquo;{hint.flavour}&rdquo;</p>
              </>
            )}
          </div>
        )}

        {!hintUsed && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-slate-500 transition hover:text-slate-300"
          >
            <HelpCircle size={13} />
            {revealed ? 'Hide flavour hint' : 'Peek at the flavour hint'}
          </button>
        )}

        <AnimatePresence>
          {revealed && !hintUsed && round.scenario.hint && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden text-sm italic text-slate-400"
            >
              &ldquo;{round.scenario.hint}&rdquo;
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
