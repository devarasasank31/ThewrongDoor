import { useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { UseGameApi } from '../hooks/useGame';
import { Door } from '../components/Door/Door';
import { GameHeader } from '../components/GameHeader/GameHeader';
import { OutcomeCard } from '../components/OutcomeCard/OutcomeCard';
import { ScenarioCard } from '../components/ScenarioCard/ScenarioCard';
import { PauseOverlay } from '../components/PauseOverlay/PauseOverlay';

export interface GamePageProps {
  game: UseGameApi;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAbandon: () => void;
}

export function GamePage({ game, soundEnabled, onToggleSound, onAbandon }: GamePageProps) {
  const { state, hint, choose, acknowledge, revealHint, togglePause } = game;
  const reduce = useReducedMotion();
  const round = state.round;
  const chosen = state.lastResult?.side ?? null;
  const revealing = state.phase === 'revealed';
  const locked = state.phase !== 'choosing' || state.paused;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        togglePause();
        return;
      }
      if (state.paused || state.status !== 'playing') return;

      if (state.phase === 'choosing') {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          choose('left');
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          choose('right');
        }
      } else if (state.phase === 'revealed' && event.key === 'Enter') {
        event.preventDefault();
        acknowledge();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.paused, state.phase, state.status, choose, acknowledge, togglePause]);

  if (!round) return null;

  const hiddenSide = round.special.hiddenSide;

  return (
    <div className="flex min-h-screen flex-col">
      <GameHeader
        round={round.number}
        score={state.score}
        lives={state.lives}
        maxLives={state.maxLives}
        streak={state.streak}
        soundEnabled={soundEnabled}
        onPause={togglePause}
        onToggleSound={onToggleSound}
      />

      <main className="flex flex-1 flex-col gap-7 px-4 py-6 sm:py-8">
        {!revealing && (
          <ScenarioCard
            key={round.number}
            round={round}
            hint={hint}
            hintUsed={state.hintUsed}
            onUseHint={revealHint}
          />
        )}

        <div
          className="mx-auto grid w-full max-w-3xl grid-cols-2 items-start justify-items-center gap-4 sm:gap-10"
          role="group"
          aria-label="Choose a door"
        >
          <Door
            side="left"
            label={round.scenario.leftDoor}
            hidden={hiddenSide === 'left'}
            open={revealing && chosen === 'left'}
            selected={chosen === 'left'}
            disabled={locked}
            onSelect={() => choose('left')}
          />
          <Door
            side="right"
            label={round.scenario.rightDoor}
            hidden={hiddenSide === 'right'}
            open={revealing && chosen === 'right'}
            selected={chosen === 'right'}
            disabled={locked}
            onSelect={() => choose('right')}
          />
        </div>

        {!revealing && (
          <p className="text-center text-xs uppercase tracking-[0.3em] text-slate-600">
            {reduce ? 'Pick a door' : 'Use the arrow keys or tap a door'}
          </p>
        )}

        {revealing && state.lastResult && (
          <OutcomeCard
            round={round}
            result={state.lastResult}
            isFinal={state.status === 'over'}
            onContinue={acknowledge}
          />
        )}
      </main>

      <PauseOverlay paused={state.paused} onResume={togglePause} onQuit={onAbandon} />
    </div>
  );
}
