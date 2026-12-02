import { MainMenu } from '../components/MainMenu/MainMenu';
import { Modal } from '../components/UI/Modal';

export interface HomePageProps {
  bestScore: number;
  totalGames: number;
  totalRounds: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  soundEnabled: boolean;
  howToPlayOpen: boolean;
  creditsOpen: boolean;
  onCloseHowToPlay: () => void;
  onCloseCredits: () => void;
  onToggleSound: () => void;
  onPlay: () => void;
  onHowToPlay: () => void;
  onCredits: () => void;
}

const HOW_TO_PLAY = [
  'Each round shows a scenario and two doors. Pick one - there is no undo.',
  'Behind every door is an outcome: a reward, a disaster, a joke, or something stranger.',
  'Good outcomes score points and build your streak. Streaks multiply your earnings.',
  'Disasters cost points and can cost a life. You start with three lives.',
  'Survive all twenty rounds to win. Run out of lives and the run is over.',
  'Special rounds appear without warning: mystery doors, lucky doors, trap doors and double-or-nothing.',
  'You get one hint and one second chance per run. Spend them well.',
  'Arrow keys choose doors, Enter continues, Escape pauses.',
];

export function HomePage({
  bestScore,
  totalGames,
  totalRounds,
  achievementsUnlocked,
  achievementsTotal,
  soundEnabled,
  howToPlayOpen,
  creditsOpen,
  onCloseHowToPlay,
  onCloseCredits,
  onToggleSound,
  onPlay,
  onHowToPlay,
  onCredits,
}: HomePageProps) {
  return (
    <>
      <MainMenu
        bestScore={bestScore}
        totalGames={totalGames}
        totalRounds={totalRounds}
        achievementsUnlocked={achievementsUnlocked}
        achievementsTotal={achievementsTotal}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onPlay={onPlay}
        onHowToPlay={onHowToPlay}
        onCredits={onCredits}
      />

      <Modal open={howToPlayOpen} title="How to play" onClose={onCloseHowToPlay}>
        <ol className="flex flex-col gap-3 text-sm leading-relaxed text-slate-300">
          {HOW_TO_PLAY.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold-400/60 bg-gold-400/10 font-display text-xs text-gold-300">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </Modal>

      <Modal open={creditsOpen} title="Credits" onClose={onCloseCredits}>
        <div className="flex flex-col gap-4 text-sm leading-relaxed text-slate-300">
          <p>
            <strong className="text-gold-400">THE WRONG DOOR</strong> is an original browser game
            built entirely with React, TypeScript, Vite, Tailwind CSS and Framer Motion.
          </p>
          <p>
            Every scenario, outcome, sound effect and illustration is original work - no backend, no
            API keys, no external services. Progress lives in your browser via localStorage.
          </p>
          <p>Sound is generated live with the Web Audio API and is off until you turn it on.</p>
          <p className="text-slate-500">
            Source:{' '}
            <a
              className="text-arcane-300 underline underline-offset-2 hover:text-arcane-200"
              href="https://github.com/devarasasank31/ThewrongDoor"
              target="_blank"
              rel="noreferrer"
            >
              github.com/devarasasank31/ThewrongDoor
            </a>
          </p>
        </div>
      </Modal>
    </>
  );
}
