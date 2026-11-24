# AGENTS.md — Rune Vault

You are working on a Devvit Web application that runs inside a Reddit custom post.

## Tech stack

- **Client**: React 19, Tailwind CSS 4, Vite.
- **Server**: Node.js serverless environment (Devvit), Hono.
- **Storage**: Devvit Redis (`@devvit/web/server`).
- **Reddit API**: `reddit.submitComment` for the share action.
- **Shared**: pure TypeScript rules engine, no Devvit or React imports.

## Layout

- `/src/server`: backend. `routes/api.ts` exposes `/api/init`, `/api/guess`,
  `/api/leaderboard`, `/api/share`; `core/gameState.ts` owns Redis state.
- `/src/client`: webview. `splash.html`/`splash.tsx` is the inline view;
  `game.html`/`game.tsx` is the expanded game.
- `/src/shared`: rules and types shared by client and server.
- `/tests`: `node:test` unit tests for the shared rules engine.

## Rules

- The answer must never leave the server before the game is finished.
- The daily secret is derived from the UTC date, never stored per user.
- Use `navigateTo` and `requestExpandedMode` from `@devvit/web/client`;
  never `window.location`.
- Use `showToast` from `@devvit/web/client`; never `window.alert`.
- Never use `@devvit/public-api` or blocks: this is a Devvit Web project.
- New endpoints under `/internal/` need a matching entry in `devvit.json`.

## Commands

- `npm run test:unit` — pure game logic tests (`tsx --test`).
- `npm run test:types` — `tsc --build`.
- `npm run lint` — ESLint.
- `npm run build` — Vite client + server bundle.
- `npm run dev` — `devvit playtest`.
- `npm run deploy` — typecheck + lint + `devvit upload`.

Docs: https://developers.reddit.com/docs
