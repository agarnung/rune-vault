import type { GameStore } from './store';
import type { GuessRecord, LeaderboardEntry } from '../../shared/api';
import {
  MAX_GUESSES,
  previousDateKey,
  scoreForWin,
  type SymbolId,
} from '../../shared/rules';
import { scoreGuess, secretForDate } from '../../shared/secret';

export type PlayerState = {
  date: string;
  guesses: GuessRecord[];
  solved: boolean;
  score: number;
};

export const emptyPlayerState = (date: string): PlayerState => ({
  date,
  guesses: [],
  solved: false,
  score: 0,
});

const dayPlayersKey = (date: string): string => `rune-vault:${date}:players`;
const dayAttemptsKey = (date: string): string => `rune-vault:${date}:attempts`;
const dayLeaderboardKey = (date: string): string => `rune-vault:${date}:leaderboard`;
const streakKey = (userId: string): string => `rune-vault:${userId}:streak`;
const lastWinKey = (userId: string): string => `rune-vault:${userId}:last-win`;

// Daily keys are only useful around the puzzle date; expire them so the
// installation does not accumulate years of hashes and sorted sets.
const DAY_TTL_SECONDS = 60 * 60 * 24 * 45;

export const loadPlayerState = async (
  store: GameStore,
  date: string,
  userId: string
): Promise<PlayerState> => {
  const raw = await store.hGet(dayPlayersKey(date), userId);
  if (!raw) {
    return emptyPlayerState(date);
  }
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return {
      date,
      guesses: Array.isArray(parsed.guesses) ? parsed.guesses : [],
      solved: parsed.solved === true,
      score: typeof parsed.score === 'number' ? parsed.score : 0,
    };
  } catch {
    return emptyPlayerState(date);
  }
};

export const savePlayerState = async (
  store: GameStore,
  date: string,
  userId: string,
  state: PlayerState
): Promise<void> => {
  await store.hSet(dayPlayersKey(date), { [userId]: JSON.stringify(state) });
  await store.expire(dayPlayersKey(date), DAY_TTL_SECONDS);
};

export const getStreak = async (
  store: GameStore,
  userId: string
): Promise<number> => {
  const raw = await store.get(streakKey(userId));
  const value = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(value) ? value : 0;
};

export const recordWin = async (
  store: GameStore,
  date: string,
  userId: string
): Promise<number> => {
  const [lastWin, streakRaw] = await Promise.all([
    store.get(lastWinKey(userId)),
    store.get(streakKey(userId)),
  ]);
  const current = streakRaw ? Number.parseInt(streakRaw, 10) : 0;
  const next =
    lastWin === previousDateKey(date) && Number.isFinite(current)
      ? current + 1
      : 1;
  await store.mSet({
    [streakKey(userId)]: String(next),
    [lastWinKey(userId)]: date,
  });
  return next;
};

export const recordLeaderboard = async (
  store: GameStore,
  date: string,
  username: string,
  score: number,
  attempts: number
): Promise<void> => {
  await Promise.all([
    store.zAdd(dayLeaderboardKey(date), { member: username, score }),
    store.hSet(dayAttemptsKey(date), { [username]: String(attempts) }),
    store.expire(dayLeaderboardKey(date), DAY_TTL_SECONDS),
    store.expire(dayAttemptsKey(date), DAY_TTL_SECONDS),
  ]);
};

export const getLeaderboard = async (
  store: GameStore,
  date: string
): Promise<LeaderboardEntry[]> => {
  const [top, attempts] = await Promise.all([
    store.zRange(dayLeaderboardKey(date), 0, 9, {
      by: 'rank',
      reverse: true,
    }),
    store.hGetAll(dayAttemptsKey(date)),
  ]);
  return top.map((entry, index) => ({
    rank: index + 1,
    username: entry.member,
    score: entry.score,
    attempts: Number.parseInt(attempts[entry.member] ?? '0', 10) || 0,
  }));
};

export type GuessOutcome = {
  exact: number;
  partial: number;
  solved: boolean;
  attempts: number;
  score: number;
  answer?: SymbolId[];
  streak: number;
};

export const applyGuess = async (
  store: GameStore,
  date: string,
  userId: string,
  username: string,
  guess: SymbolId[]
): Promise<GuessOutcome> => {
  const state = await loadPlayerState(store, date, userId);
  if (state.solved) {
    throw new Error('today already solved');
  }
  if (state.guesses.length >= MAX_GUESSES) {
    throw new Error('no attempts left today');
  }

  const secret = secretForDate(date);
  const feedback = scoreGuess(secret, guess);
  state.guesses.push({ guess, ...feedback });

  const solved = feedback.exact === guess.length;
  let streak = await getStreak(store, userId);

  if (solved) {
    state.solved = true;
    state.score = scoreForWin(state.guesses.length);
    streak = await recordWin(store, date, userId);
    await recordLeaderboard(store, date, username, state.score, state.guesses.length);
  }

  await savePlayerState(store, date, userId, state);

  const finished = solved || state.guesses.length >= MAX_GUESSES;
  return {
    exact: feedback.exact,
    partial: feedback.partial,
    solved,
    attempts: state.guesses.length,
    score: state.score,
    streak,
    ...(finished ? { answer: secret } : {}),
  };
};
