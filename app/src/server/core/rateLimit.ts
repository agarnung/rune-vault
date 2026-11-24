import type { GameStore } from './store';

export const RATE_LIMIT = 20;
export const RATE_WINDOW_SECONDS = 60;

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
};

export const consumeRateLimit = async (
  store: Pick<GameStore, 'incrBy' | 'expire'>,
  key: string,
  limit: number = RATE_LIMIT,
  windowSeconds: number = RATE_WINDOW_SECONDS
): Promise<RateLimitResult> => {
  const count = await store.incrBy(key, 1);
  if (count === 1) {
    await store.expire(key, windowSeconds);
  }
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
  };
};
