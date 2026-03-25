import { auth } from "@clerk/nextjs/server";

const KV_AVAILABLE = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  // Verify user has paid (Assessment or Pro)
  let hasPaid = false;
  if (process.env.NEXT_PUBLIC_DEV_UNLOCK === "true") hasPaid = true;
  else if (KV_AVAILABLE) {
    try {
      const { kv } = await import("@vercel/kv");
      const userData = await kv.get(`user:${userId}`);
      hasPaid = userData?.hasPaid === true;
    } catch (_) {}
  }
  if (!hasPaid) return Response.json({ error: "Payment required." }, { status: 403 });

  const contentLength = parseInt(request.headers.get("content-length") || "0");
  if (contentLength > 500_000) return Response.json({ error: "Request too large." }, { status: 413 });

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.includes("application/json"))
    return Response.json({ error: "Content-Type must be application/json." }, { status: 415 });

  let body;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const { html, filename } = body;
  if (!html) return Response.json({ error: "No HTML provided." }, { status: 400 });

  // If PDFShift API key is configured, use it for reliable server-side PDF
  const pdfshiftKey = process.env.PDFSHIFT_API_KEY;
  if (pdfshiftKey) {
    try {
      const res = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Basic ${Buffer.from(`api:${pdfshiftKey}`).toString("base64")}`,
        },
        body: JSON.stringify({
          source: html,
          format: "A4",
          margin: "0",
          use_print: true,
          delay: 2000,
        }),
      });
      if (res.ok) {
        const pdfBuffer = await res.arrayBuffer();
        return new Response(pdfBuffer, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename || "vigil-ai-report.pdf"}"`,
          },
        });
      }
      console.error("PDFShift response error:", res.status);
    } catch (err) {
      console.error("PDFShift error:", err);
    }
  }

  // No server PDF available — signal client to use html2pdf.js fallback
  return Response.json({ fallback: true, message: "Server PDF unavailable — use client fallback." });
}
