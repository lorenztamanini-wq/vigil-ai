import { auth, clerkClient } from "@clerk/nextjs/server";

const KV_AVAILABLE = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

export async function POST() {
  const { userId } = await auth();
  if (!userId) return Response.json({ verified: false }, { status: 401 });

  if (!KV_AVAILABLE) return Response.json({ verified: false });

  try {
    const { kv } = await import("@vercel/kv");

    // Check 1: user record has hasPaid
    const userData = await kv.get(`user:${userId}`);
    if (userData?.hasPaid === true) {
      return Response.json({ verified: true });
    }

    // Check 2: fallback — look up purchase by email (webhook may have stored it there)
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);
    const email = user.emailAddresses?.[0]?.emailAddress?.toLowerCase()?.trim();

    if (email) {
      const purchaseByEmail = await kv.get(`purchase:${email}`);
      if (purchaseByEmail) {
        // Link the payment to the user record so future checks are fast
        await kv.set(`user:${userId}`, {
          ...userData,
          hasPaid: true,
          email,
          linkedAt: new Date().toISOString(),
          linkedBy: "verify-purchase-fallback",
        });
        console.log("[verify-purchase] Linked purchase to userId via email fallback:", userId);
        return Response.json({ verified: true });
      }
    }

    return Response.json({ verified: false });
  } catch {
    return Response.json({ verified: false });
  }
}
