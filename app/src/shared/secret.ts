import { CODE_LENGTH, SYMBOLS, type Feedback, type SymbolId } from './rules';

export const isSymbolId = (value: unknown): value is SymbolId =>
  typeof value === 'string' && (SYMBOLS as readonly string[]).includes(value);

export const normalizeGuess = (input: unknown): SymbolId[] | null => {
  if (!Array.isArray(input) || input.length !== CODE_LENGTH) {
    return null;
  }
  const guess: SymbolId[] = [];
  for (const value of input) {
    if (!isSymbolId(value)) {
      return null;
    }
    guess.push(value);
  }
  return guess;
};

const hashSeed = (text: string): number => {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const mulberry32 = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const secretForDate = (date: string): SymbolId[] => {
  const random = mulberry32(hashSeed(`rune-vault:${date}`));
  const pool: SymbolId[] = [...SYMBOLS];
  const secret: SymbolId[] = [];
  while (secret.length < CODE_LENGTH && pool.length > 0) {
    const index = Math.floor(random() * pool.length);
    const picked = pool.splice(index, 1)[0];
    if (picked !== undefined) {
      secret.push(picked);
    }
  }
  return secret;
};

export const scoreGuess = (
  secret: readonly SymbolId[],
  guess: readonly SymbolId[]
): Feedback => {
  if (secret.length !== guess.length) {
    throw new Error('secret and guess must have the same length');
  }
  let exact = 0;
  const remainingSecret: SymbolId[] = [];
  const remainingGuess: SymbolId[] = [];
  for (let i = 0; i < secret.length; i++) {
    const s = secret[i];
    const g = guess[i];
    if (s === g) {
      exact += 1;
    } else {
      if (s !== undefined) remainingSecret.push(s);
      if (g !== undefined) remainingGuess.push(g);
    }
  }
  const counts = new Map<SymbolId, number>();
  for (const symbol of remainingSecret) {
    counts.set(symbol, (counts.get(symbol) ?? 0) + 1);
  }
  let partial = 0;
  for (const symbol of remainingGuess) {
    const available = counts.get(symbol) ?? 0;
    if (available > 0) {
      partial += 1;
      counts.set(symbol, available - 1);
    }
  }
  return { exact, partial };
};
