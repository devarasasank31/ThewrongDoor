import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyHint,
  chooseDoor,
  continueRun,
  startRun,
  togglePause as togglePauseEngine,
} from '../engine/gameEngine';
import { describeHint, defaultRng, type HintRead, type Rng } from '../engine/scenarioEngine';
import { isGoodOutcome } from '../engine/scoringEngine';
import type { AchievementUnlock, GameState, Side } from '../types/game';
import type { SoundName } from './useSound';

export interface UseGameOptions {
  /** Achievements already unlocked across all previous runs. */
  unlockedIds: readonly string[];
  /** Fired for every achievement earned during this run. */
  onUnlocks: (unlocks: AchievementUnlock[]) => void;
  /** Fired when the player leaves a finished run for the results screen. */
  onRunComplete: (state: GameState) => void;
  play: (name: SoundName) => void;
}

export interface UseGameApi {
  state: GameState;
  hint: HintRead | null;
  start: () => void;
  choose: (side: Side) => void;
  acknowledge: () => void;
  revealHint: () => void;
  togglePause: () => void;
}

const OUTCOME_SOUND_DELAY = 550;

export function useGame(options: UseGameOptions): UseGameApi {
  const { unlockedIds, onUnlocks, onRunComplete, play } = options;

  const [state, setState] = useState<GameState>(() => startRun());
  const [runUnlocks, setRunUnlocks] = useState<string[]>([]);

  // Engine calls are side-effectful (sound, toasts), so they read from a ref
  // instead of inside a state updater, which React may invoke twice.
  const stateRef = useRef<GameState>(state);
  const rngRef = useRef<Rng>(defaultRng);
  const soundTimer = useRef<number | null>(null);

  const commit = useCallback((next: GameState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const optionsRef = useRef({ onUnlocks, onRunComplete, play });
  optionsRef.current = { onUnlocks, onRunComplete, play };

  useEffect(
    () => () => {
      if (soundTimer.current !== null) window.clearTimeout(soundTimer.current);
    },
    [],
  );

  const unlockedSet = useMemo(() => {
    const set = new Set(unlockedIds);
    for (const id of runUnlocks) set.add(id);
    return [...set];
  }, [unlockedIds, runUnlocks]);

  const start = useCallback(() => {
    if (soundTimer.current !== null) window.clearTimeout(soundTimer.current);
    setRunUnlocks([]);
    commit(startRun(rngRef.current));
    optionsRef.current.play('doorOpen');
  }, [commit]);

  const choose = useCallback(
    (side: Side) => {
      const current = stateRef.current;
      if (current.status !== 'playing' || current.phase !== 'choosing' || current.paused) return;

      const { state: next, unlocks } = chooseDoor(current, side, unlockedSet);
      if (next === current) return;
      commit(next);

      if (unlocks.length > 0) {
        setRunUnlocks((previous) => [
          ...previous,
          ...unlocks.map((unlock) => unlock.id).filter((id) => !previous.includes(id)),
        ]);
        optionsRef.current.onUnlocks(unlocks);
      }

      optionsRef.current.play('click');
      optionsRef.current.play('doorOpen');

      const result = next.lastResult;
      if (result) {
        if (soundTimer.current !== null) window.clearTimeout(soundTimer.current);
        soundTimer.current = window.setTimeout(() => {
          const emit = optionsRef.current.play;
          if (result.secondChanceUsed) emit('lifeRestore');
          else if (result.outcome.lifeDelta < 0) emit('lifeLost');
          else if (isGoodOutcome(result.outcome)) emit('success');
          else emit('failure');
          if (result.outcome.rarity === 'legendary') emit('achievement');
        }, OUTCOME_SOUND_DELAY);
      }
    },
    [commit, unlockedSet],
  );

  const acknowledge = useCallback(() => {
    const current = stateRef.current;
    if (current.phase !== 'revealed') return;

    if (current.status === 'over') {
      optionsRef.current.onRunComplete(current);
      return;
    }

    if (soundTimer.current !== null) window.clearTimeout(soundTimer.current);
    optionsRef.current.play('click');
    commit(continueRun(current, rngRef.current));
  }, [commit]);

  const revealHint = useCallback(() => {
    const next = applyHint(stateRef.current);
    if (next === stateRef.current) return;
    optionsRef.current.play('click');
    commit(next);
  }, [commit]);

  const togglePause = useCallback(() => {
    const next = togglePauseEngine(stateRef.current);
    if (next === stateRef.current) return;
    optionsRef.current.play('click');
    commit(next);
  }, [commit]);

  return {
    state,
    hint: state.round ? describeHint(state.round) : null,
    start,
    choose,
    acknowledge,
    revealHint,
    togglePause,
  };
}
