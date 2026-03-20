// ─── Rate Limiter with Vercel KV (Redis) ───
// Uses Vercel KV for persistent rate limiting across serverless instances.
// Falls back to in-memory store for local dev (when KV env vars are missing).

let kv = null;

async function getKV() {
  if (kv) return kv;
  // Only use KV if env vars are present (i.e. deployed on Vercel with KV connected)
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      const { kv: kvClient } = await import("@vercel/kv");
      kv = kvClient;
      return kv;
    } catch {
      console.warn("[rate-limit] @vercel/kv import failed, using in-memory fallback");
    }
  }
  return null;
}

// ─── In-memory fallback (local dev) ───
const memStore = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memStore) {
    if (now - entry.windowStart > entry.windowMs) {
      memStore.delete(key);
    }
  }
}, 10 * 60 * 1000);

function checkRateLimitMemory(key, maxRequests, windowMs) {
  const now = Date.now();
  let entry = memStore.get(key);

  if (!entry || now - entry.windowStart > windowMs) {
    entry = { windowStart: now, count: 0, windowMs };
    memStore.set(key, entry);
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

// ─── KV-backed rate limiter ───
async function checkRateLimitKV(kvClient, key, maxRequests, windowMs) {
  const kvKey = `rl:${key}`;
  const windowSeconds = Math.ceil(windowMs / 1000);

  try {
    // Increment counter; if key is new, INCR creates it with value 1
    const count = await kvClient.incr(kvKey);

    // If this is the first request in the window, set expiry
    if (count === 1) {
      await kvClient.expire(kvKey, windowSeconds);
    }

    // Get TTL to calculate resetAt
    const ttl = await kvClient.ttl(kvKey);
    const resetAt = Date.now() + (ttl > 0 ? ttl * 1000 : windowMs);
    const remaining = Math.max(0, maxRequests - count);

    return {
      allowed: count <= maxRequests,
      remaining,
      resetAt,
    };
  } catch (err) {
    console.error("[rate-limit] KV error, falling back to allow:", err.message);
    // On KV error, allow the request (fail open) rather than blocking users
    return { allowed: true, remaining: maxRequests, resetAt: Date.now() + windowMs };
  }
}

/**
 * Check rate limit for a given key.
 * Uses Vercel KV in production, in-memory in local dev.
 * @param {string} key - Unique identifier (typically IP + endpoint)
 * @param {number} maxRequests - Max requests per window
 * @param {number} windowMs - Window size in milliseconds
 * @returns {Promise<{ allowed: boolean, remaining: number, resetAt: number }>}
 */
export async function checkRateLimit(key, maxRequests, windowMs) {
  const kvClient = await getKV();

  if (kvClient) {
    return checkRateLimitKV(kvClient, key, maxRequests, windowMs);
  }

  // Fallback to in-memory for local dev
  return checkRateLimitMemory(key, maxRequests, windowMs);
}

/**
 * Extract client IP from Next.js request headers.
 * Vercel sets x-forwarded-for; falls back to x-real-ip.
 */
export function getClientIP(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0].trim().slice(0, 45);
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
