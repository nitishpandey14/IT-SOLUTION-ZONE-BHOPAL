const STORAGE_PREFIX = 'itsz_pub_cache_v1:';
const MAX_FALLBACK_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours fallback retention
const DEFAULT_FRESH_TTL_MS = 60 * 1000; // 60 seconds same-tab navigation freshness

const memoryCache = new Map();
const inFlightRequests = new Map();

function readFromStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.data === undefined) return null;
    const savedAt = Number(parsed.savedAt || 0);
    if (savedAt > 0 && Date.now() - savedAt > MAX_FALLBACK_AGE_MS) {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return null;
    }
    return { data: parsed.data, savedAt };
  } catch {
    return null;
  }
}

function writeToStorage(key, entry) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-browsing storage restrictions
  }
}

export function readCachedSnapshot(key) {
  const mem = memoryCache.get(key);
  if (mem) return mem.data;

  const stored = readFromStorage(key);
  if (stored) {
    // loadedFromStorage only -> fetchedInSession remains false so initial page load revalidates
    memoryCache.set(key, {
      data: stored.data,
      savedAt: stored.savedAt,
      fetchedAt: 0,
    });
    return stored.data;
  }

  return null;
}

export function writeCachedSnapshot(key, data) {
  const now = Date.now();
  const entry = {
    data,
    savedAt: now,
    fetchedAt: now,
  };
  memoryCache.set(key, entry);
  writeToStorage(key, { data, savedAt: now });
  return data;
}

export function isCacheFreshInSession(key, freshTtlMs = DEFAULT_FRESH_TTL_MS) {
  const mem = memoryCache.get(key);
  if (!mem || !mem.fetchedAt) return false;
  return Date.now() - mem.fetchedAt < freshTtlMs;
}

export function revalidateCachedResource(
  key,
  fetcher,
  { force = false, freshTtlMs = DEFAULT_FRESH_TTL_MS } = {}
) {
  if (!force && isCacheFreshInSession(key, freshTtlMs)) {
    return Promise.resolve(memoryCache.get(key).data);
  }

  const existing = inFlightRequests.get(key);
  if (existing) {
    return existing;
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      writeCachedSnapshot(key, data);
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}
