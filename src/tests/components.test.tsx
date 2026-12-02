import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AchievementToast } from '../components/AchievementToast/AchievementToast';
import { AmbientBackground } from '../components/AmbientBackground/AmbientBackground';
import { MainMenu } from '../components/MainMenu/MainMenu';
import { GamePage } from '../pages/GamePage';
import { HomePage } from '../pages/HomePage';
import { ResultsPage } from '../pages/ResultsPage';
import { useGame, type UseGameApi } from '../hooks/useGame';
import type { AchievementUnlock, GameOverSummary, LifetimeStats } from '../types/game';
import { emptyCategoryCounts } from '../engine/gameEngine';
import { defaultStats } from '../utils/storage';

let captured: UseGameApi | null = null;

function Harness() {
  const game = useGame({
    unlockedIds: [],
    onUnlocks: vi.fn(),
    onRunComplete: vi.fn(),
    play: vi.fn(),
  });
  captured = game;
  return (
    <GamePage
      game={game}
      soundEnabled={false}
      onToggleSound={vi.fn()}
      onAbandon={vi.fn()}
    />
  );
}

afterEach(() => {
  captured = null;
});

describe('MainMenu', () => {
  const base = {
    bestScore: 1200,
    totalGames: 7,
    totalRounds: 42,
    achievementsUnlocked: 3,
    achievementsTotal: 12,
    soundEnabled: false,
    onToggleSound: vi.fn(),
    onPlay: vi.fn(),
    onHowToPlay: vi.fn(),
    onCredits: vi.fn(),
  };

  it('shows the title, subtitle and lifetime stats', () => {
    render(<MainMenu {...base} />);
    expect(screen.getByText(/THE WRONG/i)).toBeInTheDocument();
    expect(screen.getByText(/HIGH SCORE/i)).toBeInTheDocument();
    expect(screen.getByText('1,200')).toBeInTheDocument();
    expect(screen.getByText('3/12')).toBeInTheDocument();
  });

  it('starts a run when Play is pressed', async () => {
    const onPlay = vi.fn();
    render(<MainMenu {...base} onPlay={onPlay} />);
    await userEvent.click(screen.getByRole('button', { name: /start a new run/i }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it('toggles the sound preference', async () => {
    const onToggleSound = vi.fn();
    render(<MainMenu {...base} onToggleSound={onToggleSound} />);
    await userEvent.click(screen.getByRole('button', { name: /sound/i }));
    expect(onToggleSound).toHaveBeenCalledTimes(1);
  });

  it('opens the how-to-play and credits modals', async () => {
    const onHowToPlay = vi.fn();
    const onCredits = vi.fn();
    render(<MainMenu {...base} onHowToPlay={onHowToPlay} onCredits={onCredits} />);
    await userEvent.click(screen.getByRole('button', { name: /how to play/i }));
    await userEvent.click(screen.getByRole('button', { name: /credits/i }));
    expect(onHowToPlay).toHaveBeenCalledTimes(1);
    expect(onCredits).toHaveBeenCalledTimes(1);
  });
});

describe('HomePage modals', () => {
  it('renders the how-to-play steps when open', () => {
    render(
      <HomePage
        bestScore={0}
        totalGames={0}
        totalRounds={0}
        achievementsUnlocked={0}
        achievementsTotal={12}
        soundEnabled={false}
        howToPlayOpen
        creditsOpen={false}
        onCloseHowToPlay={vi.fn()}
        onCloseCredits={vi.fn()}
        onToggleSound={vi.fn()}
        onPlay={vi.fn()}
        onHowToPlay={vi.fn()}
        onCredits={vi.fn()}
      />,
    );

    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeInTheDocument();
    expect(screen.getByText(/Arrow keys choose doors/i)).toBeInTheDocument();
  });
});

describe('GamePage door selection', () => {
  it('reveals the outcome and locks both doors', async () => {
    render(<Harness />);

    const left = screen.getByRole('button', { name: /^Choose the left door/ });
    expect(left).toBeEnabled();

    fireEvent.click(left);

    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /^Choose the left door/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Choose the right door/ })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /^Choose the right door/ }));
    expect(captured?.state.stats.doorsSelected).toBe(1);
    expect(captured?.state.phase).toBe('revealed');
  });

  it('chooses a door with the arrow keys', async () => {
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });

    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
    expect(captured?.state.lastResult?.side).toBe('right');
  });

  it('ignores repeated input while the outcome is resolving', async () => {
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });

    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
    expect(captured?.state.stats.doorsSelected).toBe(1);
    expect(captured?.state.lastResult?.side).toBe('left');
  });

  it('advances to the next round on Enter', async () => {
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());

    fireEvent.keyDown(window, { key: 'Enter' });
    await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
    expect(captured?.state.round?.number).toBe(2);
    expect(captured?.state.phase).toBe('choosing');
  });

  it('pauses and resumes with Escape', async () => {
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByRole('dialog', { name: /game paused/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: /game paused/i })).toBeNull(),
    );
  });

  it('does not accept door input while paused', () => {
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(captured?.state.stats.doorsSelected).toBe(0);
  });

  it('spends the one-time hint exactly once', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: /use one-time hint/i }));
    expect(captured?.state.hintUsed).toBe(true);
    expect(screen.getAllByText(/instinct/i).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /use one-time hint/i })).toBeNull();
  });
});

