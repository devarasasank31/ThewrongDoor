import type { Outcome, Rarity, Scenario, Side, SpecialRound } from '../types/game';

export function makeOutcome(overrides: Partial<Outcome> = {}): Outcome {
  return {
    title: 'A Fine Outcome',
    explanation: 'Nothing noteworthy happened, which is the dream.',
    category: 'funny-surprise',
    scoreChange: 50,
    lifeDelta: 0,
    emoji: '🙂',
    ...overrides,
  };
}

export function makeScenario(overrides: Partial<Scenario> = {}): Scenario {
  return {
    id: 'test-scenario',
    title: 'Test Scenario',
    setup: 'Two doors stand before you.',
    leftDoor: 'Left door copy',
    rightDoor: 'Right door copy',
    left: makeOutcome({ title: 'Left Outcome', scoreChange: 120 }),
    right: makeOutcome({ title: 'Right Outcome', scoreChange: -80, category: 'disaster' }),
    difficulty: 'easy',
    rarity: 'common',
    ...overrides,
  };
}

export function makeSpecial(type: SpecialRound['type'] = 'normal', multiplier = 1): SpecialRound {
  return { type, multiplier, label: type.toUpperCase(), description: '' };
}

export function sideOutcome(scenario: Scenario, side: Side): Outcome {
  return side === 'left' ? scenario.left : scenario.right;
}

export const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'legendary'];
