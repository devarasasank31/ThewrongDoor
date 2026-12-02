# THE WRONG DOOR

> *Two doors. One is fine. The other is a conversation with a lawyer.*
> A darkly funny, choice-based survival game that runs entirely in your browser.

**Live game:** https://devarasasank31.github.io/ThewrongDoor/
**Source:** https://github.com/devarasasank31/ThewrongDoor

---

## The premise

Every round the corridor offers you **two doors**. Behind each is an absurd
situation — a suspiciously friendly raccoon, a meeting that could have been an
email, a vending machine that wants a blood oath. You pick one, the door swings
open, and the consequences hit your score, your streak and your **three lives**.

Survive **twenty rounds** and you are crowned champion. Lose all three lives and
the corridor keeps you. Somewhere in the pool is a door that was never supposed
to exist — find it and the run ends early with the **secret ending**.

There are **55 hand-written scenarios**, no scenario is ever dealt twice in a
row, and no door position is statistically safer than the other.

---

## Gameplay

| Control | Action |
| --- | --- |
| `←` / `A`-style left arrow | Choose the left door |
| `→` | Choose the right door |
| `Enter` | Continue after an outcome is revealed |
| `Escape` | Pause / resume (or close a dialog) |
| Mouse / touch | Everything is clickable too |

### Scoring

- **Base points** from the outcome, plus a **survival bonus** for good news.
- **Streak bonus** for consecutive good picks (capped, so it can't run away).
- **Rarity bonus** — the rarer the outcome, the fatter the payout.
- **Double-or-nothing** rounds multiply the *whole* delta, wins and losses alike.
- The score never drops below `0` and never exceeds the cap.

### Lives

- Disasters cost a life; lucky escapes can restore one (never above three).
- Your **one-time second chance** silently absorbs a lethal hit — once.
- Your **one-time hint** reads the corridor for you and points at the clearly
  better door — once per run.

### Special rounds

Starting round three, any round can turn special:

| Special | What changes |
| --- | --- |
| 🍀 **Lucky** | Guarantees at least one genuinely good door |
| 🪤 **Trap** | Guarantees at least one disaster lurking |
| ❓ **Mystery** | One door's outcome is hidden until you commit |
| 🎰 **Double-or-nothing** | All score changes are doubled |

### Endings

- **Eliminated** — three lives gone.
- **Champion** — all twenty rounds survived.
- **The Real Door** — the hidden legendary scenario, found by luck alone.

---

## Features

- **55 original scenarios** + dedicated lucky and trap outcome pools
- **Difficulty that ramps**: easy pool early, hard-only pool by the deep end
- **12 achievements** with unlock toasts (survival, streaks, risk, secrets…)
- **Lifetime stats** in versioned `localStorage` — best score, total doors,
  outcome breakdown, achievement list — with corruption-safe parsing
- **Honest sharing**: Web Share API → clipboard → legacy copy, and it only ever
  claims success when something actually worked
- **Sound** built from Web Audio oscillators, **muted by default**
- **Reduced motion** honoured throughout (Framer Motion + CSS)
- **Accessibility**: labelled landmarks, focus management between views,
  arrow-key shortcuts announced via `aria-keyshortcuts`, live regions for
  outcomes and toasts
- **Ambient corridor backdrop** — drifting motes and a vignette, purely
  decorative and hidden from assistive tech

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 18 + TypeScript (strict) |
| Build | Vite 5 (`base: './'`, so any static host works) |
| Styling | Tailwind CSS 3.4 with a custom theme (system fonts only) |
| Animation | Framer Motion |
| Icons | lucide-react |
| Tests | Vitest + Testing Library + jsdom |
| Lint / format | ESLint 9 (flat config) + Prettier |

**No backend, no API keys, no external services.** Everything — including the
sound effects — is generated locally.

---

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

### Commands

```bash
npm run lint       # eslint .
npm run test       # vitest run
npm run test:watch # vitest in watch mode
npm run build      # tsc --noEmit && vite build  ->  dist/
npm run preview    # serve the production build
npm run format     # prettier --write .
```

All three gates — `lint`, `test`, `build` — are green, and the deploy workflow
re-runs them on every push.

---

## Architecture

The game logic is deliberately split away from React so it can be tested as
plain functions with an **injectable RNG** (every engine takes an optional
`rng`, which is why the tests can be deterministic).

```
src/
├── data/          scenarios, lucky/trap pools, secret scenario, achievements
├── engine/        pure game logic — no React imports
│   ├── scenarioEngine.ts   pool selection, no-repeat history, difficulty
│   │                       tiers, special-round rolls, hint copy
│   ├── scoringEngine.ts    deltas, streaks, rarity, multipliers, clamping
│   └── gameEngine.ts       the state machine: startRun → chooseDoor →
│                           continueRun → endings, achievements, pause lock
├── hooks/         useGame (binds engine to React), useSound, useLocalStorage
├── components/    Door, ScenarioCard, OutcomeCard, GameHeader, MainMenu,
│                  GameOver, PauseOverlay, AchievementToast, AmbientBackground, UI/
├── pages/         HomePage, GamePage, ResultsPage
├── utils/         storage (versioned + sanitised), share (fallback chain)
└── tests/         114 tests across engines, utils and full app flows
```

### Notable decisions

- **Single-view state machine, no router.** The whole game is three views
  (`home → game → results`) driven by one `view` state, so transitions can be
  animated and focus-managed in one place.
- **Door balance is enforced, not hoped for.** Scenarios are authored with the
  punchier outcome on the left for readability, then a deterministic
  `balance()` pass mirrors every odd-indexed entry, so the good door lands on
  either side about half the time.
- **Persistence sanitises on read *and* write.** `sanitizeStats` coerces
  hostile/corrupt payloads into a valid shape instead of throwing, and the
  schema is versioned for future migrations.
- **Sound is synthesised, not shipped.** Each cue is a short oscillator
  envelope, so there are zero audio assets and zero network requests.

---

## Deployment

The build is a static bundle, so any static host works:

### Vercel

`vercel.json` is already committed (SPA fallback, immutable asset caching,
security headers):

```bash
npm i -g vercel
vercel --prod
```

### GitHub Pages

`.github/workflows/deploy.yml` lints, tests, builds and publishes `dist/` on
every push to `main`. GitHub Pages is enabled with **Settings → Pages → Source:
GitHub Actions**, and the game goes live at
`https://devarasasank31.github.io/ThewrongDoor/`.

### Anywhere else

```bash
npm run build
# upload the dist/ folder
```

Because Vite is configured with `base: './'`, the bundle works from a
sub-path without any rewrite rules.

---

## Tests

**114 tests across 7 files** covering:

- scenario content shape, side balance and no-repeat selection
- difficulty progression and per-tier pools
- special-round guarantees (lucky always good, trap always has a disaster)
- score maths: survival, streaks, rarity, double-or-nothing, clamping
- life loss/restoration, second chance, selection lock, all three endings
- `localStorage` recovery from corrupt, hostile and non-object payloads
- Web Share → clipboard → legacy fallback reporting (never a false success)
- component and full-application flows: menu, doors, keyboard, pause, toasts

```bash
npm run test
```

---

## Project status

Complete: 15+ Conventional Commits pushed to
[`main`](https://github.com/devarasasank31/ThewrongDoor/commits/main), with
`lint`, `test` and `build` all green.

## License

MIT — do whatever you like with it, just don't blame us for the raccoon.
