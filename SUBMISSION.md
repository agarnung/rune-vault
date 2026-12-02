# Rune Vault — Devpost submission pack

> **Deadline: 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET).**
> App: [`app/`](app/). Devpost: <https://redditgameofday2026.devpost.com/>

## Title

**Rune Vault: Bongard + code-breaking daily games**

## Elevator pitch

Two daily deduction games inside Reddit: Bongard Vault and Code Vault. Find
the rule or crack the four-rune code, keep a streak, climb the leaderboard and
share a spoiler-free result.

## The problem

Daily games work best when they are one tap away. Most web games lose players at
the link, the signup or the app install. Reddit already has the audience, the
community and the comment thread; Rune Vault puts the game directly in the feed.

## The solution

- A **custom Devvit Web post** with an inline splash and an expanded React game.
- A **new deterministic code every day**, derived from the UTC date with a seeded
  PRNG, so every player gets the same puzzle.
- **Mastermind-style deduction** with four runes out of six, eight attempts, and
  exact/partial feedback.
- **Streaks and a daily leaderboard** persisted in Redis.
- **One-tap result sharing** as a spoiler-free comment through the Reddit API.
- A **moderator menu action** to create the day's post.

## How it works

1. The client calls `GET /api/init`, which returns the day's puzzle number,
   the player's previous guesses, streak and the top-10 leaderboard. The answer is
   never sent to the client while the game is in progress.
2. Each guess goes to `POST /api/guess`; the server scores it against the
   date-derived secret and stores the state in a Redis hash.
3. On a win the server computes the score, updates the streak, writes the daily
   sorted-set leaderboard and returns the answer.
4. `POST /api/share` validates the result text server-side and posts it as an
   app comment on the post.

## Tech stack

- **Devvit Web 0.15** — custom post, inline + expanded entrypoints.
- **React 19 + Tailwind CSS 4 + Vite** — client.
- **Hono** — server endpoints.
- **Redis** — per-day player state, streaks, sorted-set leaderboard.
- **Reddit API** — app comment for the share action.
- **TypeScript** — pure rules engine shared by client and server.

## Devvit / Reddit features used

- Custom post with an inline splash and an expanded game view.
- Redis for state, streaks and the leaderboard.
- Reddit API `submitComment` for the result.
- Moderator menu action to create a new post.
- `onAppInstall` trigger to create the first post.
- Deterministic daily seed so the whole community shares one puzzle.

## Categories and bonuses

- **Best Daily Game** — primary category: an original code-breaking daily game
  written from scratch for this hackathon.
- This is **not** the ported entry: the author's separate **Daily Riddler**
  submission is the port of `web-riddler`. The two games are deliberately
  different (code-breaking vs. semantic riddle) and are submitted separately.
- Devvit bonuses: daily loop, streaks, leaderboard, comments integration and
  Devvit Journeys telemetry (`appReady` / `start` / `progress` / `end`).
- Client bundle audit: `npm run build` fails if the server-only daily generator
  leaks into the client bundle.

## What the judges should try

1. Open the demo post and tap **Open today's vault**.
2. Submit a guess and check the green/amber feedback.
3. Solve the vault and press **Post result as a comment**.
4. Open the leaderboard and the next day's puzzle.

## Video script (<1 min — hard limit)

| Time | What to show |
|---|---|
| 0:00–0:07.5 | Problem: daily games lose players at links and signups; Rune Vault ships two modes. |
| 0:07.5–0:22.5 | **Bongard Vault** first: six figures left and right, Classic/Complete/Position, the rule, the answer and another pattern. |
| 0:22.5–0:35 | **Code Vault**: four runes, six colours, eight tries, green/amber feedback, score, streak and the answer. |
| 0:35–0:39.5 | Post the spoiler-free result as a comment and show the leaderboard. |
| 0:39.5–0:44.1 | Closing shot. |

## Submission rules we must respect

- **Multiple submissions are allowed**, but each one must be **unique and
  substantially different** from the entrant's other submissions, and a project can
  only win **one prize**. One polished entry is the safer strategy.
- The demo subreddit must be **public and have fewer than 200 members**, or the
  organiser app `dr-admin-approve` must be installed so admins can join.
- The submission needs the **app listing link**
  (`developers.reddit.com/apps/rune-vault`), a **detailed README.md in the app
  root**, and the **test subreddit + demo post** links.
