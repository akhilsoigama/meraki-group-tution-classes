import { memoryCache } from "./cache.js";

// Normal High-Performance In-Memory Cache (Redis disabled per user preference)
const redisClient = null;

// In-Memory Token Bucket State for rate limiting
interface BucketState {
  tokens: number;
  lastRefill: number;
}
const memoryBuckets = new Map<string, BucketState>();

// Periodically clean stale in-memory buckets (every 10 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [key, state] of memoryBuckets.entries()) {
    if (now - state.lastRefill > 600000) {
      memoryBuckets.delete(key);
    }
  }
}, 600000).unref();

console.log("ℹ [Cache] Operating with High-Performance Normal In-Memory TTL Cache (Zero Redis dependency).");

/**
 * Standard Cache Manager (Pure In-Memory TTL Cache)
 */
export const cacheManager = {
  isRedisActive(): boolean {
    return false;
  },

  async get<T>(key: string): Promise<T | null> {
    return memoryCache.get<T>(key);
  },

  async set<T>(key: string, value: T, ttlSeconds: number = 300): Promise<void> {
    memoryCache.set(key, value, ttlSeconds);
  },

  async del(key: string): Promise<void> {
    memoryCache.del(key);
  },

  async delPrefix(prefix: string): Promise<void> {
    memoryCache.delPrefix(prefix);
  },

  /**
   * Cache-Aside Pattern: Fetch from memory cache or execute DB query & cache result
   */
  async getOrSet<T>(key: string, fetcher: () => Promise<T>, ttlSeconds: number = 300): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null && cached !== undefined) {
      return cached;
    }
    const freshData = await fetcher();
    await this.set(key, freshData, ttlSeconds);
    return freshData;
  },

  /**
   * JWT Token Revocation / Blacklist in In-Memory Cache
   */
  async blacklistToken(tokenHash: string, ttlSeconds: number): Promise<void> {
    const key = `blacklist:${tokenHash}`;
    await this.set(key, true, ttlSeconds);
  },

  async isTokenBlacklisted(tokenHash: string): Promise<boolean> {
    const key = `blacklist:${tokenHash}`;
    const hit = await this.get<boolean>(key);
    return hit === true;
  },

  /**
   * High-Performance In-Memory Rate Limiter Counter
   */
  async checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number
  ): Promise<{ allowed: boolean; remaining: number }> {
    const rateKey = `ratelimit:${key}`;
    const current = (memoryCache.get<number>(rateKey) || 0) + 1;
    memoryCache.set(rateKey, current, windowSeconds);
    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
    };
  },

  /**
   * In-Memory Token Bucket Rate Limiter
   */
  async consumeTokenBucket(
    key: string,
    capacity: number,
    refillRatePerSec: number,
    cost: number = 1
  ): Promise<{ allowed: boolean; remainingTokens: number }> {
    const bucketKey = `tokenbucket:${key}`;
    const now = Date.now();

    let state = memoryBuckets.get(bucketKey);
    if (!state) {
      state = { tokens: capacity, lastRefill: now };
    } else {
      const elapsed = Math.max(0, (now - state.lastRefill) / 1000);
      state.tokens = Math.min(capacity, state.tokens + elapsed * refillRatePerSec);
      state.lastRefill = now;
    }

    if (state.tokens >= cost) {
      state.tokens -= cost;
      memoryBuckets.set(bucketKey, state);
      return { allowed: true, remainingTokens: Math.floor(state.tokens) };
    } else {
      memoryBuckets.set(bucketKey, state);
      return { allowed: false, remainingTokens: Math.floor(state.tokens) };
    }
  },
};

export { redisClient };
