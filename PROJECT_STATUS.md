# PROJECT STATUS - THE WRONG DOOR

## Project overview

`THE WRONG DOOR` is a frontend-only, choice-based survival game built with React,
TypeScript, Vite and Tailwind CSS. The player picks one of two doors each round and
tries to survive twenty rounds while racking up points, achievements and endings.

- Repository: https://github.com/devarasasank31/ThewrongDoor
- Local path: `ThewrongDoor/` (nested inside an unrelated working folder so that
  pre-existing work in that folder is never touched)
- Branch: `main`
- Remote: `origin` -> `https://github.com/devarasasank31/ThewrongDoor.git`

## Current phase

Phase 1 - project scaffold (commit 1 of the plan).

## Planned commit count

14

## Actual commit count

0

## Commit hashes

_None yet._

## Commit messages

_None yet._

## Tests executed

Not yet run (test suite arrives with the testing commit).

## Build status

Not yet run.

## Push verification

Not yet run.

## Completed features

- [x] Repository inspected (working folder is an unrelated multi-project repo with
      its own `master` branch and a different remote - preserved untouched)
- [x] Target GitHub repository verified as empty and reachable
- [x] Fresh `ThewrongDoor/` git repository initialised on `main` with `origin` set
- [x] React + TypeScript + Vite + Tailwind + ESLint + Prettier + Vitest scaffold
- [x] Domain types (`src/types/game.ts`)
- [x] 54 original scenarios + lucky/trap pools (`src/data/scenarios.ts`)
- [x] Scenario / special-round engine (`src/engine/scenarioEngine.ts`)
- [x] Scoring engine (`src/engine/scoringEngine.ts`)
- [x] Game state engine (`src/engine/gameEngine.ts`)
- [x] Achievements data (`src/data/achievements.ts`)
- [x] Safe localStorage helpers (`src/utils/storage.ts`)
- [x] Share helpers (`src/utils/share.ts`)
- [x] Hooks: `useGame`, `useSound`, `useLocalStorage`

## Pending features

- [ ] Design system + reusable UI components
- [ ] Animated main menu / landing page
- [ ] Door components + selection interaction
- [ ] Outcome reveal + category results
- [ ] Game header, scenario card, pause overlay
- [ ] Game over / results screen + share
- [ ] Achievement toasts
- [ ] Keyboard controls + accessibility pass
- [ ] Automated test suite
- [ ] README + deployment configuration
