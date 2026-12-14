import Redis from 'ioredis';

/**
 * Dual-mode Cache-Aside adapter:
 * - Production / Staging with REDIS_URL: connects to Redis (Render Key Value, Upstash, Redis Cloud) via ioredis.
 * - Local / Zero-config without REDIS_URL (or transient Redis outage): falls back cleanly to an in-process
 *   bounded TTL Map and direct PostgreSQL execution so requests never fail or stall.
 */
const MAX_MEMORY_ENTRIES = 500;
const memoryStore = new Map();

const stats = {
  hits: 0,
  misses: 0,
  writes: 0,
  invalidations: 0,
  errors: 0,
};

let redisClient = null;
let redisReady = false;
let redisLastError = null;

function initRedisClient() {
  const url = (process.env.REDIS_URL || '').trim();
  if (!url) {
    return null;
  }

  const isTls = url.startsWith('rediss://');
  const client = new Redis(url, {
    maxRetriesPerRequest: 1,
    connectTimeout: 2500,
    enableOfflineQueue: false,
    retryStrategy: (times) => Math.min(times * 500, 10000),
    ...(isTls ? { tls: { rejectUnauthorized: false } } : {}),
  });

  client.on('ready', () => {
    redisReady = true;
    redisLastError = null;
    console.log('[Cache] Redis connected and ready.');
  });

  client.on('error', (err) => {
    redisReady = false;
    redisLastError = err.message;
    stats.errors += 1;
    // Log once without crashing the API process
    console.warn('[Cache] Redis error (falling back cleanly):', err.message);
  });

  client.on('close', () => {
    redisReady = false;
  });

  return client;
}

redisClient = initRedisClient();

function isRedisActive() {
  return Boolean(redisClient && redisReady && redisClient.status === 'ready');
}

function evictExpiredMemory() {
  const now = Date.now();
  for (const [k, entry] of memoryStore.entries()) {
    if (entry.expiresAt <= now) {
      memoryStore.delete(k);
    }
  }
}

export async function cacheGet(key) {
  if (isRedisActive()) {
    try {
      const raw = await redisClient.get(key);
      if (raw !== null) {
        stats.hits += 1;
        return { value: JSON.parse(raw), backend: 'redis' };
      }
      stats.misses += 1;
      return { value: null, backend: 'redis' };
    } catch (err) {
      stats.errors += 1;
      redisLastError = err.message;
      // Fall through cleanly to DB (do not mix stale local memory when Redis URL is configured)
      stats.misses += 1;
      return { value: null, backend: 'db-fallback' };
    }
  }

  if (redisClient) {
    // REDIS_URL is configured but Redis is temporarily unavailable -> bypass directly to DB
    stats.misses += 1;
    return { value: null, backend: 'db-fallback' };
  }

  // No REDIS_URL configured -> use in-memory TTL store
  const entry = memoryStore.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    stats.hits += 1;
    return { value: JSON.parse(entry.raw), backend: 'memory' };
  }
  if (entry) {
    memoryStore.delete(key);
  }
  stats.misses += 1;
  return { value: null, backend: 'memory' };
}

export async function cacheSet(key, value, ttlSeconds = 60) {
  const raw = JSON.stringify(value);
  if (isRedisActive()) {
    try {
      await redisClient.set(key, raw, 'EX', ttlSeconds);
      stats.writes += 1;
      return true;
    } catch (err) {
      stats.errors += 1;
      redisLastError = err.message;
      return false;
    }
  }

  if (redisClient) {
    return false;
  }

  if (memoryStore.size >= MAX_MEMORY_ENTRIES) {
    evictExpiredMemory();
    if (memoryStore.size >= MAX_MEMORY_ENTRIES) {
      const oldestKey = memoryStore.keys().next().value;
      if (oldestKey) memoryStore.delete(oldestKey);
    }
  }
  memoryStore.set(key, { raw, expiresAt: Date.now() + ttlSeconds * 1000 });
  stats.writes += 1;
  return true;
}

