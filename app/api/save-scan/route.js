import { auth } from "@clerk/nextjs/server";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";

const KV_AVAILABLE = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const contentLength = parseInt(request.headers.get("content-length") || "0");
  if (contentLength > 200_000)
    return Response.json({ error: "Request too large." }, { status: 413 });

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json"))
    return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });

  const ip = getClientIP(request);
  const { allowed } = await checkRateLimit(`save-scan:${ip}`, 20, 24 * 60 * 60 * 1000);
  if (!allowed) return Response.json({ error: "Rate limit exceeded." }, { status: 429 });

  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const { results, companyInfo } = body;
  if (!results || !companyInfo) return Response.json({ error: "Missing data." }, { status: 400 });

  const scanId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const newScan = {
    id: scanId,
    date: new Date().toISOString(),
    company: { name: companyInfo.name, industry: companyInfo.industry, size: companyInfo.size },
    score: results.overall_readiness_score || 0,
    systemCount: results.systems?.length || 0,
    riskDistribution: (results.systems || []).reduce((acc, s) => {
      acc[s.risk_tier] = (acc[s.risk_tier] || 0) + 1; return acc;
    }, {}),
    results,
  };

  if (!KV_AVAILABLE) return Response.json({ scanId, saved: false });

  try {
    const { kv } = await import("@vercel/kv");
    const userData = await kv.get(`user:${userId}`) || {};
    const scans = userData.scans || [];
    scans.push(newScan);
    // Keep max 50 scans per user
    if (scans.length > 50) scans.splice(0, scans.length - 50);
    await kv.set(`user:${userId}`, {
      ...userData,
      userId,
      scans,
      scanCount: scans.length,
    });
    return Response.json({ scanId, saved: true });
  } catch (err) {
    console.error("[SAVE-SCAN] KV error:", err.message);
    return Response.json({ scanId, saved: false, error: "Storage error" }, { status: 500 });
  }
}
