export const BONGARD_COUNT = 366;

const DAY_MS = 86_400_000;
const EPOCH_MS = Date.UTC(2026, 0, 1);

export const SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;
export const FILLS = ['solid', 'outline'] as const;
export const TONES = ['amber', 'cyan', 'violet', 'emerald'] as const;
export const SIZES = ['small', 'large'] as const;
export const DOT_COUNTS = [0, 1] as const;
export const ROTATIONS = [0, 45] as const;
export const COUNTS = [1, 2] as const;

export type Shape = (typeof SHAPES)[number];
export type Fill = (typeof FILLS)[number];
export type Tone = (typeof TONES)[number];
export type Size = (typeof SIZES)[number];
export type DotCount = (typeof DOT_COUNTS)[number];
export type Rotation = (typeof ROTATIONS)[number];
export type Count = (typeof COUNTS)[number];

export type BongardSide = 'left' | 'right';

export type BongardFigure = {
  shape: Shape;
  fill: Fill;
  tone: Tone;
  size: Size;
  border: boolean;
  dots: DotCount;
  rotation: Rotation;
  y: 30 | 50 | 70;
  count: Count;
};

export type BongardPuzzle = {
  id: number;
  left: BongardFigure[];
  right: BongardFigure[];
  test: BongardFigure;
  testSide: BongardSide;
  ruleId: BongardRuleId;
  rule: string;
};

export type BongardRuleId =
  | 'shape'
  | 'fill'
  | 'tone'
  | 'size'
  | 'border'
  | 'dots'
  | 'rotation'
  | 'count';

type Rule = {
  id: BongardRuleId;
  label: string;
  matches: (figure: BongardFigure, side: BongardSide) => boolean;
  fix: (figure: BongardFigure, side: BongardSide) => BongardFigure;
};

const RULES: Rule[] = [
  {
    id: 'shape',
    label: 'Left: circles; right: squares.',
    matches: (figure, side) => figure.shape === (side === 'left' ? 'circle' : 'square'),
    fix: (figure, side) => ({ ...figure, shape: side === 'left' ? 'circle' : 'square' }),
  },
  {
    id: 'fill',
    label: 'Left: solid; right: outlined.',
    matches: (figure, side) => figure.fill === (side === 'left' ? 'solid' : 'outline'),
    fix: (figure, side) => ({ ...figure, fill: side === 'left' ? 'solid' : 'outline' }),
  },
  {
    id: 'tone',
    label: 'Left: amber; right: cyan.',
    matches: (figure, side) => figure.tone === (side === 'left' ? 'amber' : 'cyan'),
    fix: (figure, side) => ({ ...figure, tone: side === 'left' ? 'amber' : 'cyan' }),
  },
  {
    id: 'size',
    label: 'Left: small; right: large.',
    matches: (figure, side) => figure.size === (side === 'left' ? 'small' : 'large'),
    fix: (figure, side) => ({ ...figure, size: side === 'left' ? 'small' : 'large' }),
  },
  {
    id: 'border',
    label: 'Left: no frame; right: framed.',
    matches: (figure, side) => figure.border === (side === 'right'),
    fix: (figure, side) => ({ ...figure, border: side === 'right' }),
  },
  {
    id: 'dots',
    label: 'Left: no dot; right: one dot.',
    matches: (figure, side) => figure.dots === (side === 'left' ? 0 : 1),
    fix: (figure, side) => ({ ...figure, dots: side === 'left' ? 0 : 1 }),
  },
  {
    id: 'rotation',
    label: 'Left: upright; right: tilted 45°.',
    matches: (figure, side) => figure.rotation === (side === 'left' ? 0 : 45),
    fix: (figure, side) => ({ ...figure, rotation: side === 'left' ? 0 : 45 }),
  },
  {
    id: 'count',
    label: 'Left: one figure; right: two figures.',
    matches: (figure, side) => figure.count === (side === 'left' ? 1 : 2),
    fix: (figure, side) => ({ ...figure, count: side === 'left' ? 1 : 2 }),
  },
];

const RULE_BY_ID = new Map(RULES.map((rule) => [rule.id, rule]));

export const bongardRule = (ruleId: BongardRuleId): Rule | undefined =>
  RULE_BY_ID.get(ruleId);

export const bongardMatches = (
  figure: BongardFigure,
  side: BongardSide,
  ruleId: BongardRuleId
): boolean => RULE_BY_ID.get(ruleId)?.matches(figure, side) ?? false;

export const bongardKey = (figure: BongardFigure): string =>
  `${figure.shape}:${figure.fill}:${figure.tone}:${figure.size}:${figure.border}:${figure.dots}:${figure.rotation}:${figure.y}:${figure.count}`;

const describeAttribute = (figure: BongardFigure, ruleId: BongardRuleId): string => {
  switch (ruleId) {
    case 'shape':
      return `a ${figure.shape}`;
    case 'fill':
      return figure.fill === 'solid' ? 'solid' : 'outlined';
    case 'tone':
      return figure.tone;
    case 'size':
      return figure.size;
    case 'border':
      return figure.border ? 'framed' : 'unframed';
    case 'dots':
      return figure.dots === 0 ? 'without a dot' : 'with one dot';
    case 'rotation':
      return figure.rotation === 0 ? 'upright' : 'tilted 45°';
    case 'count':
      return `made of ${figure.count} ${figure.count === 1 ? 'figure' : 'figures'}`;
  }
};

