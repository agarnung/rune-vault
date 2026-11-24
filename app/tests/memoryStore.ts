import type {
  GameStore,
  StoredZMember,
  ZRangeOptions,
} from '../src/server/core/store.ts';

/** Small in-memory implementation of the Redis subset used by gameState. */
export class MemoryStore implements GameStore {
  private values = new Map<string, string>();
  private hashes = new Map<string, Map<string, string>>();
  private zsets = new Map<string, Map<string, number>>();
  private expiries = new Map<string, number>();

  async get(key: string): Promise<string | undefined> {
    return this.values.get(key);
  }

  async mSet(values: Record<string, string>): Promise<void> {
    for (const [key, value] of Object.entries(values)) {
      this.values.set(key, value);
    }
  }

  async hGet(key: string, field: string): Promise<string | undefined> {
    return this.hashes.get(key)?.get(field);
  }

  async hSet(key: string, fieldValues: Record<string, string>): Promise<void> {
    const hash = this.hashes.get(key) ?? new Map<string, string>();
    for (const [field, value] of Object.entries(fieldValues)) {
      hash.set(field, value);
    }
    this.hashes.set(key, hash);
  }

  async hGetAll(key: string): Promise<Record<string, string>> {
    return Object.fromEntries(this.hashes.get(key) ?? []);
  }

  async zAdd(key: string, member: StoredZMember): Promise<unknown> {
    const set = this.zsets.get(key) ?? new Map<string, number>();
    set.set(member.member, member.score);
    this.zsets.set(key, set);
    return 1;
  }

  async zRange(
    key: string,
    start: number | string,
    stop: number | string,
    options?: ZRangeOptions
  ): Promise<StoredZMember[]> {
    const rows = [...(this.zsets.get(key) ?? new Map<string, number>())]
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => a.score - b.score);
    if (options?.reverse) rows.reverse();
    const from = typeof start === 'number' ? start : 0;
    const to = typeof stop === 'number' ? stop : rows.length - 1;
    return rows.slice(from, to + 1);
  }

  async expire(key: string, seconds: number): Promise<unknown> {
    this.expiries.set(key, Date.now() + seconds * 1000);
    return 1;
  }

  async incrBy(key: string, value: number): Promise<number> {
    const next = Number.parseInt(this.values.get(key) ?? '0', 10) + value;
    this.values.set(key, String(next));
    return next;
  }
}
