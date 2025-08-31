import { SwaggerSpec } from "./loader.js";
import { ServiceEndpoint } from "./parser.js";
import { logger } from "../utils/logger.js";

export interface CachedSpec {
  spec: SwaggerSpec;
  endpoints: ServiceEndpoint[];
  loadedAt: Date;
  ttl: number; // Time to live in milliseconds
}

class SpecCache {
  private cache: Map<string, CachedSpec> = new Map();
  private readonly defaultTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Get a cached spec by URL
   */
  get(url: string): CachedSpec | null {
    const cached = this.cache.get(url);

    if (!cached) {
      return null;
    }

    // Check if cache is expired
    if (Date.now() - cached.loadedAt.getTime() > cached.ttl) {
      logger.info({ url }, "Cache expired, removing entry");
      this.cache.delete(url);
      return null;
    }

    logger.info({ url }, "Cache hit");
    return cached;
  }

  /**
   * Set a spec in cache
   */
  set(
    url: string,
    spec: SwaggerSpec,
    endpoints: ServiceEndpoint[],
    ttl?: number
  ): void {
    const cachedSpec: CachedSpec = {
      spec,
      endpoints,
      loadedAt: new Date(),
      ttl: ttl || this.defaultTTL,
    };

    this.cache.set(url, cachedSpec);
    logger.info({ url, ttl: cachedSpec.ttl }, "Spec cached");
  }

  /**
   * Check if a spec is cached and not expired
   */
  has(url: string): boolean {
    const cached = this.cache.get(url);
    if (!cached) {
      return false;
    }

    if (Date.now() - cached.loadedAt.getTime() > cached.ttl) {
      this.cache.delete(url);
      return false;
    }

    return true;
  }

  /**
   * Clear expired entries
   */
  cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [url, cached] of this.cache.entries()) {
      if (now - cached.loadedAt.getTime() > cached.ttl) {
        this.cache.delete(url);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.info({ cleaned }, "Cleaned up expired cache entries");
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; urls: string[] } {
    return {
      size: this.cache.size,
      urls: Array.from(this.cache.keys()),
    };
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    const size = this.cache.size;
    this.cache.clear();
    logger.info({ cleared: size }, "Cache cleared");
  }
}

// Export singleton instance
export const specCache = new SpecCache();

// Periodic cleanup every 5 minutes
setInterval(() => {
  specCache.cleanup();
}, 5 * 60 * 1000);