describe('AmbientBackground', () => {
  it('renders a decorative, non-interactive backdrop', () => {
    const { container } = render(<AmbientBackground />);
    const layer = container.firstElementChild as HTMLElement;

    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer.className).toContain('pointer-events-none');
    expect(layer.className).toContain('fixed inset-0');

    // Dust motes are decorative spans; nothing focusable may live inside.
    const focusable = layer.querySelectorAll('button, a, input, [tabindex]');
    expect(focusable).toHaveLength(0);
    expect(layer.querySelectorAll('span').length).toBeGreaterThan(10);
  });
});

describe('AchievementToast', () => {
  it('renders the unlock and dismisses itself', () => {
    vi.useFakeTimers();
    const unlock: AchievementUnlock = {
      id: 'first-choice',
      name: 'First Choice',
      description: 'Pick your very first door.',
      emoji: '🚪',
    };
    const onDismiss = vi.fn();

    render(<AchievementToast items={[unlock]} onDismiss={onDismiss} />);
    expect(screen.getByText('First Choice')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onDismiss).toHaveBeenCalledWith('first-choice');
    vi.useRealTimers();
  });
});

describe('ResultsPage sharing', () => {
  const lifetime: LifetimeStats = defaultStats();
  const summary: GameOverSummary = {
    score: 850,
    rounds: 12,
    bestStreak: 6,
    lives: 0,
    ending: 'eliminated',
    runStats: {
      doorsSelected: 13,
      roundsSurvived: 12,
      bestStreak: 6,
      outcomes: emptyCategoryCounts(),
      luckyEscapes: 2,
      disasters: 4,
      legendaryHits: 0,
      doubleOrNothingPlayed: false,
    },
    achievements: [],
  };

  const restores: Array<() => void> = [];

  function stubNavigator(property: string, value: unknown): void {
    const original = Object.getOwnPropertyDescriptor(window.navigator, property);
    Object.defineProperty(window.navigator, property, {
      configurable: true,
      writable: true,
      value,
    });
    restores.push(() => {
      if (original) Object.defineProperty(window.navigator, property, original);
      else delete (window.navigator as unknown as Record<string, unknown>)[property];
    });
  }

  afterEach(() => {
    while (restores.length > 0) restores.pop()?.();
  });

  it('reports a successful share', async () => {
    stubNavigator('share', vi.fn().mockResolvedValue(undefined));

    render(
      <ResultsPage summary={summary} lifetime={lifetime} onPlayAgain={vi.fn()} onHome={vi.fn()} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /share result/i }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/shared/i));
  });

  it('reports a clipboard copy when sharing is unavailable', async () => {
    stubNavigator('share', undefined);
    stubNavigator('clipboard', { writeText: vi.fn().mockResolvedValue(undefined) });

    render(
      <ResultsPage summary={summary} lifetime={lifetime} onPlayAgain={vi.fn()} onHome={vi.fn()} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /share result/i }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(/copied to your clipboard/i),
    );
  });

  it('never claims success when sharing fails', async () => {
    stubNavigator('share', vi.fn().mockRejectedValue(new Error('blocked')));
    stubNavigator('clipboard', { writeText: vi.fn().mockRejectedValue(new Error('blocked')) });

    render(
      <ResultsPage summary={summary} lifetime={lifetime} onPlayAgain={vi.fn()} onHome={vi.fn()} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /share result/i }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/could not share/i));
  });

  it('shows the run statistics', () => {
    render(
      <ResultsPage summary={summary} lifetime={lifetime} onPlayAgain={vi.fn()} onHome={vi.fn()} />,
    );
    expect(screen.getByText('850')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText(/outcome statistics/i)).toBeInTheDocument();
  });
});