- The video is optional, but if included it must be **under 1 minute**.
- All materials must be the entrant's original work or properly licensed; verify
  the riddle/asset provenance before reusing anything.

## Built during the hackathon

The game rules, Devvit app, server, client and tests were written during the
hackathon window (11-nov → 8-dic-2026). The project starts from Reddit's
official `devvit-template-react` (BSD-3-Clause); the template license and
copyright notice are kept in [`app/LICENSE`](app/LICENSE). The daily-puzzle concept
is an original code-breaking game. The author's separate **Daily Riddler** entry is
the port of `web-riddler`, so the two submissions are substantially different.

## Devpost project page

### Project name (47/60)

Rune Vault: Bongard + code-breaking daily games

### Elevator pitch (183/200)

Two daily deduction games inside Reddit: Bongard Vault and Code Vault. Find
the rule or crack the four-rune code, keep a streak, climb the leaderboard and
share a spoiler-free result.

### Built with (20/25)

```
devvit, devvit-web, reddit, typescript, react, react-19, tailwindcss, vite,
hono, redis, nodejs, daily-game, puzzle-game, bongard, mastermind,
game-development, web-game, accessibility, github, hackathon
```

### Try it out

- Devvit app listing: `https://developers.reddit.com/apps/rune-vault` (live)
- Demo subreddit: `https://www.reddit.com/r/RuneVaultDaily/`
- Demo post: `https://www.reddit.com/r/RuneVaultDaily/comments/1y9aikr/rune_vault_todays_puzzle/`
- Demo video: `https://youtu.be/<id>` (pending upload)
- Public repo: `https://github.com/agarnung/rune-vault` (pending)

### App listing assets

- `app/assets/promo/icon-512.png` — promotional icon (RU).
- `app/assets/promo/tile-560x256.png` — tile image.
- `app/assets/promo/featuring-1500x1000.png` — featuring/fallback image.
- `app/assets/promo/fallback-1500x1000.png` — fallback image.
- `app/assets/promo/featuring.mp4` — featuring video (MP4, 3:2, 1500×1000, 0:12.5).
- Display name: `Rune Vault`; description: `Two daily deduction games inside Reddit: Bongard Vault and Code Vault.`; category: Games/Puzzle; NSFW: No.
- Featuring description (35 max): `Two daily deduction games`; tile tagline (20 max): `Daily deduction`.

### Project media (3:2, up to 15 images)

Ready-to-upload 1620×1080 PNGs are in [`video-edit/media/`](video-edit/media/):

1. `01-title.png` — title card: two daily deduction games inside Reddit.
2. `02-bongard-classic.png` — Bongard Vault, Classic variant and result.
3. `03-bongard-complete.png` — Bongard Vault, Complete variant and result.
4. `04-bongard-position.png` — Bongard Vault, Position variant and result.
5. `05-code-game.png` — Code Vault: palette, runes and feedback.
6. `06-code-win.png` — Code Vault: score, streak and the answer.
7. `07-share-leaderboard.png` — spoiler-free comment and leaderboard.
8. `08-closing.png` — closing card: Bongard Vault + Code Vault.

### Project story

## Inspiration

Daily games work when they are one tap away. Most web games lose players at the
link, the signup or the app install. Reddit already has the audience, the community
and the comment thread, so we wanted a daily game that lives in the feed instead of
next to it.

Rune Vault started as one idea: a four-rune code-breaking vault. It grew into two
modes when we noticed that Bongard puzzles have the same daily rhythm: a small set
of figures, one hidden rule and a community comparing answers in the comments.

## What it does

Rune Vault is two daily deduction games inside a Devvit Web post:

- **Bongard Vault** — six figures on the left, six on the right. Find the rule and
  answer the challenge. Three variants (Classic, Complete, Position), 366 puzzles
  and an "Another pattern" button.
- **Code Vault** — four runes, six colours, eight tries. Green means the rune and
  the slot are right; amber means the rune belongs somewhere else. Score, streak
  and the answer.

Both modes share the daily loop: a deterministic puzzle derived from the UTC date,
per-player state in Redis, a daily streak, a subreddit leaderboard and a
spoiler-free result posted as a Reddit comment. A moderator menu action creates the
day's post.

## How we built it

