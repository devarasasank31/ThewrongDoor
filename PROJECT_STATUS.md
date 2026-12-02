# PROJECT STATUS - THE WRONG DOOR

## Project overview

`THE WRONG DOOR` is a frontend-only, choice-based survival game built with React,
TypeScript, Vite, Tailwind CSS and Framer Motion. The player picks one of two
doors each round and tries to survive twenty rounds while racking up points,
achievements and endings.

- Repository: https://github.com/devarasasank31/ThewrongDoor
- Local path: `ThewrongDoor/` (nested inside an unrelated working folder so that
  pre-existing work in that folder is never touched)
- Branch: `main`
- Remote: `origin` -> `https://github.com/devarasasank31/ThewrongDoor.git`

## Current phase

Complete - all planned features, tests, documentation and deployment config are
landed.

## Planned commit count

14

## Actual commit count

15 (14 feature/docs commits + this final status record)

## Commit hashes

| # | Hash | Message |
| --- | --- | --- |
| 1 | `3bd14a3` | chore: initialize React, TypeScript and Vite project |
| 2 | `2185ac8` | feat: add scenario, scoring and game state engines |
| 3 | `c400fdd` | feat: add design system and animated main menu |
| 4 | `a2b126b` | feat: add round HUD, scenario card and door selection screen |
| 5 | `2870f32` | feat: add outcome reveal, results screen and achievement toasts |
| 6 | `add7b8f` | fix: balance door outcomes and tighten difficulty pools |
| 7 | `3f5d634` | test: cover scenario, scoring, game, storage and share logic |
| 8 | `76c6380` | test: cover menu, door selection and sharing interactions |
| 9 | `fdee48c` | refactor: persist lifetime stats through useLocalStorage |
| 10 | `37ae4dd` | test: cover the full application flow |
| 11 | `c4ed013` | style: improve responsive layout and accessibility landmarks |
| 12 | `d5d2eef` | feat: add ambient corridor backdrop |
| 13 | `54bd661` | chore: add Vercel and GitHub Pages deployment config |
| 14 | `500c5a8` | docs: add README and finalise project status |
| 15 | _this commit_ | docs: record final verification results |

Every commit was pushed immediately and verified with `git ls-remote origin main`
against the local `HEAD`.

## Tests executed

- `npx vitest run` - **114 tests passing across 7 files**
  (`scenarioEngine`, `scoringEngine`, `gameEngine`, `storage`, `share`,
  `components`, `app`)
- `npm run lint` - clean (0 errors, 0 warnings)
- `npx tsc --noEmit` - clean
- `npm run build` - green (Vite production bundle, `base: './'`)

## Push verification

After every commit:

1. `git push origin main`
2. `git ls-remote origin main` - returned hash matched local `git rev-parse HEAD`
3. `git status --short` - working tree clean

## Completed features

- [x] Repository inspected (working folder is an unrelated multi-project repo with
      its own `master` branch and a different remote - preserved untouched)
- [x] Target GitHub repository verified as empty and reachable
- [x] Fresh `ThewrongDoor/` git repository initialised on `main` with `origin` set
- [x] React + TypeScript + Vite + Tailwind + ESLint + Prettier + Vitest scaffold
- [x] Domain types (`src/types/game.ts`)
- [x] 55 original scenarios + lucky/trap pools + secret scenario (`src/data/`)
- [x] Scenario / special-round engine with no-repeat history (`scenarioEngine.ts`)
- [x] Scoring engine: streaks, rarity, double-or-nothing, clamping (`scoringEngine.ts`)
- [x] Game state machine: lives, second chance, hint, endings, pause (`gameEngine.ts`)
- [x] 12 achievements with unlock toasts (`src/data/achievements.ts`)
- [x] Versioned, corruption-safe localStorage helpers (`src/utils/storage.ts`)
- [x] Share helper with honest Web Share / clipboard / legacy fallback (`src/utils/share.ts`)
- [x] Hooks: `useGame`, `useSound`, `useLocalStorage`
- [x] Design system + reusable UI components (`Button`, `Badge`, `Modal`, `Logo`, ...)
- [x] Animated main menu / landing page with how-to-play and credits modals
- [x] Round HUD, scenario card, two-door selection with keyboard controls
- [x] Outcome reveal + category results + pause overlay
- [x] Game over / results screen with lifetime stats and sharing
- [x] Ambient corridor backdrop (decorative, reduced-motion aware)
- [x] Accessibility pass: landmarks, focus management, `aria-keyshortcuts`, live regions
- [x] Responsive layout pass for small screens
- [x] Automated test suite (114 tests)
- [x] README with architecture, controls, scoring and deployment guides
- [x] Deployment config: `vercel.json` + GitHub Pages workflow

## Pending features

- [x] None. All planned items are complete.

## How to verify

```bash
cd ThewrongDoor
npm install
npm run lint
npm run test
npm run build
git fetch origin
git rev-list --left-right --count origin/main...main   # 0 0 = in sync
git log --oneline -20
```
