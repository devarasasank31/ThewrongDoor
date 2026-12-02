import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../app/App';
import { defaultStats, STORAGE_KEY } from '../utils/storage';

function seedStats(patch: Record<string, unknown> = {}): void {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...defaultStats(), ...patch }),
  );
}

describe('application flow', () => {
  it('shows the landing screen with persisted lifetime stats', async () => {
    seedStats({ bestScore: 2400, totalGames: 5, totalRounds: 33, achievements: ['first-choice'] });

    render(<App />);

    expect(await screen.findByRole('button', { name: /start a new run/i })).toBeInTheDocument();
    expect(screen.getByText('2,400')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('1/12')).toBeInTheDocument();
  });

  it('starts a run and shows the round HUD', async () => {
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: /start a new run/i }));

    await waitFor(() => expect(screen.getByText(/round/i)).toBeInTheDocument());
    expect(screen.getByText('/20')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Choose the left door/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Choose the right door/ })).toBeInTheDocument();
  });

  it('unlocks the first-choice achievement with a toast', async () => {
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: /start a new run/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^Choose the left door/ })).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole('button', { name: /^Choose the left door/ }));

    await waitFor(() => expect(screen.getByText('First Choice')).toBeInTheDocument());
    expect(screen.getAllByText('Achievement unlocked')).toHaveLength(1);
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
  });

  it('abandons a run from the pause menu and returns to the landing screen', async () => {
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: /start a new run/i }));
    await waitFor(() => expect(screen.getByLabelText('Pause game')).toBeInTheDocument());

    fireEvent.click(screen.getByLabelText('Pause game'));
    expect(screen.getByRole('dialog', { name: /game paused/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /abandon run/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /start a new run/i })).toBeInTheDocument(),
    );
  });

  it('persists the sound preference', async () => {
    render(<App />);

    const toggle = await screen.findByRole('button', { name: /sound/i });
    await userEvent.click(toggle);

    await waitFor(() => {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw ?? '{}').soundEnabled).toBe(true);
    });
  });

  it('recovers from a corrupted save instead of crashing', async () => {
    window.localStorage.setItem(STORAGE_KEY, '{ not json at all');

    render(<App />);

    expect(await screen.findByRole('button', { name: /start a new run/i })).toBeInTheDocument();
    expect(screen.getByText('0/12')).toBeInTheDocument();
  });

  it('opens and closes the how-to-play modal', async () => {
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: /how to play/i }));
    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'How to play' })).toBeNull(),
    );
  });
});
