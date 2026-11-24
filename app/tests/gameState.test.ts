import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MemoryStore } from './memoryStore.ts';
import {
  applyGuess,
  emptyPlayerState,
  getLeaderboard,
  loadPlayerState,
} from '../src/server/core/gameState.ts';
import { consumeRateLimit } from '../src/server/core/rateLimit.ts';
import { secretForDate } from '../src/shared/secret.ts';
import {
  MAX_GUESSES,
  scoreForWin,
  type SymbolId,
} from '../src/shared/rules.ts';

const wrongGuess = (secret: SymbolId[]): SymbolId[] =>
  secret.includes('pearl')
    ? ['ruby', 'ruby', 'ruby', 'ruby']
    : ['pearl', 'pearl', 'pearl', 'pearl'];

test('integration: solves on the first try, records score and leaderboard', async () => {
  const store = new MemoryStore();
  const date = '2026-12-08';
  const outcome = await applyGuess(
    store,
    date,
    'u1',
    'alice',
    secretForDate(date)
  );

  assert.equal(outcome.solved, true);
  assert.equal(outcome.attempts, 1);
  assert.equal(outcome.score, scoreForWin(1));
  assert.equal(outcome.streak, 1);
  assert.deepEqual(await getLeaderboard(store, date), [
    {
      rank: 1,
      username: 'alice',
      score: scoreForWin(1),
      attempts: 1,
    },
  ]);
});

test('integration: consecutive days continue the streak', async () => {
  const store = new MemoryStore();
  await applyGuess(
    store,
    '2026-12-08',
    'u1',
    'alice',
    secretForDate('2026-12-08')
  );
  const outcome = await applyGuess(
    store,
    '2026-12-09',
    'u1',
    'alice',
    secretForDate('2026-12-09')
  );
  assert.equal(outcome.streak, 2);
});

test('integration: a missed day resets the streak', async () => {
  const store = new MemoryStore();
  await applyGuess(
    store,
    '2026-12-08',
    'u1',
    'alice',
    secretForDate('2026-12-08')
  );
  const outcome = await applyGuess(
    store,
    '2026-12-10',
    'u1',
    'alice',
    secretForDate('2026-12-10')
  );
  assert.equal(outcome.streak, 1);
});

test('integration: wrong guesses consume attempts and reveal the answer', async () => {
  const store = new MemoryStore();
  const date = '2026-12-08';
  const secret = secretForDate(date);
  const wrong = wrongGuess(secret);

  let last: Awaited<ReturnType<typeof applyGuess>> | undefined;
  for (let i = 0; i < MAX_GUESSES; i += 1) {
    last = await applyGuess(store, date, 'u1', 'alice', wrong);
  }

  assert.ok(last);
  assert.equal(last.solved, false);
  assert.equal(last.attempts, MAX_GUESSES);
  assert.deepEqual(last.answer, secret);
  assert.equal(last.score, 0);
});

test('integration: a solved game cannot be replayed', async () => {
  const store = new MemoryStore();
  const date = '2026-12-08';
  await applyGuess(store, date, 'u1', 'alice', secretForDate(date));
  await assert.rejects(() =>
    applyGuess(store, date, 'u1', 'alice', secretForDate(date))
  );
});

test('integration: rate limiting allows the limit and blocks the next request', async () => {
  const store = new MemoryStore();
  for (let i = 0; i < 20; i += 1) {
    const result = await consumeRateLimit(store, 'rate:u1');
    assert.equal(result.allowed, true);
  }
  const blocked = await consumeRateLimit(store, 'rate:u1');
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
});

test('integration: corrupt player state is ignored', async () => {
  const store = new MemoryStore();
  const date = '2026-12-08';
  await store.hSet(`rune-vault:${date}:players`, { u1: 'not-json' });
  assert.deepEqual(await loadPlayerState(store, date, 'u1'), emptyPlayerState(date));
});

test('integration: rate limiting is independent per key', async () => {
  const store = new MemoryStore();
  const first = await consumeRateLimit(store, 'rate:u1');
  const second = await consumeRateLimit(store, 'rate:u2');
  assert.equal(first.remaining, 19);
  assert.equal(second.remaining, 19);
});
