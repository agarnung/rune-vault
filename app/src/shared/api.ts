import type { SymbolId } from './rules';

export type GuessRecord = {
  guess: SymbolId[];
  exact: number;
  partial: number;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
  attempts: number;
};

export type InitResponse = {
  type: 'init';
  date: string;
  puzzleNumber: number;
  username: string;
  length: number;
  symbols: SymbolId[];
  maxGuesses: number;
  guesses: GuessRecord[];
  solved: boolean;
  score: number;
  streak: number;
  leaderboard: LeaderboardEntry[];
  answer?: SymbolId[];
};

export type GuessRequest = {
  guess: SymbolId[];
};

export type GuessResponse = {
  type: 'guess';
  exact: number;
  partial: number;
  solved: boolean;
  attempts: number;
  score: number;
  streak: number;
  answer?: SymbolId[];
  message?: string;
};

export type ShareRequest = {
  text: string;
};

export type ShareResponse = {
  type: 'share';
  shared: boolean;
  message: string;
};

export type LeaderboardResponse = {
  type: 'leaderboard';
  entries: LeaderboardEntry[];
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};
