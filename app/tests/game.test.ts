import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CODE_LENGTH,
  MAX_GUESSES,
  SYMBOLS,
  previousDateKey,
  puzzleNumberFor,
  scoreForWin,
  shareText,
  todayKey,
  type SymbolId,
} from '../src/shared/rules.ts';
import {
  normalizeGuess,
  scoreGuess,
  secretForDate,
} from '../src/shared/secret.ts';

test('secret is deterministic for a date', () => {
  const first = secretForDate('2026-12-08');
  const second = secretForDate('2026-12-08');
  assert.deepEqual(first, second);
  assert.equal(first.length, CODE_LENGTH);
});

test('secret uses only known symbols and no duplicates', () => {
  for (let day = 1; day <= 60; day += 1) {
    const date = `2026-12-${String(day).padStart(2, '0')}`;
    const secret = secretForDate(date);
    assert.equal(new Set(secret).size, CODE_LENGTH);
    for (const symbol of secret) {
      assert.ok(SYMBOLS.includes(symbol));
    }
  }
});

test('different dates produce different secrets', () => {
  const a = secretForDate('2026-12-08');
  const b = secretForDate('2026-12-09');
  assert.notDeepEqual(a, b);
});

test('perfect guess scores all exact', () => {
  const secret = secretForDate('2026-12-08');
  assert.deepEqual(scoreGuess(secret, secret), {
    exact: CODE_LENGTH,
    partial: 0,
  });
});

test('partial matches ignore already matched positions', () => {
  const secret: SymbolId[] = ['ruby', 'sapphire', 'emerald', 'topaz'];
  assert.deepEqual(scoreGuess(secret, ['sapphire', 'ruby', 'topaz', 'emerald']), {
    exact: 0,
    partial: 4,
  });
  assert.deepEqual(scoreGuess(secret, ['ruby', 'ruby', 'ruby', 'ruby']), {
    exact: 1,
    partial: 0,
  });
});

test('duplicate guesses do not over-count partials', () => {
  const secret: SymbolId[] = ['ruby', 'sapphire', 'emerald', 'topaz'];
  assert.deepEqual(scoreGuess(secret, ['pearl', 'pearl', 'pearl', 'ruby']), {
    exact: 0,
    partial: 1,
  });
});

test('scoreGuess rejects different lengths', () => {
  assert.throws(() => scoreGuess(['ruby'], ['ruby', 'ruby']));
});

test('normalizeGuess accepts valid codes and rejects invalid input', () => {
  assert.deepEqual(normalizeGuess(['ruby', 'pearl', 'topaz', 'emerald']), [
    'ruby',
    'pearl',
    'topaz',
    'emerald',
  ]);
  assert.equal(normalizeGuess(['ruby', 'pearl', 'topaz']), null);
  assert.equal(normalizeGuess(['ruby', 'pearl', 'topaz', 'nope']), null);
  assert.equal(normalizeGuess('ruby'), null);
});

test('score decreases with more attempts and never drops below the floor', () => {
  assert.equal(scoreForWin(1), 1000);
  assert.equal(scoreForWin(MAX_GUESSES), 125);
  assert.ok(scoreForWin(2) < scoreForWin(1));
  assert.ok(scoreForWin(99) > 0);
});

test('puzzle number and previous date are consistent', () => {
  assert.equal(puzzleNumberFor('2026-01-01'), 1);
  assert.equal(puzzleNumberFor('2026-01-02'), 2);
  assert.equal(previousDateKey('2026-03-01'), '2026-02-28');
  assert.equal(previousDateKey('2026-01-01'), '2025-12-31');
});

test('todayKey returns an ISO date', () => {
  assert.equal(todayKey(new Date('2026-12-08T23:59:00Z')), '2026-12-08');
});

test('share text is spoiler-free and includes the score', () => {
  const text = shareText(12, 3, true, [
    { exact: 1, partial: 2 },
    { exact: 2, partial: 1 },
    { exact: 4, partial: 0 },
  ]);
  assert.match(text, /Rune Vault #12 3\/8/);
  assert.match(text, /🟩🟨🟨⬛/);
  assert.ok(!text.includes('ruby'));
  assert.ok(!text.includes('sapphire'));
});
