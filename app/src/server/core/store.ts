import { redis } from '@devvit/web/server';

export type StoredZMember = {
  member: string;
  score: number;
};

export type ZRangeOptions = {
  by: 'rank' | 'score' | 'lex';
  reverse?: boolean;
};

/** The subset of Redis that the game state layer needs, injectable for tests. */
export type GameStore = {
  get(key: string): Promise<string | undefined>;
  mSet(values: Record<string, string>): Promise<void>;
  hGet(key: string, field: string): Promise<string | undefined>;
  hSet(key: string, fieldValues: Record<string, string>): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  zAdd(key: string, member: StoredZMember): Promise<unknown>;
  zRange(
    key: string,
    start: number | string,
    stop: number | string,
    options?: ZRangeOptions
  ): Promise<StoredZMember[]>;
  expire(key: string, seconds: number): Promise<unknown>;
  incrBy(key: string, value: number): Promise<number>;
};

export const redisStore: GameStore = {
  get: (key) => redis.get(key),
  mSet: async (values) => {
    await redis.mSet(values);
  },
  hGet: (key, field) => redis.hGet(key, field),
  hSet: async (key, values) => {
    await redis.hSet(key, values);
  },
  hGetAll: (key) => redis.hGetAll(key),
  zAdd: (key, member) => redis.zAdd(key, member),
  zRange: (key, start, stop, options) =>
    redis.zRange(key, start, stop, options),
  expire: (key, seconds) => redis.expire(key, seconds),
  incrBy: (key, value) => redis.incrBy(key, value),
};
