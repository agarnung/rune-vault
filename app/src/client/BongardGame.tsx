import { useState } from 'react';
import {
  BONGARD_COUNT,
  bongardChallenge,
  bongardIndexForDate,
  type BongardFigure,
  type BongardMode,
  type BongardSide,
  type Tone,
} from '../shared/bongard';

const TONE_HEX: Record<Tone, string> = {
  amber: '#f5c518',
  cyan: '#38bdf8',
  violet: '#a855f7',
  emerald: '#34d399',
};

const MODE_LABELS: Record<BongardMode, string> = {
  classic: 'Classic',
  complete: 'Complete',
  position: 'Position',
};

const MODE_HINTS: Record<BongardMode, string> = {
  classic: 'Which side does the test figure belong to?',
  complete: 'Which figure fills the missing cell?',
  position: 'Which side does the test figure belong to at a fixed position?',
};

const Shape = ({ figure }: { figure: BongardFigure }) => {
  const color = TONE_HEX[figure.tone];
  const fill = figure.fill === 'solid' ? color : 'none';
  const common = { fill, stroke: color, strokeWidth: 5, strokeLinejoin: 'round' as const };
  if (figure.shape === 'circle') return <circle cx={0} cy={0} r={16} {...common} />;
  if (figure.shape === 'square') {
    return <rect x={-15} y={-15} width={30} height={30} rx={3} {...common} />;
  }
  if (figure.shape === 'triangle') {
    return <polygon points="0,-18 -18,14 18,14" {...common} />;
  }
  return <polygon points="0,-18 18,0 0,18 -18,0" {...common} />;
};

const FigureView = ({
  figure,
  size = 64,
}: {
  figure: BongardFigure;
  size?: number;
}) => {
  const scale = figure.size === 'large' ? 1.1 : 0.78;
  const positions = figure.count === 1 ? [0] : [-19, 19];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {figure.border && (
        <rect
          x={7}
          y={7}
          width={86}
          height={86}
          rx={10}
          fill="none"
          stroke="#94a3b8"
          strokeWidth={2}
          strokeDasharray="5 4"
        />
      )}
      {positions.map((offset, index) => (
        <g
          key={index}
          transform={`translate(${50 + offset} ${figure.y}) rotate(${figure.rotation}) scale(${scale})`}
        >
          <Shape figure={figure} />
        </g>
      ))}
      {figure.dots > 0 && (
        <circle cx={86} cy={14} r={4} fill={TONE_HEX[figure.tone]} />
      )}
    </svg>
  );
};

const Group = ({
  side,
  figures,
  hiddenIndex,
}: {
  side: BongardSide;
  figures: BongardFigure[];
  hiddenIndex?: number | undefined;
}) => (
  <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-3">
    <div className="mb-2 flex items-center justify-between px-1">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.3em] text-slate-400">
        {side}
      </p>
      <p className="text-[0.6rem] uppercase tracking-widest text-slate-500">
        six figures
      </p>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {figures.map((figure, index) => (
        <div
          key={`${side}-${index}`}
          className="flex aspect-square items-center justify-center rounded-xl border border-white/5 bg-slate-950/30"
        >
          {hiddenIndex === index ? (
            <span className="text-3xl font-black text-amber-300/40">?</span>
          ) : (
            <FigureView figure={figure} size={64} />
          )}
        </div>
      ))}
    </div>
  </section>
);

