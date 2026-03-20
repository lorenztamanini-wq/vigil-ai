import { checkRateLimit, getClientIP } from "@/lib/rate-limit";

export async function POST(request) {
  // ── Body size limit ──
  const contentLength = parseInt(request.headers.get("content-length") || "0");
  if (contentLength > 10_000) return Response.json({ error: "Request too large." }, { status: 413 });

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });
  }

  // Rate limit: 3 submissions per IP per day
  const ip = getClientIP(request);
  const { allowed } = await checkRateLimit(`leads:${ip}`, 3, 24 * 60 * 60 * 1000);
  if (!allowed) {
    return Response.json({ error: "Too many submissions." }, { status: 429 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const { email, source, readiness_score, system_count } = body;

  if (!email || typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return Response.json({ error: "Valid email required." }, { status: 400 });
  }
  const safeSource = String(source || "unknown").replace(/[\r\n]/g, " ").slice(0, 50);

  // Always log for Vercel function logs (backup)
  console.log("[LEAD]", {
    email,
    source: safeSource,
    readiness_score,
    system_count,
    ip: ip.substring(0, ip.indexOf(".") + 4) + "***",
    timestamp: new Date().toISOString(),
  });

  // Send to Resend audience if configured
  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  const RESEND_AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID;

  if (RESEND_API_KEY && RESEND_AUDIENCE_ID) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(RESEND_API_KEY);
      await resend.contacts.create({
        email,
        audienceId: RESEND_AUDIENCE_ID,
        unsubscribed: false,
        firstName: source || "scanner",
      });
    } catch (err) {
      // Don't fail the request if Resend is down — lead is already logged
      console.error("[LEAD] Resend error:", err.message);
    }
  }

  return Response.json({ ok: true });
}
