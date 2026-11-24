export const SYMBOLS = [
  'ruby',
  'sapphire',
  'emerald',
  'topaz',
  'amethyst',
  'pearl',
] as const;

export type SymbolId = (typeof SYMBOLS)[number];

export const CODE_LENGTH = 4;
export const MAX_GUESSES = 8;
export const MAX_SCORE = 1000;

export type SymbolMeta = {
  id: SymbolId;
  label: string;
  hex: string;
  text: string;
};

export const SYMBOL_META: Record<SymbolId, SymbolMeta> = {
  ruby: { id: 'ruby', label: 'Ruby', hex: '#e5484d', text: '#fff' },
  sapphire: { id: 'sapphire', label: 'Sapphire', hex: '#3b82f6', text: '#fff' },
  emerald: { id: 'emerald', label: 'Emerald', hex: '#22c55e', text: '#06210f' },
  topaz: { id: 'topaz', label: 'Topaz', hex: '#f5c518', text: '#2b2100' },
  amethyst: { id: 'amethyst', label: 'Amethyst', hex: '#a855f7', text: '#fff' },
  pearl: { id: 'pearl', label: 'Pearl', hex: '#e5e7eb', text: '#1f2937' },
};

export type Feedback = {
  exact: number;
  partial: number;
};

export type GuessRecord = Feedback & {
  guess: SymbolId[];
};

const DAY_MS = 86_400_000;
const EPOCH_MS = Date.UTC(2026, 0, 1);

export const scoreForWin = (attempts: number): number => {
  const clamped = Math.min(Math.max(attempts, 1), MAX_GUESSES);
  return Math.round((MAX_SCORE * (MAX_GUESSES - clamped + 1)) / MAX_GUESSES);
};

export const puzzleNumberFor = (date: string): number => {
  const parts = date.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return 0;
  }
  const ms = Date.UTC(year, month - 1, day);
  return Math.floor((ms - EPOCH_MS) / DAY_MS) + 1;
};

export const todayKey = (now: Date = new Date()): string =>
  now.toISOString().slice(0, 10);

export const previousDateKey = (date: string): string => {
  const parts = date.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const ms = Date.UTC(year, month - 1, day) - DAY_MS;
  return new Date(ms).toISOString().slice(0, 10);
};

export const shareText = (
  puzzleNumber: number,
  attempts: number,
  solved: boolean,
  history: readonly Feedback[]
): string => {
  const result = solved ? `${attempts}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
  const grid = history
    .map((feedback) => {
      const missed = CODE_LENGTH - feedback.exact - feedback.partial;
      return (
        '🟩'.repeat(feedback.exact) +
        '🟨'.repeat(feedback.partial) +
        '⬛'.repeat(Math.max(missed, 0))
      );
    })
    .join('\n');
  return `Rune Vault #${puzzleNumber} ${result}\n\n${grid}`;
};