export const bongardExplainFigure = (
  ruleId: BongardRuleId,
  figure: BongardFigure,
  side: BongardSide
): string => {
  const rule = bongardRule(ruleId);
  if (!rule) return `The figure belongs to the ${side} group.`;
  return `The figure is ${describeAttribute(figure, ruleId)}, so it belongs to the ${side} group.`;
};

export const bongardExplain = (puzzle: BongardPuzzle): string =>
  bongardExplainFigure(puzzle.ruleId, puzzle.test, puzzle.testSide);

export type BongardMode = 'classic' | 'complete' | 'position';

export type BongardChallenge = {
  mode: BongardMode;
  puzzle: BongardPuzzle;
  side: BongardSide;
  hole: number | null;
  row: number | null;
  column: number | null;
  test: BongardFigure | null;
  options: BongardFigure[];
  answer: number;
  prompt: string;
  explanation: string;
};

const positionOf = (hole: number) => ({
  row: Math.floor(hole / 3) + 1,
  column: (hole % 3) + 1,
});

export const bongardChallenge = (
  index: number,
  mode: BongardMode = 'classic'
): BongardChallenge => {
  const puzzle = bongardForIndex(index);
  if (mode === 'classic') {
    return {
      mode,
      puzzle,
      side: puzzle.testSide,
      hole: null,
      row: null,
      column: null,
      test: puzzle.test,
      options: [],
      answer: -1,
      prompt: 'Which group does the test figure belong to?',
      explanation: bongardExplain(puzzle),
    };
  }

  const hole = index % 6;
  const { row, column } = positionOf(hole);

  if (mode === 'position') {
    return {
      mode,
      puzzle,
      side: puzzle.testSide,
      hole,
      row,
      column,
      test: puzzle[puzzle.testSide][hole]!,
      options: [],
      answer: -1,
      prompt: `Which group does the test figure belong to at position (${row}, ${column})?`,
      explanation: bongardExplainFigure(
        puzzle.ruleId,
        puzzle[puzzle.testSide][hole]!,
        puzzle.testSide
      ),
    };
  }

  const side: BongardSide = Math.floor(index / 8) % 2 === 0 ? 'left' : 'right';
  const correct = puzzle[side][hole]!;
  const other = side === 'left' ? puzzle.right : puzzle.left;
  const options = [correct, other[0]!, other[1]!, other[2]!];
  const shuffled = mulberry32(index + 1000);
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(shuffled() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }

  return {
    mode,
    puzzle,
    side,
    hole,
    row,
    column,
    test: null,
    options,
    answer: options.findIndex((figure) => bongardKey(figure) === bongardKey(correct)),
    prompt: `Which figure completes the ${side} group at position (${row}, ${column})?`,
    explanation: bongardExplainFigure(puzzle.ruleId, correct, side),
  };
};

const mulberry32 = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pick = <T>(values: readonly T[], random: () => number): T =>
  values[Math.floor(random() * values.length)] ?? values[0]!;

const randomRawFigure = (random: () => number): BongardFigure => ({
  shape: pick(SHAPES, random),
  fill: pick(FILLS, random),
  tone: pick(TONES, random),
  size: pick(SIZES, random),
  border: random() > 0.5,
  dots: pick(DOT_COUNTS, random),
  rotation: pick(ROTATIONS, random),
  y: pick([30, 50, 70] as const, random),
  count: pick(COUNTS, random),
});

const uniqueRawGroup = (
  rule: Rule,
  random: () => number,
  size = 6
): BongardFigure[] => {
  const figures: BongardFigure[] = [];
  const seen = new Set<string>();
  const keyOf = (figure: BongardFigure) => bongardKey(rule.fix(figure, 'left'));
  for (let attempt = 0; attempt < 500 && figures.length < size; attempt += 1) {
    const figure = randomRawFigure(random);
    const key = keyOf(figure);
    if (seen.has(key)) continue;
    seen.add(key);
    figures.push(figure);
  }
  return figures;
};

export const bongardIndexForDate = (date: string): number => {
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(ms)) return 0;
  return Math.abs(Math.floor((ms - EPOCH_MS) / DAY_MS)) % BONGARD_COUNT;
};

export const bongardForIndex = (index: number): BongardPuzzle => {
  const rule = RULES[index % RULES.length]!;
  const variant = Math.floor(index / RULES.length);
  const random = mulberry32(index + 1);
  const bases = uniqueRawGroup(rule, random);
  const left = bases.map((figure) => rule.fix(figure, 'left'));
  const right = bases.map((figure) => rule.fix(figure, 'right'));
  const testSide: BongardSide = variant % 2 === 0 ? 'left' : 'right';
  const occupied = new Set([...left, ...right].map(bongardKey));
  let test = rule.fix(randomRawFigure(random), testSide);
  for (let attempt = 0; attempt < 200 && occupied.has(bongardKey(test)); attempt += 1) {
    test = rule.fix(randomRawFigure(random), testSide);
  }

  return {
    id: index + 1,
    left,
    right,
    test,
    testSide,
    ruleId: rule.id,
    rule: rule.label,
  };
};

export const bongardForDate = (
  date: string = new Date().toISOString().slice(0, 10)
): BongardPuzzle => bongardForIndex(bongardIndexForDate(date));
