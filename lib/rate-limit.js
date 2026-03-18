// ─── In-Memory Rate Limiter ───
// Simple sliding-window rate limiter. Resets on redeploy (acceptable for launch).
// For production scale, replace with Redis (Upstash) or Vercel KV.

const store = new Map();

// Clean up expired entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now - entry.windowStart > entry.windowMs) {
      store.delete(key);
    }
  }
}, 10 * 60 * 1000);

/**
 * Check rate limit for a given key.
 * @param {string} key - Unique identifier (typically IP + endpoint)
 * @param {number} maxRequests - Max requests per window
 * @param {number} windowMs - Window size in milliseconds
 * @returns {{ allowed: boolean, remaining: number, resetAt: number }}
 */
export function checkRateLimit(key, maxRequests, windowMs) {
  const now = Date.now();
  let entry = store.get(key);

  if (!entry || now - entry.windowStart > windowMs) {
    // New window
    entry = { windowStart: now, count: 0, windowMs };
    store.set(key, entry);
  }

  entry.count++;

  const remaining = Math.max(0, maxRequests - entry.count);
  const resetAt = entry.windowStart + windowMs;

  return {
    allowed: entry.count <= maxRequests,
    remaining,
    resetAt,
  };
}

/**
 * Extract client IP from Next.js request headers.
 * Vercel sets x-forwarded-for; falls back to x-real-ip.
 */
export function getClientIP(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0].trim().slice(0, 45);
    // Validate IP format (IPv4 or IPv6 characters only)
    if (/^[\d.:a-fA-F]+$/.test(ip)) return ip;
    return "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    const ip = realIp.trim().slice(0, 45);
    if (/^[\d.:a-fA-F]+$/.test(ip)) return ip;
  }
  return "unknown";
}
