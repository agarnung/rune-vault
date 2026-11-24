import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import type { InitResponse } from '../shared/api';
import { SYMBOLS, SYMBOL_META } from '../shared/rules';

const Splash = () => {
  const [init, setInit] = useState<InitResponse | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) return;
        setInit((await res.json()) as InitResponse);
      } catch {
        // The splash still lets the player open the game.
      }
    };
    void load();
  }, []);

  const solved = init?.solved === true;
  const used = init?.guesses.length ?? 0;

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[radial-gradient(circle_at_top,_#1e293b_0%,_#020617_60%)] px-4 py-5 text-slate-100">
      <div className="flex items-center justify-between">
        <p className="text-[0.6rem] uppercase tracking-[0.35em] text-amber-300/80">
          Daily deduction
        </p>
        {init && (
          <p className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
            {init.streak} day streak
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 py-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Rune Vault
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {init
              ? `Puzzle #${init.puzzleNumber} · ${init.date}`
              : "A new code every day"}
          </p>
        </div>

        <div className="flex gap-2">
          {SYMBOLS.map((symbol) => (
            <span
              key={symbol}
              className="h-8 flex-1 rounded-lg opacity-80"
              style={{ backgroundColor: SYMBOL_META[symbol].hex }}
            />
          ))}
        </div>

        <p className="text-sm leading-relaxed text-slate-400">
          Four runes. Six colours. Eight tries. Crack the daily code and keep
          your streak alive.
        </p>

        {init && (solved || used > 0) && (
          <p className="text-xs uppercase tracking-widest text-slate-500">
            {solved
              ? `Today solved in ${used} ${used === 1 ? 'try' : 'tries'}`
              : `${used} of ${init.maxGuesses} attempts used`}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={(event) => requestExpandedMode(event.nativeEvent, 'game')}
        className="w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
      >
        {solved ? 'See today\'s vault' : 'Open today\'s vault'}
      </button>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
