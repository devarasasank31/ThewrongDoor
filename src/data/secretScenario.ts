import type { Outcome, Scenario } from '../types/game';

/**
 * The rare third door. It never joins the normal rotation; the scenario engine
 * only offers it deep into a run, and only rarely.
 */
export const SECRET_SCENARIO: Scenario = {
  id: 'sc-secret',
  title: 'The Door That Was Not There Yesterday',
  setup: 'Behind you, where there has never been a door, a third door stands. It is already ajar.',
  leftDoor: 'Step through the gap and find out what has been waiting there the whole time.',
  rightDoor: 'Close it, back away, and pretend you never noticed.',
  left: {
    title: 'The Way Out',
    explanation:
      'It was never a game. The door led somewhere real, and you are the first person in history to choose it.',
    category: 'legendary',
    scoreChange: 1000,
    lifeDelta: 0,
    emoji: '🌅',
    rarity: 'legendary',
    ending: 'secret',
  } satisfies Outcome,
  right: {
    title: 'Closed, Not Forgotten',
    explanation:
      'You shut it gently. You will think about it for the rest of your life. The scoreboard will not.',
    category: 'trick-question',
    scoreChange: -50,
    lifeDelta: 0,
    emoji: '🚪',
  } satisfies Outcome,
  difficulty: 'hard',
  rarity: 'legendary',
  hint: 'You only get one chance to be curious about something that was never there.',
};
