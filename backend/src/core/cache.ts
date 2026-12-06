// Strongly typed In-Memory Cache with TTL & bounded memory eviction

interface CacheItem<T> {
  value: T;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 1000;

class SimpleCache {
  private cache = new Map<string, CacheItem<unknown>>();

  constructor() {
    // Periodic expired-entry sweep every 5 minutes so stale keys don't linger in RAM
    setInterval(() => {
      const now = Date.now();
      for (const [k, item] of this.cache.entries()) {
        if (now > item.expiresAt) {
          this.cache.delete(k);
        }
      }
    }, 5 * 60 * 1000).unref();
  }

  set<T>(key: string, value: T, ttlSeconds: number = 300): void {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= MAX_CACHE_ENTRIES) {
      // Evict oldest entry when cache hits max capacity
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(key, { value, expiresAt });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key) as CacheItem<T> | undefined;
    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }

  del(key: string): void {
    this.cache.delete(key);
  }

  delPrefix(prefix: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }
}

export const memoryCache = new SimpleCache();

