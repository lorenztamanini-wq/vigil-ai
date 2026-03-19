import { createHmac, timingSafeEqual } from "crypto";

/**
 * LemonSqueezy webhook endpoint for server-side payment verification.
 *
 * Setup:
 * 1. In LemonSqueezy dashboard → Settings → Webhooks
 * 2. URL: https://vigilaiact.com/api/webhook
 * 3. Events: order_created
 * 4. Copy the signing secret → add as LEMONSQUEEZY_WEBHOOK_SECRET in .env.local / Vercel
 */

// In-memory deduplication for replay attack prevention (cleared after 6 min)
const processedEvents = new Set();

export async function POST(request) {
  const contentLength = parseInt(request.headers.get("content-length") || "0");
  if (contentLength > 50_000) return Response.json({ error: "Request too large." }, { status: 413 });

  const WEBHOOK_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("[WEBHOOK] LEMONSQUEEZY_WEBHOOK_SECRET not configured");
    return Response.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // Read raw body for signature verification
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!signature) {
    return Response.json({ error: "Missing signature" }, { status: 401 });
  }

  // Verify HMAC-SHA256 signature (timing-safe comparison)
  const expectedSignature = createHmac("sha256", WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    console.error("[WEBHOOK] Invalid signature");
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  // Parse verified payload
  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Reject events older than 5 minutes (replay attack prevention)
  const eventTimestamp = payload.meta?.event_created_at
    ? new Date(payload.meta.event_created_at).getTime()
    : null;
  if (eventTimestamp && Date.now() - eventTimestamp > 5 * 60 * 1000) {
    console.warn("Webhook rejected: event timestamp too old", payload.meta?.event_created_at);
    return Response.json({ error: "Event expired." }, { status: 400 });
  }

  // Deduplicate: reject already-processed event IDs
  const eventId = payload.data?.id;
  if (eventId && processedEvents.has(eventId)) {
    return Response.json({ received: true });
  }
  if (eventId) {
    processedEvents.add(eventId);
    setTimeout(() => processedEvents.delete(eventId), 6 * 60 * 1000);
  }

  const eventName = payload.meta?.event_name;

  if (eventName === "order_created") {
    const order = payload.data?.attributes;
    const email = order?.user_email?.toLowerCase()?.trim();
    const status = order?.status;

    console.log("[WEBHOOK] Order created:", {
      order_id: eventId,
      email: email ? email.slice(0, 3) + "****" : null,
      total: order?.total_formatted,
      status,
      created_at: order?.created_at,
    });

    // Only store if order is paid
    if (email && status === "paid") {
      try {
        const { kv } = await import("@vercel/kv");
        // Store by email as fallback (existing)
        await kv.set(`purchase:${email}`, "1", { ex: 60 * 60 * 24 * 365 });
        console.log("[WEBHOOK] Purchase stored for order:", eventId);

        // Also store on user record if we can look up userId from email via Clerk
        const clerkSecretKey = process.env.CLERK_SECRET_KEY;
        if (clerkSecretKey && !clerkSecretKey.includes("placeholder")) {
          fetch(`https://api.clerk.com/v1/users?email_address=${encodeURIComponent(email)}`, {
            headers: { Authorization: `Bearer ${clerkSecretKey}` },
          })
            .then(r => r.json())
            .then(async (users) => {
              if (users[0]?.id) {
                const clerkUserId = users[0].id;
                const existing = await kv.get(`user:${clerkUserId}`) || {};
                await kv.set(`user:${clerkUserId}`, {
                  ...existing,
                  hasPaid: true,
                  orderId: eventId || null,
                  paidAt: new Date().toISOString(),
                });
                console.log("[WEBHOOK] Payment linked to Clerk userId:", clerkUserId);
              }
            })
            .catch(err => console.error("[WEBHOOK] Clerk userId lookup failed:", err.message));
        }
      } catch (err) {
        console.error("[WEBHOOK] KV store error:", err.message);
      }
    }
  }

  return Response.json({ received: true });
}