export async function cacheDelPrefix(...prefixes) {
  let deleted = 0;

  if (isRedisActive()) {
    try {
      for (const prefix of prefixes) {
        const pattern = `${prefix}*`;
        let cursor = '0';
        do {
          const [nextCursor, keys] = await redisClient.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
          cursor = nextCursor;
          if (keys.length > 0) {
            deleted += await redisClient.del(...keys);
          }
        } while (cursor !== '0');
      }
      stats.invalidations += deleted;
      return deleted;
    } catch (err) {
      stats.errors += 1;
      redisLastError = err.message;
    }
  }

  for (const key of Array.from(memoryStore.keys())) {
    if (prefixes.some((p) => key.startsWith(p))) {
      memoryStore.delete(key);
      deleted += 1;
    }
  }
  stats.invalidations += deleted;
  return deleted;
}

/**
 * Execute a read-through Cache-Aside lookup and attach observability headers:
 *   X-Cache: HIT | MISS
 *   X-Cache-Backend: redis | memory | db-fallback
 */
export async function withCacheAside(res, key, ttlSeconds, fetcher) {
  const { value, backend } = await cacheGet(key);
  if (value !== null) {
    res.setHeader('X-Cache', 'HIT');
    res.setHeader('X-Cache-Backend', backend);
    return value;
  }

  const fresh = await fetcher();
  await cacheSet(key, fresh, ttlSeconds);
  res.setHeader('X-Cache', 'MISS');
  res.setHeader('X-Cache-Backend', backend);
  return fresh;
}

export async function getCacheHealth() {
  evictExpiredMemory();
  if (redisClient) {
    let pingOk = false;
    let latencyMs = null;
    if (isRedisActive()) {
      const t0 = Date.now();
      try {
        const pong = await redisClient.ping();
        pingOk = pong === 'PONG';
        latencyMs = Date.now() - t0;
      } catch (err) {
        redisLastError = err.message;
      }
    }
    return {
      configured: true,
      mode: pingOk ? 'redis' : 'db-fallback',
      connected: pingOk,
      status: redisClient.status,
      pingMs: latencyMs,
      lastError: pingOk ? null : redisLastError,
      stats: { ...stats },
    };
  }

  return {
    configured: false,
    mode: 'memory-fallback',
    connected: true,
    entries: memoryStore.size,
    stats: { ...stats },
  };
}

export async function closeCache() {
  if (redisClient) {
    try {
      await redisClient.quit();
    } catch {
      redisClient.disconnect();
    }
  }
  memoryStore.clear();
}

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function prefixesForPath(path) {
  if (path.includes('/demo/reset') || path.includes('/admin') || path.includes('/settings') || path.includes('/users')) {
    return ['ipms:'];
  }
  if (path.includes('/openings')) {
    return ['ipms:openings:', 'ipms:bootstrap:', 'ipms:reports:'];
  }
  if (path.includes('/companies')) {
    return ['ipms:companies:', 'ipms:bootstrap:', 'ipms:reports:', 'ipms:auth:user:'];
  }
  if (path.includes('/students')) {
    return ['ipms:bootstrap:', 'ipms:reports:', 'ipms:auth:user:'];
  }
  if (path.includes('/drives')) {
    return ['ipms:drives:', 'ipms:openings:', 'ipms:bootstrap:'];
  }
  return ['ipms:bootstrap:', 'ipms:reports:'];
}

/**
 * Middleware that automatically invalidates affected Cache-Aside keys before
 * sending a successful mutation response so subsequent reads never see stale data.
 */
export function cacheInvalidationMiddleware(req, res, next) {
  if (!MUTATION_METHODS.has(req.method) || req.path.startsWith('/auth')) {
    return next();
  }

  const origJson = res.json.bind(res);
  let invalidated = false;

  res.json = (body) => {
    if (!invalidated && res.statusCode < 400) {
      invalidated = true;
      const prefixes = prefixesForPath(req.originalUrl || req.path);
      return cacheDelPrefix(...prefixes)
        .catch(() => 0)
        .then(() => origJson(body));
    }
    return origJson(body);
  };

  return next();
}

