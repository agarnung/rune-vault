# Rune Vault — Devpost submission pack

> **Deadline: 8-dic-2026, 18:00 PST (9-dic-2026, 03:00 CET).**
> App: [`app/`](app/). Devpost: <https://redditgameofday2026.devpost.com/>

## Title

**Rune Vault — a daily deduction game built natively inside Reddit**

## Elevator pitch

Rune Vault opens a new four-rune vault every day. Eight tries, instant
green/amber feedback, a daily streak and a subreddit leaderboard. Everyone in the
community gets the same code, so the comments become the day's shared puzzle.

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
| 0:00–0:08 | Problem: daily games lose players at links and signups. |
| 0:08–0:18 | Inline post in the feed; tap **Open today's vault**. |
| 0:18–0:32 | One full guess: palette, green/amber feedback, undo. |
| 0:32–0:42 | Solve it; show score, streak and the answer. |
| 0:42–0:50 | Post the spoiler-free result; show the leaderboard. |
| 0:50–0:57 | Daily seed, Redis state and server-side answer. |
| 0:57–1:00 | Moderator menu creates the next post; closing shot. |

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

## Links to fill before submitting

- Devvit app: `https://developers.reddit.com/apps/rune-vault`
- Demo subreddit: `https://www.reddit.com/r/<subreddit>/`
- Demo post: `https://www.reddit.com/r/<subreddit>/comments/<post-id>`
- Public video: `https://youtu.be/<id>`
- Optional public repo: `https://github.com/agarnung/rune-vault`

## Pre-submit checklist

- [ ] `npm run test:unit` (12/12) and `npm run test:types` pass.
- [ ] `npm run build` produces `dist/client` and `dist/server`.
- [ ] `npm run login` and `npm run deploy` succeed.
- [ ] App installed on the demo subreddit and post created.
- [ ] Inline splash and expanded game both render.
- [ ] Guess, win, loss, streak, leaderboard and share comment verified.
- [ ] Video uploaded as public/unlisted on YouTube.
- [ ] Devpost form completed before **8-dic-2026 18:00 PST**.