- **Devvit Web 0.15** custom post with an inline splash and an expanded React game.
- **React 19 + Tailwind CSS 4 + Vite** for the client.
- **Hono** for `/api/init`, `/api/guess`, `/api/leaderboard` and `/api/share`.
- **Redis** for per-day player state, streaks and a sorted-set leaderboard with TTLs.
- **Reddit API** `submitComment` for the share action.
- **TypeScript** for a pure rules engine shared by client and server.
- A **Bongard generator** with 366 deterministic puzzles and three variants,
  covered by tests for determinism, rules, groups, holes, options and explanations.
- A **deterministic daily seed** from the UTC date, so every player in the
  subreddit gets the same puzzle.

The project starts from Reddit's official `devvit-template-react` (BSD-3-Clause);
the template licence is kept in `app/LICENSE`.

## Challenges we ran into

- Keeping the secret on the server until the game ends, while still sending enough
  state for the board, the streak and the leaderboard.
- Making the Bongard groups unambiguous: each group is balanced so a single
  accidental feature cannot be the rule.
- Keeping the daily seed stable across time zones and leap years, and making the
  same date produce the same puzzle for everyone.
- Shipping a small client bundle without leaking the server-only answer generator;
  `npm run build` now fails if the secret leaks into the client.
- Making the UI readable in a narrow Reddit webview, with keyboard input and
  `aria-live` regions for attempts and results.

## Accomplishments that we're proud of

- Two genuinely different daily modes in one app, both playable inside Reddit.
- 366 Bongard puzzles and 32 unit tests covering rules, state, corrupt state,
  rate limiting and independent keys.
- A clean `tsc --build`, Vite build and client bundle audit.
- A deterministic daily loop with streaks, a leaderboard and a spoiler-free comment,
  without any external API keys.
- A sub-minute demo that starts with Bongard and then shows the code-breaking mode.

## What we learned

- Devvit Web is a good fit for daily games: custom posts, Redis, the Reddit API
  and triggers cover the whole loop.
- A deterministic seed plus server-side answers is simpler and safer than a runtime
  model or a hosted dependency.
- Small, pure TypeScript modules are easier to test and to share between client and
  server.
- The hardest part of a daily game is not the rule; it is the first-run experience
  and the reason to come back tomorrow.

## What's next for Rune Vault: Bongard and code-breaking daily games

- Deploy the app and publish the demo subreddit.
- Add more Bongard variants, a daily archive and richer rule explanations.
- Localise the UI and the puzzle text.
- Add optional community features: weekly leaderboards, flair and streaks.

## Links to fill before submitting

- Devvit app: `https://developers.reddit.com/apps/rune-vault`
- Demo subreddit: `https://www.reddit.com/r/RuneVaultDaily/`
- Demo post: `https://www.reddit.com/r/RuneVaultDaily/comments/1y9aikr/rune_vault_todays_puzzle/`
- Public video: `https://youtu.be/FRp3jX_bKXA`
- Optional public repo: `https://github.com/agarnung/rune-vault`

## Additional info (judges/organizers)

- **Sponsor / Special Prizes:** déjalo en blanco o selecciona la categoría que corresponda; Rune Vault va a **Best Daily Game**.
- **Reddit username:** `aga0600`
- **developers.reddit.com app page:** `https://developers.reddit.com/apps/rune-vault`
- **Link to test post:** `https://www.reddit.com/r/RuneVaultDaily/comments/1y9aikr/rune_vault_todays_puzzle/`
- **Nominate a most helpful user:** opcional; déjalo en blanco si no tienes a nadie.
- **Is this submission a ported game?** **No**.
- **If this app is a port, link your original game:** `N/A`.

## Pre-submit checklist

- [x] `npm run test:unit` (32/32) and `npm run test:types` pass.
- [ ] `npm run build` produces `dist/client` and `dist/server`.
- [x] `npm run login` and `npm run deploy` succeed (app v0.0.1).
- [x] App installed on `r/RuneVaultDaily` (v0.0.1); the install trigger creates the first post.
- [x] Inline splash and expanded game both render.
- [x] Guess, win, loss, streak, leaderboard and share comment verified.
- [x] Demo real montada: `video-edit/rune-vault-demo.mp4` (0:44, 1920×1080, empieza por Bongard, UI real, voz y subtítulos aparte); versión 3:2 para la app listing en `app/assets/promo/featuring.mp4`.
- [x] Video uploaded as public/unlisted on YouTube: https://youtu.be/FRp3jX_bKXA
- [ ] Devpost form completed before **8-dic-2026 18:00 PST**.
