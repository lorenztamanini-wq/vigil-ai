import { auth } from "@clerk/nextjs/server";

const KV_AVAILABLE = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  if (!KV_AVAILABLE) {
    return Response.json({ scans: [], hasPaid: false, scanCount: 0 });
  }

  try {
    const { kv } = await import("@vercel/kv");
    const userData = await kv.get(`user:${userId}`) || {};
    return Response.json({
      scans: userData.scans || [],
      hasPaid: userData.hasPaid || false,
      scanCount: userData.scanCount || 0,
      orderId: userData.orderId || null,
    });
  } catch {
    return Response.json({ scans: [], hasPaid: false, scanCount: 0 });
  }
}

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json"))
    return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });

  const body = await request.json().catch(() => ({}));

  if (!KV_AVAILABLE) return Response.json({ ok: true });

  // Whitelist allowed fields — NEVER let client set hasPaid, orderId, paidAt
  const safeFields = {};
  if (body.email && typeof body.email === "string") safeFields.email = body.email;

  try {
    const { kv } = await import("@vercel/kv");
    const existing = await kv.get(`user:${userId}`) || {};
    const updated = { ...existing, ...safeFields, userId };
    await kv.set(`user:${userId}`, updated);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Failed to update user data." }, { status: 500 });
  }
}