export const BongardGame = ({ onSwitch }: { onSwitch: () => void }) => {
  const today = bongardIndexForDate(new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState<BongardMode>('classic');
  const [index, setIndex] = useState(today);
  const [picked, setPicked] = useState<number | null>(null);
  const challenge = bongardChallenge(index, mode);
  const answered = picked !== null;
  const correct =
    challenge.mode === 'complete'
      ? picked === challenge.answer
      : (picked === 0 && challenge.side === 'left') ||
        (picked === 1 && challenge.side === 'right');

  const chooseMode = (nextMode: BongardMode) => {
    setMode(nextMode);
    setPicked(null);
  };

  const choose = (value: number) => {
    if (!answered) setPicked(value);
  };

  const next = () => {
    setIndex((current) => (current + 1) % BONGARD_COUNT);
    setPicked(null);
  };

  const resetToday = () => {
    setIndex(today);
    setPicked(null);
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b_0%,_#020617_55%)] px-4 py-5 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.35em] text-amber-300/80">
              Daily Bongard
            </p>
            <h1 className="text-3xl font-black tracking-tight text-white">
              Bongard Vault
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Six figures on the left, six on the right. Find the rule and answer
              the challenge.
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitch}
            className="rounded-full border border-amber-300/40 px-3 py-1.5 text-[0.65rem] uppercase tracking-widest text-amber-200 transition hover:bg-amber-300/10"
          >
            Code mode
          </button>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="flex gap-1">
            {(['classic', 'complete', 'position'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseMode(item)}
                className={`rounded-full px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest transition ${
                  mode === item
                    ? 'bg-amber-300 text-slate-950'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                }`}
              >
                {MODE_LABELS[item]}
              </button>
            ))}
          </div>
          <p className="text-[0.65rem] uppercase tracking-widest text-slate-500">
            Pattern #{challenge.puzzle.id}
          </p>
        </div>

        <p className="px-1 text-sm text-slate-400">{MODE_HINTS[mode]}</p>

        {challenge.test ? (
          <section className="rounded-3xl border border-amber-300/30 bg-amber-300/[0.06] p-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="text-xs uppercase tracking-widest text-amber-200/80">
                Test figure
              </p>
              {challenge.hole !== null && (
                <p className="text-xs uppercase tracking-widest text-slate-500">
                  Position ({challenge.row}, {challenge.column})
                </p>
              )}
            </div>
            <div className="flex justify-center rounded-2xl border border-white/10 bg-slate-950/30 py-4">
              <FigureView figure={challenge.test} size={120} />
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-amber-300/30 bg-amber-300/[0.06] p-4">
            <p className="text-xs uppercase tracking-widest text-amber-200/80">
              Missing cell
            </p>
            <p className="mt-2 text-sm text-slate-300">
              The same cell at position ({challenge.row}, {challenge.column}) is
              empty in both groups. Choose the figure that completes the{' '}
              {challenge.side} group.
            </p>
          </section>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          <Group
            side="left"
            figures={challenge.puzzle.left}
            hiddenIndex={challenge.hole ?? undefined}
          />
          <Group
            side="right"
            figures={challenge.puzzle.right}
            hiddenIndex={challenge.hole ?? undefined}
          />
        </div>

        <section aria-live="polite" className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
          <p className="mb-3 text-xs uppercase tracking-widest text-slate-400">
            {challenge.prompt}
          </p>

          {challenge.mode === 'complete' ? (
            <div className="grid grid-cols-4 gap-2">
              {challenge.options.map((option, optionIndex) => {
                const isPicked = picked === optionIndex;
                const isCorrect = answered && optionIndex === challenge.answer;
                return (
                  <button
                    key={`option-${optionIndex}`}
                    type="button"
                    onClick={() => choose(optionIndex)}
                    disabled={answered}
                    aria-label={`Option ${optionIndex + 1}`}
                    className={`flex aspect-square items-center justify-center rounded-2xl border p-1 transition ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-400/10'
                        : isPicked
                          ? 'border-rose-400 bg-rose-400/10'
                          : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]'
                    } disabled:cursor-default`}
                  >
                    <FigureView figure={option} size={78} />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex gap-2">
              {(['left', 'right'] as const).map((side, sideIndex) => {
                const isPicked = picked === sideIndex;
                const isCorrect = answered && side === challenge.side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => choose(sideIndex)}
                    disabled={answered}
                    className={`flex-1 rounded-2xl border px-4 py-3 text-sm font-bold uppercase tracking-widest transition ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-400/10 text-emerald-200'
                        : isPicked
                          ? 'border-rose-400 bg-rose-400/10 text-rose-200'
                          : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]'
                    } disabled:cursor-default`}
                  >
                    {side}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {answered && (
          <section
            role="status"
            aria-live="polite"
            className={`rounded-3xl border p-4 ${
              correct
                ? 'border-emerald-400/30 bg-emerald-400/10'
                : 'border-rose-400/30 bg-rose-400/10'
            }`}
          >
            <p className="text-sm font-bold text-white">
              {correct ? 'Correct. The rule holds.' : 'Not quite.'}
            </p>
            <p className="mt-1 text-sm text-slate-300">{challenge.puzzle.rule}</p>
            <p className="mt-1 text-sm text-slate-400">{challenge.explanation}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={next}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-200 transition hover:bg-white/[0.08]"
              >
                Another pattern
              </button>
              {index !== today && (
                <button
                  type="button"
                  onClick={resetToday}
                  className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-3 py-2 text-sm text-amber-100 transition hover:bg-amber-300/20"
                >
                  Today&apos;s pattern
                </button>
              )}
            </div>
          </section>
        )}

        <details className="rounded-2xl border border-white/5 bg-white/[0.02] px-3 py-2 text-sm text-slate-400">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-widest text-slate-400">
            How to play
          </summary>
          <p className="mt-2 text-xs leading-relaxed">
            Each side follows one hidden visual rule. Compare the six figures on each
            side, find what changes, and answer the challenge. The three modes use
            the same rule: Classic asks for the side of the test figure, Complete
            asks for the figure that fills the missing cell, and Position asks for
            the side of the test figure at a fixed cell.
          </p>
        </details>
      </div>
    </main>
  );
};
