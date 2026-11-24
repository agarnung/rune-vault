import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BONGARD_COUNT,
  bongardForDate,
  bongardChallenge,
  bongardExplain,
  bongardForIndex,
  bongardIndexForDate,
  bongardKey,
  bongardMatches,
} from '../src/shared/bongard.ts';

test('the Bongard bank has exactly 366 puzzles', () => {
  assert.equal(BONGARD_COUNT, 366);
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    assert.equal(bongardForIndex(index).id, index + 1);
  }
});

test('the daily Bongard puzzle is deterministic', () => {
  assert.deepEqual(bongardForDate('2026-12-08'), bongardForDate('2026-12-08'));
  assert.equal(bongardIndexForDate('2026-12-08'), bongardIndexForDate('2026-12-08'));
});

test('each puzzle has six figures per side and one test figure', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    assert.equal(puzzle.left.length, 6);
    assert.equal(puzzle.right.length, 6);
    assert.ok(puzzle.test);
    assert.ok(puzzle.testSide === 'left' || puzzle.testSide === 'right');
    assert.ok(puzzle.rule.length > 0);
  }
});

test('every group figure satisfies its own rule and violates the opposite rule', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    for (const figure of puzzle.left) {
      assert.ok(bongardMatches(figure, 'left', puzzle.ruleId));
      assert.ok(!bongardMatches(figure, 'right', puzzle.ruleId));
    }
    for (const figure of puzzle.right) {
      assert.ok(bongardMatches(figure, 'right', puzzle.ruleId));
      assert.ok(!bongardMatches(figure, 'left', puzzle.ruleId));
    }
    assert.ok(bongardMatches(puzzle.test, puzzle.testSide, puzzle.ruleId));
  }
});

test('the test figure is not already visible in either group', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    const keys = new Set([...puzzle.left, ...puzzle.right].map(bongardKey));
    assert.ok(!keys.has(bongardKey(puzzle.test)), `test duplicated in puzzle ${index + 1}`);
  }
});

test('figures inside each group are visually unique', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    assert.equal(new Set(puzzle.left.map(bongardKey)).size, 6);
    assert.equal(new Set(puzzle.right.map(bongardKey)).size, 6);
  }
});

test('Bongard puzzles are unique', () => {
  const seen = new Set<string>();
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    const key = JSON.stringify([puzzle.left, puzzle.right, puzzle.test]);
    assert.ok(!seen.has(key), `duplicate Bongard puzzle ${index + 1}`);
    seen.add(key);
  }
});

test('the two groups differ only in the rule attribute', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    for (let i = 0; i < 6; i += 1) {
      const left = puzzle.left[i]!;
      const right = puzzle.right[i]!;
      const differing = (Object.keys(left) as Array<keyof typeof left>).filter(
        (key) => left[key] !== right[key]
      );
      assert.equal(
        differing.length,
        1,
        `puzzle ${index + 1}, pair ${i + 1}: ${differing.join(', ')}`
      );
    }
  }
});

test('every result has a dynamic explanation of why the test figure fits', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const puzzle = bongardForIndex(index);
    const text = bongardExplain(puzzle);
    assert.match(text, /figure is/);
    assert.match(text, new RegExp(`belongs to the ${puzzle.testSide} group`));
    assert.ok(!text.includes('undefined'));
  }
});

test('classic challenges expose the test figure and side', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const challenge = bongardChallenge(index, 'classic');
    assert.equal(challenge.mode, 'classic');
    assert.ok(challenge.test);
    assert.equal(challenge.side, challenge.puzzle.testSide);
    assert.ok(challenge.prompt.length > 0);
    assert.ok(challenge.explanation.length > 0);
  }
});

test('complete challenges leave the same hole in both groups and one valid option', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const challenge = bongardChallenge(index, 'complete');
    assert.equal(challenge.mode, 'complete');
    assert.ok(challenge.hole !== null);
    assert.equal(challenge.options.length, 4);
    assert.equal(new Set(challenge.options.map(bongardKey)).size, 4);
    assert.ok(challenge.answer >= 0 && challenge.answer < 4);
    assert.equal(
      bongardKey(challenge.options[challenge.answer]!),
      bongardKey(challenge.puzzle[challenge.side][challenge.hole!]!)
    );
    assert.ok(challenge.prompt.includes(challenge.side));
    assert.ok(challenge.explanation.length > 0);
  }
});

test('position challenges use the same hole in both groups', () => {
  for (let index = 0; index < BONGARD_COUNT; index += 1) {
    const challenge = bongardChallenge(index, 'position');
    assert.equal(challenge.mode, 'position');
    assert.ok(challenge.hole !== null);
    assert.equal(
      bongardKey(challenge.test!),
      bongardKey(challenge.puzzle[challenge.side][challenge.hole!]!)
    );
    assert.ok(challenge.prompt.includes(`(${challenge.row}, ${challenge.column})`));
    assert.ok(challenge.explanation.length > 0);
  }
});
