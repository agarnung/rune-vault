# Rune Vault — a daily deduction game for Reddit

Rune Vault is a Devvit Web game that opens a new four-rune vault every day.
Players get eight tries to crack the code. Feedback is instant: green means the
rune is in the right slot, amber means the rune belongs somewhere else. The code
is derived deterministically from the UTC date, so every player in the subreddit
gets the same puzzle. Solve it to build a streak, climb the daily leaderboard and
post a spoiler-free result as a comment.

Built for **Reddit's Game of the Day Hackathon** (Best Daily Game / Best Ported
Daily Game).

## Screenshots

| Code mode | Bongard Classic |
| --- | --- |
| ![Rune Vault code mode](assets/screenshots/rune-vault-code.png) | ![Bongard Classic](assets/screenshots/bongard-classic.png) |

| Bongard Complete | Bongard Position |
| --- | --- |
| ![Bongard Complete](assets/screenshots/bongard-complete.png) | ![Bongard Position](assets/screenshots/bongard-position.png) |

## Why it is a good fit

- **Daily**: the vault is generated from the date with a seeded PRNG, so it changes
  every day and is identical for everyone.
- **Bite-sized**: one code, eight guesses, a 30-second session.
- **Replayable**: streaks and a per-day leaderboard bring players back tomorrow.
- **Reddit-native**: it runs inside a custom post, stores state in Redis, posts the
  result through the Reddit API, uses a moderator menu action to create posts and
  emits Devvit Journeys telemetry for the session lifecycle.
- **Audited client bundle**: `npm run build` runs `scripts/check-bundle.mjs` and
  fails if the server-only daily generator ever leaks into the client.
- **No external services**: the puzzle is generated locally, so the game has no API
  keys, no network dependencies and no cold-start latency.

## How to play

1. Four slots, six runes: Ruby, Sapphire, Emerald, Topaz, Amethyst and Pearl.
2. Pick four runes and press **Open vault**.
3. Green = right rune, right slot. Amber = right rune, wrong slot.
4. Runes never repeat in the code.
5. Crack it in eight tries or fewer. Fewer tries means a higher score.

Keyboard shortcuts: `1`–`6` pick a rune, `Backspace` undoes, `Enter` submits,
`Escape` clears the row.

## Architecture

```
src/
  client/           React 19 + Tailwind 4 webview (splash + game)
  server/           Hono server on Devvit Web
    core/           post creation and Redis game state
    routes/         /api, /internal/menu, /internal/triggers
  shared/           pure game logic + types shared by client and server
tests/              node:test unit tests for the pure game logic
```

- **`src/shared/rules.ts`** — client-safe constants, symbols, scoring and share
  text. **`src/shared/secret.ts`** — server-only daily secret and guess scoring.
  Keeping the secret out of `rules.ts` means the client bundle never contains the
  daily generator; both modules are pure and unit-testable.
- **`src/server/core/gameState.ts`** — Redis persistence. Per-day player state
  lives in a hash, the daily leaderboard in a sorted set, and streaks in per-user
  keys. Wins update the streak and the leaderboard.
- **`src/server/routes/api.ts`** — `GET /api/init`, `POST /api/guess`,
  `GET /api/leaderboard` and `POST /api/share`. The answer is only returned when
  the game is over, so the client cannot peek at it.
- **`src/client`** — the inline splash and the expanded game, both React and
  Tailwind. The game supports touch and keyboard input.

## Commands

Requires Node 22+ and a Reddit account connected to Reddit developers.

```bash
npm install
npm run test:unit     # pure game logic tests (node:test via tsx)
npm run test:types    # tsc project build
npm run lint
npm run build         # vite client + server bundle
npm run login         # devvit login
npm run dev           # devvit playtest (creates a dev subreddit + post)
npm run deploy        # typecheck + lint + devvit upload
```

## Deploy and install

1. `npm run login`
2. `npm run deploy`
3. Install the app on a test subreddit:
   `npx devvit install <subreddit> rune-vault`
4. Use the moderator menu **Create today's vault** to create a post, or run
   `npm run dev` to get a playtest post automatically.

Redis and Reddit API permissions are declared in `devvit.json`
(`permissions.redis` and `permissions.reddit.asUser: ["SUBMIT_COMMENT"]`).

## Data model

- `rune-vault:<date>:players` — hash `userId -> { guesses, solved, score }`
- `rune-vault:<date>:leaderboard` — sorted set `username -> score`
- `rune-vault:<date>:attempts` — hash `username -> attempts`
- `rune-vault:<userId>:streak` — current streak
- `rune-vault:<userId>:last-win` — last solved date, used to continue streaks

## Honest limitations

- The leaderboard is per subreddit installation, which is the correct scope for
  a community game. It is not a global cross-subreddit leaderboard.
- Logged-out players are keyed by their LOID, so they can play, but they cannot
  appear on the username leaderboard until they sign in.
- The Reddit comment is posted by the app account (`runAs: 'APP'`), so the result
  appears in the post's comment thread without impersonating the player.
- The app does not publish itself; it is submitted as a private/unlisted app for the
  hackathon, as the rules allow.

## Attribution

The project starts from Reddit's official `devvit-template-react` (BSD-3-Clause).
The template's license and copyright notice are kept in [`LICENSE`](LICENSE).
