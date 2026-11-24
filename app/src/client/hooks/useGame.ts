import { useCallback, useEffect, useState } from 'react';
import { showToast } from '@devvit/web/client';
import { telemetry } from '@devvit/analytics/client/reddit';
import type {
  ErrorResponse,
  GuessRecord,
  GuessResponse,
  InitResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  ShareResponse,
} from '../../shared/api';
import { shareText, type SymbolId } from '../../shared/rules';

const readError = (data: unknown): string => {
  if (
    typeof data === 'object' &&
    data !== null &&
    'message' in data &&
    typeof (data as ErrorResponse).message === 'string'
  ) {
    return (data as ErrorResponse).message;
  }
  return 'Something went wrong';
};

export const useGame = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [current, setCurrent] = useState<SymbolId[]>([]);
  const [guesses, setGuesses] = useState<GuessRecord[]>([]);
  const [solved, setSolved] = useState(false);
  const [finished, setFinished] = useState(false);
  const [answer, setAnswer] = useState<SymbolId[] | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void telemetry.appReady().catch(() => undefined);
    void telemetry.startJourney().catch(() => undefined);
  }, []);

  const loadLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard');
      if (!res.ok) return;
      const data = (await res.json()) as LeaderboardResponse;
      setLeaderboard(data.entries);
    } catch {
      // The leaderboard is decorative; keep the game playable without it.
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/init');
        const data = (await res.json()) as InitResponse | ErrorResponse;
        if (!res.ok) {
          setError(readError(data));
          return;
        }
        const payload = data as InitResponse;
        setInit(payload);
        setGuesses(payload.guesses);
        setSolved(payload.solved);
        setFinished(
          payload.solved || payload.guesses.length >= payload.maxGuesses
        );
        setScore(payload.score);
        setStreak(payload.streak);
        setLeaderboard(payload.leaderboard);
        setAnswer(payload.answer ?? null);
      } catch {
        setError('Could not reach the vault. Try refreshing.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const pick = useCallback(
    (symbol: SymbolId) => {
      if (!init || solved || finished) return;
      setCurrent((prev) =>
        prev.length >= init.length ? prev : [...prev, symbol]
      );
    },
    [init, solved, finished]
  );

  const backspace = useCallback(() => {
    setCurrent((prev) => prev.slice(0, -1));
  }, []);

  const clear = useCallback(() => {
    setCurrent([]);
  }, []);

  const submit = useCallback(async () => {
    if (!init || busy || solved || finished) return;
    if (current.length !== init.length) {
      showToast(`Fill all ${init.length} slots first`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: current }),
      });
      const data = (await res.json()) as GuessResponse | ErrorResponse;
      if (!res.ok) {
        showToast(readError(data));
        return;
      }
      const result = data as GuessResponse;
      const record: GuessRecord = {
        guess: [...current],
        exact: result.exact,
        partial: result.partial,
      };
      setGuesses((prev) => [...prev, record]);
      setCurrent([]);
      setScore(result.score);
      setStreak(result.streak);
      void telemetry
        .progress({
          progress: Math.min(result.attempts / init.maxGuesses, 1),
          action: 'guess',
        })
        .catch(() => undefined);

      if (result.solved) {
        setSolved(true);
        setFinished(true);
        setAnswer(result.answer ?? null);
        showToast(`Vault cracked in ${result.attempts}!`);
        void telemetry
          .endJourney({
            complete: true,
            game: { win: true, score: result.score },
          })
          .catch(() => undefined);
        void loadLeaderboard();
        return;
      }
      if (result.attempts >= init.maxGuesses) {
        setFinished(true);
        setAnswer(result.answer ?? null);
        showToast('Out of attempts. A new vault opens tomorrow.');
        void telemetry
          .endJourney({
            complete: true,
            game: { win: false, score: 0 },
          })
          .catch(() => undefined);
      }
    } catch {
      showToast('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  }, [init, busy, solved, finished, current, loadLeaderboard]);

  const share = useCallback(async () => {
    if (!init || !finished || busy) return;
    setBusy(true);
    try {
      const text = shareText(init.puzzleNumber, guesses.length, solved, guesses);
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as ShareResponse | ErrorResponse;
      if (!res.ok) {
        showToast(readError(data));
        return;
      }
      const result = data as ShareResponse;
      showToast(result.message);
      void telemetry
        .interaction({ action: 'share_result' })
        .catch(() => undefined);
    } catch {
      showToast('Could not post the result');
    } finally {
      setBusy(false);
    }
  }, [init, finished, busy, guesses, solved]);

  return {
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
  } as const;
};
