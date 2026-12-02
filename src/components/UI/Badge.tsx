import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { OutcomeCategory, Rarity } from '../../types/game';

const CATEGORY_STYLES: Record<OutcomeCategory, string> = {
  'lucky-escape': 'border-emerald-400/50 bg-emerald-400/15 text-emerald-300',
  'unexpected-reward': 'border-gold-400/50 bg-gold-400/15 text-gold-300',
  disaster: 'border-blood-500/60 bg-blood-500/20 text-blood-300',
  'funny-surprise': 'border-sky-400/50 bg-sky-400/15 text-sky-300',
  'trick-question': 'border-orange-400/50 bg-orange-400/15 text-orange-300',
  mystery: 'border-arcane-400/60 bg-arcane-500/20 text-arcane-300',
  legendary: 'border-gold-400 bg-gold-400/25 text-gold-300 shadow-glow-gold',
};

const CATEGORY_LABEL: Record<OutcomeCategory, string> = {
  'lucky-escape': 'Lucky escape',
  'unexpected-reward': 'Unexpected reward',
  disaster: 'Disaster',
  'funny-surprise': 'Funny surprise',
  'trick-question': 'Trick question',
  mystery: 'Mystery',
  legendary: 'Rare legendary',
};

const RARITY_STYLES: Record<Rarity, string> = {
  common: 'border-white/20 bg-white/5 text-slate-400',
  uncommon: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
  rare: 'border-arcane-400/50 bg-arcane-500/15 text-arcane-300',
  legendary: 'border-gold-400/70 bg-gold-400/20 text-gold-300',
};

const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 text-[0.7rem] font-bold uppercase tracking-widest',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category: OutcomeCategory }) {
  return <Badge className={CATEGORY_STYLES[category]}>{CATEGORY_LABEL[category]}</Badge>;
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  return <Badge className={RARITY_STYLES[rarity]}>{RARITY_LABEL[rarity]}</Badge>;
}
