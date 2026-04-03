import { createHmac, timingSafeEqual } from "crypto";

/**
 * Paddle webhook endpoint for server-side payment verification.
 *
 * Setup:
 * 1. In Paddle dashboard → Developer Tools → Notifications
 * 2. URL: https://vigilaiact.com/api/webhook
 * 3. Events: transaction.completed
 * 4. Copy the webhook secret → add as PADDLE_WEBHOOK_SECRET in .env.local / Vercel
 */

// In-memory deduplication for replay attack prevention (cleared after 6 min)
const processedEvents = new Set();

/**
 * Verify Paddle webhook signature (HMAC-SHA256).
 * Paddle signs the raw body with the webhook secret and sends it in `paddle-signature` header.
 * Format: ts=TIMESTAMP;h1=HASH
 */
function verifyPaddleSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader || !secret) return false;

  // Parse ts= and h1= from the header
  const parts = {};
  for (const part of signatureHeader.split(";")) {
    const [key, val] = part.split("=");
    if (key && val) parts[key.trim()] = val.trim();
  }

  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;

  // Reject timestamps older than 5 minutes (replay protection)
  const timestampAge = Math.abs(Date.now() / 1000 - parseInt(ts, 10));
  if (timestampAge > 300) return false;

  // Compute expected signature: HMAC-SHA256(ts:rawBody)
  const signedPayload = `${ts}:${rawBody}`;
  const expectedHash = createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");

  const sigBuf = Buffer.from(h1, "utf8");
  const expectedBuf = Buffer.from(expectedHash, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(sigBuf, expectedBuf);
}

export async function POST(request) {
  const contentLength = parseInt(request.headers.get("content-length") || "0");
  if (contentLength > 50_000) return Response.json({ error: "Request too large." }, { status: 413 });

  const WEBHOOK_SECRET = process.env.PADDLE_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("[WEBHOOK] PADDLE_WEBHOOK_SECRET not configured");
    return Response.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // Read raw body for signature verification
  const rawBody = await request.text();
  const signatureHeader = request.headers.get("paddle-signature");

  if (!signatureHeader) {
    return Response.json({ error: "Missing signature" }, { status: 401 });
  }

  // Verify HMAC-SHA256 signature
  if (!verifyPaddleSignature(rawBody, signatureHeader, WEBHOOK_SECRET)) {
    console.error("[WEBHOOK] Invalid Paddle signature");
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Parse verified payload
  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Deduplicate: reject already-processed event IDs
  const eventId = payload.event_id;
  if (eventId && processedEvents.has(eventId)) {
    return Response.json({ received: true });
  }
  if (eventId) {
    processedEvents.add(eventId);
    setTimeout(() => processedEvents.delete(eventId), 6 * 60 * 1000);
  }

  const eventType = payload.event_type;

  if (eventType === "transaction.completed") {
    const data = payload.data;
    const email = data?.customer?.email?.toLowerCase()?.trim()
      || data?.billing_details?.email?.toLowerCase()?.trim();
    const transactionId = data?.id;

    console.log("[WEBHOOK] Transaction completed:", {
      transaction_id: transactionId,
      email: email ? email.slice(0, 3) + "****" : null,
      status: data?.status,
      total: data?.details?.totals?.total,
      currency: data?.currency_code,
    });

    // Store purchase if transaction is completed
    if (email) {
      try {
        const { kv } = await import("@vercel/kv");
        // Store by email — this is the critical record, must succeed
        await kv.set(`purchase:${email}`, "1", { ex: 60 * 60 * 24 * 365 });
        console.log("[WEBHOOK] Purchase stored for transaction:", transactionId);

        // Also store on user record if we can look up userId from email via Clerk
        // This is awaited (not fire-and-forget) to ensure it completes before function exits
        const clerkSecretKey = process.env.CLERK_SECRET_KEY;
        if (clerkSecretKey && !clerkSecretKey.includes("placeholder")) {
          try {
            const clerkRes = await fetch(`https://api.clerk.com/v1/users?email_address=${encodeURIComponent(email)}`, {
              headers: { Authorization: `Bearer ${clerkSecretKey}` },
            });
            const users = await clerkRes.json();
            if (users[0]?.id) {
              const clerkUserId = users[0].id;
              const existing = await kv.get(`user:${clerkUserId}`) || {};
              await kv.set(`user:${clerkUserId}`, {
                ...existing,
                hasPaid: true,
                orderId: transactionId || null,
                paidAt: new Date().toISOString(),
                email,
              });
              console.log("[WEBHOOK] Payment linked to Clerk userId:", clerkUserId);
            }
          } catch (clerkErr) {
            // Non-critical — purchase:{email} is already stored as fallback
            console.error("[WEBHOOK] Clerk userId lookup failed:", clerkErr.message);
          }
        }
      } catch (err) {
        // CRITICAL: KV write failed — return 500 so Paddle retries
        console.error("[WEBHOOK] KV store FAILED — returning 500 for retry:", err.message);
        return Response.json({ error: "Storage error" }, { status: 500 });
      }
    } else {
      console.error("[WEBHOOK] No email in transaction payload:", transactionId);
      // Still return 200 — can't store without email, retrying won't help
    }
  }

  return Response.json({ received: true });
}
