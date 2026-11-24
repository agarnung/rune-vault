import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CODE_LENGTH,
  SYMBOL_META,
  SYMBOLS,
  type SymbolId,
} from '../shared/rules';
import type { GuessRecord } from '../shared/api';
import { useGame } from './hooks/useGame';
import { BongardGame } from './BongardGame';

type GemProps = {
  symbol: SymbolId;
  size?: 'sm' | 'md' | 'lg';
  dimmed?: boolean;
};

const sizeClasses = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-11 w-11 text-base',
  lg: 'h-14 w-14 text-xl',
} as const;

const Gem = ({ symbol, size = 'md', dimmed = false }: GemProps) => {
  const meta = SYMBOL_META[symbol];
  return (
    <span
      aria-label={meta.label}
      title={meta.label}
      className={`inline-flex items-center justify-center rounded-xl font-black shadow-inner ring-1 ring-white/20 ${sizeClasses[size]} ${dimmed ? 'opacity-40 saturate-50' : ''}`}
      style={{ backgroundColor: meta.hex, color: meta.text }}
    >
      {meta.label.slice(0, 1)}
    </span>
  );
};

const EmptySlot = () => (
  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border-2 border-dashed border-white/15 text-white/20">
    ?
  </span>
);

const FeedbackDots = ({ exact, partial }: { exact: number; partial: number }) => {
  const missed = Math.max(CODE_LENGTH - exact - partial, 0);
  return (
    <div className="flex items-center gap-1" aria-label={`${exact} exact, ${partial} partial`}>
      {Array.from({ length: exact }).map((_, i) => (
        <span key={`e-${i}`} className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
      ))}
      {Array.from({ length: partial }).map((_, i) => (
        <span key={`p-${i}`} className="h-2.5 w-2.5 rounded-full bg-amber-300" />
      ))}
      {Array.from({ length: missed }).map((_, i) => (
        <span key={`m-${i}`} className="h-2.5 w-2.5 rounded-full bg-white/15" />
      ))}
    </div>
  );
};

const GuessRow = ({ record }: { record: GuessRecord }) => (
  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/5 bg-white/[0.04] px-3 py-2">
    <div className="flex gap-1.5">
      {record.guess.map((symbol, index) => (
        <Gem key={`${symbol}-${index}`} symbol={symbol} size="sm" />
      ))}
    </div>
    <FeedbackDots exact={record.exact} partial={record.partial} />
  </div>
);

const CurrentRow = ({ current }: { current: SymbolId[] }) => (
  <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] px-3 py-3">
    {Array.from({ length: CODE_LENGTH }).map((_, index) => {
      const symbol = current[index];
      return symbol ? (
        <Gem key={`${symbol}-${index}`} symbol={symbol} />
      ) : (
        <EmptySlot key={`empty-${index}`} />
      );
    })}
  </div>
);

const Palette = ({
  onPick,
  disabled,
}: {
  onPick: (symbol: SymbolId) => void;
  disabled: boolean;
}) => (
  <div className="grid grid-cols-6 gap-2">
    {SYMBOLS.map((symbol) => {
      const meta = SYMBOL_META[symbol];
      return (
        <button
          key={symbol}
          type="button"
          onClick={() => onPick(symbol)}
          disabled={disabled}
          aria-label={`Add ${meta.label}`}
          className="group flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] px-1 py-2 transition enabled:hover:border-white/25 enabled:hover:bg-white/[0.08] disabled:opacity-40"
        >
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl font-black ring-1 ring-white/20"
            style={{ backgroundColor: meta.hex, color: meta.text }}
          >
            {meta.label.slice(0, 1)}
          </span>
          <span className="text-[0.6rem] uppercase tracking-wide text-slate-400">
            {meta.label}
          </span>
        </button>
      );
    })}
  </div>
);

