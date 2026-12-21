const crypto = require('crypto');

const DEFAULT_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;

const cacheStore = new Map();
const inFlightRequests = new Map();
let cacheEpoch = Date.now();
let cacheGeneration = 1;

function pruneExpiredOrOverflow() {
  const now = Date.now();
  for (const [key, entry] of cacheStore.entries()) {
    if (entry.expiresAt <= now) {
      cacheStore.delete(key);
    }
  }
  while (cacheStore.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cacheStore.keys().next().value;
    if (!oldestKey) break;
    cacheStore.delete(oldestKey);
  }
}

function buildEtag(generation, payload) {
  const digest = crypto
    .createHash('sha1')
    .update(JSON.stringify(payload))
    .digest('base64url')
    .slice(0, 16);
  return `W/"${cacheEpoch}-${generation}-${digest}"`;
}

async function resolveWithCache(cacheKey, loaderFn, ttlMs = DEFAULT_TTL_MS) {
  const now = Date.now();
  const cached = cacheStore.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached;
  }

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const startGeneration = cacheGeneration;
  const loadPromise = Promise.resolve()
    .then(loaderFn)
    .then((payload) => {
      const entry = {
        payload,
        etag: buildEtag(startGeneration, payload),
        expiresAt: Date.now() + ttlMs,
      };
      // Avoid writing stale result if an Admin write invalidated cache mid-flight
      if (cacheGeneration === startGeneration) {
        pruneExpiredOrOverflow();
        cacheStore.set(cacheKey, entry);
      }
      return entry;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  inFlightRequests.set(cacheKey, loadPromise);
  return loadPromise;
}

function stripMatchingIfNoneMatch(headerVal) {
  if (!headerVal || typeof headerVal !== 'string') return [];
  return headerVal
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

async function sendPublicCachedJson(
  req,
  res,
  { cacheKey, loaderFn, cacheControl = 'public, max-age=0, must-revalidate', ttlMs = DEFAULT_TTL_MS }
) {
  const entry = await resolveWithCache(cacheKey, loaderFn, ttlMs);

  res.set('ETag', entry.etag);
  res.set('Cache-Control', cacheControl);
  res.set('Vary', 'Accept-Encoding');

  const clientEtags = stripMatchingIfNoneMatch(req.headers['if-none-match']);
  if (clientEtags.includes(entry.etag) || clientEtags.includes('*')) {
    return res.status(304).end();
  }

  return res.status(200).json(entry.payload);
}

function invalidatePublicCache(prefix) {
  cacheGeneration += 1;
  if (!prefix) {
    cacheStore.clear();
    return;
  }
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key);
    }
  }
}

module.exports = {
  invalidatePublicCache,
  resolveWithCache,
  sendPublicCachedJson,
};
