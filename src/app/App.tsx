import { useCallback, useRef, useState } from 'react';
import { AchievementToast } from '../components/AchievementToast/AchievementToast';
import { AmbientBackground } from '../components/AmbientBackground/AmbientBackground';
import { ScreenTransition } from '../components/UI/ScreenTransition';
import { useGame } from '../hooks/useGame';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useSound } from '../hooks/useSound';
import { ACHIEVEMENTS } from '../data/achievements';
import { defaultStats, recordRun, sanitizeStats, STORAGE_KEY } from '../utils/storage';
import type { AchievementUnlock, GameOverSummary, GameState, LifetimeStats } from '../types/game';
import { HomePage } from '../pages/HomePage';
import { GamePage } from '../pages/GamePage';
import { ResultsPage } from '../pages/ResultsPage';

type View = 'home' | 'game' | 'results';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [stats, setStats] = useLocalStorage<LifetimeStats>(
    STORAGE_KEY,
    defaultStats(),
    sanitizeStats,
  );
  const [summary, setSummary] = useState<GameOverSummary | null>(null);
  const [toasts, setToasts] = useState<AchievementUnlock[]>([]);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);

  // Achievements unlocked during the current run, accumulated until the run ends.
  const runUnlocksRef = useRef<AchievementUnlock[]>([]);

  const play = useSound(stats.soundEnabled);

  const handleUnlocks = useCallback(
    (unlocks: AchievementUnlock[]) => {
      runUnlocksRef.current = [...runUnlocksRef.current, ...unlocks];
      setToasts((previous) => [...previous, ...unlocks]);
      play('achievement');
    },
    [play],
  );

  const handleRunComplete = useCallback(
    (state: GameState) => {
      const earned = runUnlocksRef.current;
      runUnlocksRef.current = [];
      setStats((previous) =>
        recordRun(previous, {
          score: state.score,
          rounds: state.stats.roundsSurvived,
          doors: state.stats.doorsSelected,
          bestStreak: state.stats.bestStreak,
          outcomes: state.stats.outcomes,
          achievements: earned.map((unlock) => unlock.id),
        }),
      );
      setSummary({
        score: state.score,
        rounds: state.stats.roundsSurvived,
        bestStreak: state.stats.bestStreak,
        lives: state.lives,
        ending: state.ending ?? 'eliminated',
        runStats: state.stats,
        achievements: earned,
      });
      play(state.ending === 'eliminated' ? 'gameOver' : 'achievement');
      setView('results');
    },
    [play, setStats],
  );

  const game = useGame({
    unlockedIds: stats.achievements,
    onUnlocks: handleUnlocks,
    onRunComplete: handleRunComplete,
    play,
  });
  const { start: startGame } = game;

  const startRun = useCallback(() => {
    runUnlocksRef.current = [];
    setSummary(null);
    startGame();
    setView('game');
  }, [startGame]);

  const dismissToast = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const toggleSound = useCallback(() => {
    setStats((previous) => ({ ...previous, soundEnabled: !previous.soundEnabled }));
  }, [setStats]);

  const abandonRun = useCallback(() => {
    setView('home');
  }, []);

  return (
    <div className="relative min-h-screen">
      <AmbientBackground />

      <ScreenTransition activeKey={view}>
        {view === 'home' && (
          <HomePage
            bestScore={stats.bestScore}
            totalGames={stats.totalGames}
            totalRounds={stats.totalRounds}
            achievementsUnlocked={stats.achievements.length}
            achievementsTotal={ACHIEVEMENTS.length}
            soundEnabled={stats.soundEnabled}
            howToPlayOpen={howToPlayOpen}
            creditsOpen={creditsOpen}
            onCloseHowToPlay={() => setHowToPlayOpen(false)}
            onCloseCredits={() => setCreditsOpen(false)}
            onToggleSound={toggleSound}
            onPlay={startRun}
            onHowToPlay={() => setHowToPlayOpen(true)}
            onCredits={() => setCreditsOpen(true)}
          />
        )}

        {view === 'game' && (
          <GamePage
            game={game}
            soundEnabled={stats.soundEnabled}
            onToggleSound={toggleSound}
            onAbandon={abandonRun}
          />
        )}

        {view === 'results' && summary && (
          <ResultsPage
            summary={summary}
            lifetime={stats}
            onPlayAgain={startRun}
            onHome={() => setView('home')}
          />
        )}
      </ScreenTransition>

      <AchievementToast items={toasts} onDismiss={dismissToast} />
    </div>
  );
}
