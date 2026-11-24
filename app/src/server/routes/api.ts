import { Hono, type Context } from 'hono';
import { context, reddit } from '@devvit/web/server';
import { telemetry } from '@devvit/analytics/server/reddit';
import type {
  ErrorResponse,
  GuessRequest,
  GuessResponse,
  InitResponse,
  LeaderboardResponse,
  ShareRequest,
  ShareResponse,
} from '../../shared/api';
import {
  CODE_LENGTH,
  MAX_GUESSES,
  SYMBOLS,
  puzzleNumberFor,
  shareText,
  todayKey,
} from '../../shared/rules';
import { normalizeGuess, secretForDate } from '../../shared/secret';
import {
  applyGuess,
  getLeaderboard,
  getStreak,
  loadPlayerState,
} from '../core/gameState';
import { redisStore } from '../core/store';
import { RATE_LIMIT, RATE_WINDOW_SECONDS, consumeRateLimit } from '../core/rateLimit';

export const api = new Hono();

const telemetryError = (message: string) => ({
  receipt: { status: 'JOURNEY_RECEIPT_INVALID', message },
});

api.post('/telemetry/journey/start', async (c) => {
  try {
    return c.json(await telemetry.startJourney());
  } catch (err) {
    return c.json(telemetryError(err instanceof Error ? err.message : 'start failed'));
  }
});

api.post('/telemetry/journey/progress', async (c) => {
  const body = await c.req
    .json<{ journeyId?: string; progress?: number; action?: string; actionDetails?: string }>()
    .catch(() => null);
  if (!body?.journeyId || typeof body.progress !== 'number') {
    return c.json(telemetryError('invalid progress payload'));
  }
  try {
    return c.json(
      await telemetry.journeyProgress({
        journeyId: body.journeyId,
        progress: body.progress,
        ...(body.action ? { action: body.action } : {}),
        ...(body.actionDetails ? { actionDetails: body.actionDetails } : {}),
      })
    );
  } catch (err) {
    return c.json(telemetryError(err instanceof Error ? err.message : 'progress failed'));
  }
});

api.post('/telemetry/journey/interaction', async (c) => {
  const body = await c.req
    .json<{ journeyId?: string; action?: string; actionDetails?: string }>()
    .catch(() => null);
  if (!body?.journeyId || !body.action) {
    return c.json(telemetryError('invalid interaction payload'));
  }
  try {
    return c.json(
      await telemetry.journeyInteraction({
        journeyId: body.journeyId,
        action: body.action,
        actionDetails: body.actionDetails ?? '',
      })
    );
  } catch (err) {
    return c.json(telemetryError(err instanceof Error ? err.message : 'interaction failed'));
  }
});

api.post('/telemetry/journey/end', async (c) => {
  const body = await c.req
    .json<{ journeyId?: string; complete?: boolean; game?: { win: boolean; score: number } }>()
    .catch(() => null);
  if (!body?.journeyId) {
    return c.json(telemetryError('invalid end payload'));
  }
  try {
    return c.json(
      await telemetry.endJourney({
        journeyId: body.journeyId,
        complete: body.complete ?? true,
        ...(body.game ? { game: body.game } : {}),
      })
    );
  } catch (err) {
    return c.json(telemetryError(err instanceof Error ? err.message : 'end failed'));
  }
});

api.post('/telemetry/journey/app-ready', async (c) => {
  try {
    return c.json(await telemetry.appReady());
  } catch (err) {
    return c.json(telemetryError(err instanceof Error ? err.message : 'app-ready failed'));
  }
});

const error = (c: Context, message: string) =>
  c.json<ErrorResponse>({ status: 'error', message }, 400);

const playerId = (): string | undefined =>
  context.userId ?? context.loid ?? context.username;

const displayName = (id: string): string =>
  context.username ?? `guest-${id.slice(-4)}`;

api.get('/init', async (c) => {
  const { postId } = context;
  const id = playerId();
  if (!postId) {
    return error(c, 'postId is required but missing from context');
  }
  if (!id) {
    return error(c, 'could not identify the current player');
  }

  const date = todayKey();
  const state = await loadPlayerState(redisStore, date, id);
  const [streak, leaderboard] = await Promise.all([
    getStreak(redisStore, id),
    getLeaderboard(redisStore, date),
  ]);
  const finished = state.solved || state.guesses.length >= MAX_GUESSES;

  return c.json<InitResponse>({
    type: 'init',
    date,
    puzzleNumber: puzzleNumberFor(date),
    username: displayName(id),
    length: CODE_LENGTH,
    symbols: [...SYMBOLS],
    maxGuesses: MAX_GUESSES,
    guesses: state.guesses,
    solved: state.solved,
    score: state.score,
    streak,
    leaderboard,
    ...(finished ? { answer: secretForDate(date) } : {}),
  });
});

api.post('/guess', async (c) => {
  const { postId } = context;
  const id = playerId();
  if (!postId) {
    return error(c, 'postId is required but missing from context');
  }
  if (!id) {
    return error(c, 'could not identify the current player');
  }

  const body = await c.req.json<GuessRequest>().catch(() => null);
  const guess = normalizeGuess(body?.guess);
  if (!guess) {
    return error(c, `guess must be ${CODE_LENGTH} valid runes`);
  }

  const limit = await consumeRateLimit(
    redisStore,
    `rune-vault:${id}:rate`,
    RATE_LIMIT,
    RATE_WINDOW_SECONDS
  );
  if (!limit.allowed) {
    return error(c, 'too many requests, try again in a minute');
  }

  try {
    const outcome = await applyGuess(
      redisStore,
      todayKey(),
      id,
      displayName(id),
      guess
    );
    return c.json<GuessResponse>({
      type: 'guess',
      exact: outcome.exact,
      partial: outcome.partial,
      solved: outcome.solved,
      attempts: outcome.attempts,
      score: outcome.score,
      streak: outcome.streak,
      ...(outcome.answer ? { answer: outcome.answer } : {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'guess failed';
    return error(c, message);
  }
});

api.get('/leaderboard', async (c) => {
  const entries = await getLeaderboard(redisStore, todayKey());
  return c.json<LeaderboardResponse>({ type: 'leaderboard', entries });
});

api.post('/share', async (c) => {
  const { postId } = context;
  const id = playerId();
  if (!postId) {
    return error(c, 'postId is required but missing from context');
  }
  if (!id) {
    return error(c, 'could not identify the current player');
  }

  const body = await c.req.json<ShareRequest>().catch(() => null);
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > 1800) {
    return error(c, 'share text is missing or too long');
  }

  const date = todayKey();
  const state = await loadPlayerState(redisStore, date, id);
  const expected = shareText(
    puzzleNumberFor(date),
    state.guesses.length,
    state.solved,
    state.guesses
  );
  if (text !== expected) {
    return error(c, 'share text does not match today result');
  }

  try {
    await reddit.submitComment({ id: postId, text, runAs: 'APP' });
    return c.json<ShareResponse>({
      type: 'share',
      shared: true,
      message: 'Result posted as a comment',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'comment failed';
    return c.json<ShareResponse>({
      type: 'share',
      shared: false,
      message,
    });
  }
});