const App = () => {
  const {
    init,
    current,
    guesses,
    solved,
    finished,
    answer,
    score,
    streak,
    leaderboard,
    loading,
    busy,
    error,
    pick,
    backspace,
    clear,
    submit,
    share,
  } = useGame();
  const [mode, setMode] = useState<'code' | 'pattern'>('code');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        void submit();
        return;
      }
      if (event.key === 'Escape') {
        clear();
        return;
      }
      const index = Number.parseInt(event.key, 10);
      if (index >= 1 && index <= SYMBOLS.length) {
        const symbol = SYMBOLS[index - 1];
        if (symbol) pick(symbol);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pick, backspace, clear, submit]);

  if (mode === 'pattern') {
    return <BongardGame onSwitch={() => setMode('code')} />;
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        <p className="animate-pulse text-sm uppercase tracking-[0.3em]">
          Opening the vault…
        </p>
      </main>
    );
  }

  if (error || !init) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-center">
        <div className="max-w-sm space-y-2">
          <h1 className="text-xl font-bold text-white">The vault is locked</h1>
          <p className="text-sm text-slate-400">{error ?? 'Unknown error'}</p>
        </div>
      </main>
    );
  }

  const attemptsLeft = init.maxGuesses - guesses.length;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#1e293b_0%,_#020617_55%)] px-4 py-5 text-slate-100">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setMode('pattern')}
            className="rounded-full border border-amber-300/40 px-3 py-1.5 text-[0.65rem] uppercase tracking-widest text-amber-200 transition hover:bg-amber-300/10"
          >
            Bongard mode
          </button>
        </div>

        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.65rem] uppercase tracking-[0.35em] text-amber-300/80">
              Daily deduction
            </p>
            <h1 className="text-3xl font-black tracking-tight text-white">
              Rune Vault
            </h1>
            <p className="text-sm text-slate-400">
              Puzzle #{init.puzzleNumber} · {init.date}
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Crack the 4-rune code in 8 tries. Green = exact, amber = misplaced.
            </p>
          </div>
          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-center">
            <p className="text-[0.6rem] uppercase tracking-widest text-amber-200/80">
              Streak
            </p>
            <p className="text-2xl font-bold text-amber-200">{streak}</p>
          </div>
        </header>

        <section aria-live="polite" className="rounded-3xl border border-white/10 bg-white/[0.03] p-3 shadow-2xl shadow-black/40">
          <div className="mb-3 flex items-center justify-between px-1">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              {solved ? 'Cracked' : finished ? 'Vault sealed' : 'Your guesses'}
            </p>
            <p className="text-xs text-slate-400">
              {guesses.length}/{init.maxGuesses} used
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {guesses.map((record, index) => (
              <GuessRow key={`guess-${index}`} record={record} />
            ))}
            {!finished && <CurrentRow current={current} />}
            {guesses.length === 0 && !finished && (
              <p className="px-1 text-center text-xs text-slate-500">
                Four runes. Six colours. One code. Pick a rune to begin.
              </p>
            )}
          </div>
        </section>

        {!finished && (
          <>
            <Palette onPick={pick} disabled={busy || current.length >= CODE_LENGTH} />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={backspace}
                disabled={busy || current.length === 0}
                className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm font-semibold text-slate-200 transition enabled:hover:bg-white/[0.08] disabled:opacity-40"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={clear}
                disabled={busy || current.length === 0}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm font-semibold text-slate-200 transition enabled:hover:bg-white/[0.08] disabled:opacity-40"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => void submit()}
                disabled={busy || current.length !== CODE_LENGTH}
                className="flex-[1.4] rounded-2xl bg-amber-400 px-3 py-3 text-sm font-bold text-slate-950 transition enabled:hover:bg-amber-300 disabled:opacity-40"
              >
                {busy ? 'Checking…' : 'Open vault'}
              </button>
            </div>
            <p className="text-center text-[0.7rem] text-slate-500">
              {attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} left.
            </p>
          </>
        )}

        {finished && (
          <section role="status" aria-live="polite" className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-amber-300/10 to-orange-500/5 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.3em] text-amber-200/80">
                  {solved ? 'Vault cracked' : 'Vault sealed'}
                </p>
                <p className="text-lg font-bold text-white">
                  {solved
                    ? `Solved in ${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}`
                    : 'The code was'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[0.6rem] uppercase tracking-widest text-slate-400">
                  Score
                </p>
                <p className="text-2xl font-black text-amber-200">{score}</p>
              </div>
            </div>
            {answer && (
              <div className="mt-3 flex gap-2">
                {answer.map((symbol, index) => (
                  <Gem key={`${symbol}-${index}`} symbol={symbol} size="lg" />
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => void share()}
              disabled={busy}
              className="mt-4 w-full rounded-2xl border border-amber-300/40 bg-amber-300/10 px-3 py-3 text-sm font-semibold text-amber-100 transition enabled:hover:bg-amber-300/20 disabled:opacity-40"
            >
              Post result as a comment
            </button>
          </section>
        )}

        <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300">
              Today&apos;s vault
            </h2>
            <span className="text-[0.65rem] uppercase tracking-widest text-slate-500">
              Top 10
            </span>
          </div>
          {leaderboard.length === 0 ? (
            <p className="text-xs text-slate-500">
              No one has cracked it yet. Be the first.
            </p>
          ) : (
            <ol className="space-y-1.5">
              {leaderboard.map((entry) => (
                <li
                  key={`${entry.rank}-${entry.username}`}
                  className={`flex items-center justify-between rounded-xl px-2 py-1.5 text-sm ${
                    entry.username === init.username
                      ? 'bg-amber-300/10 text-amber-100'
                      : 'text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="w-4 text-right text-xs text-slate-500">
                      {entry.rank}
                    </span>
                    <span className="font-medium">{entry.username}</span>
                  </span>
                  <span className="text-xs text-slate-400">
                    {entry.attempts} {entry.attempts === 1 ? 'try' : 'tries'} ·{' '}
                    {entry.score}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <details className="rounded-2xl border border-white/5 bg-white/[0.02] px-3 py-2 text-sm text-slate-400">
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-widest text-slate-400">
            How to play
          </summary>
          <p className="mt-2 text-xs leading-relaxed">
            Guess the four-rune code in eight tries. Runes never repeat. Green
            means the rune is in the right slot, amber means it belongs
            somewhere else. A new code is generated every day from the date, so
            everyone plays the same vault.
          </p>
        </details>
      </div>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
