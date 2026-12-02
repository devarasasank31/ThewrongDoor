import { useState } from 'react';
import { GameOver } from '../components/GameOver/GameOver';
import type { GameOverSummary, LifetimeStats, ShareStatus } from '../types/game';
import { buildShareText, shareResult } from '../utils/share';

export interface ResultsPageProps {
  summary: GameOverSummary;
  lifetime: LifetimeStats;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function ResultsPage({ summary, lifetime, onPlayAgain, onHome }: ResultsPageProps) {
  const [shareStatus, setShareStatus] = useState<ShareStatus | null>(null);
  const [sharing, setSharing] = useState(false);

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    setShareStatus(null);
    try {
      const text = buildShareText({
        rounds: summary.rounds,
        score: summary.score,
        ending: summary.ending,
      });
      setShareStatus(await shareResult(text));
    } catch {
      setShareStatus('failed');
    } finally {
      setSharing(false);
    }
  };

  return (
    <GameOver
      summary={summary}
      lifetime={lifetime}
      shareStatus={shareStatus}
      onShare={handleShare}
      onPlayAgain={onPlayAgain}
      onHome={onHome}
    />
  );
}
