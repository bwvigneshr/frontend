// SnapScribeCache.js
// Simple sessionStorage-based cache for SnapScribe results, with clear and edit support.

const CACHE_KEY = "snapscribe_results_v1";

// Helper to generate a cache key for each unique (image + mode + prompt)
function makeKey({ imageUrl, mode, prompt, customPrompt }) {
  // Only relevant fields, lowercase for consistency
  return [
    imageUrl || "",
    mode || "",
    (prompt || "").toLowerCase(),
    (customPrompt || "").toLowerCase()
  ].join("||");
}

// Get all cache (object form)
function getAllCache() {
  try {
    return JSON.parse(sessionStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

// Set all cache (object form)
function setAllCache(obj) {
  sessionStorage.setItem(CACHE_KEY, JSON.stringify(obj));
}

// Save a result to cache
export function saveResult({ imageUrl, mode, prompt, customPrompt, result }) {
  const cache = getAllCache();
  const key = makeKey({ imageUrl, mode, prompt, customPrompt });
  cache[key] = { result, ts: Date.now() };
  setAllCache(cache);
}

// Retrieve a result from cache
export function getCachedResult({ imageUrl, mode, prompt, customPrompt }) {
  const cache = getAllCache();
  const key = makeKey({ imageUrl, mode, prompt, customPrompt });
  return cache[key]?.result || null;
}

// Edit/update a cached result
export function editCachedResult({ imageUrl, mode, prompt, customPrompt, newResult }) {
  const cache = getAllCache();
  const key = makeKey({ imageUrl, mode, prompt, customPrompt });
  if (cache[key]) {
    cache[key].result = newResult;
    cache[key].ts = Date.now();
    setAllCache(cache);
  }
}

// Clear the cache
export function clearCache() {
  sessionStorage.removeItem(CACHE_KEY);
}