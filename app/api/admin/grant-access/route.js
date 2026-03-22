import { auth, clerkClient } from "@clerk/nextjs/server";

const KV_AVAILABLE = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

// One-time admin endpoint to grant full access to a specific account.
// Protected: only the account itself can grant itself access (requires being logged in).
// After using, you can delete this file.

const ADMIN_EMAILS = [
  "vigilaiact@gmail.com",
];

export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Not logged in" }, { status: 401 });

  if (!KV_AVAILABLE) return Response.json({ error: "KV not configured" }, { status: 500 });

  // Verify this user's email is in the admin list
  const clerk = await clerkClient();
  const user = await clerk.users.getUser(userId);
  const userEmail = user.emailAddresses?.[0]?.emailAddress?.toLowerCase();

  if (!ADMIN_EMAILS.includes(userEmail)) {
    return Response.json({ error: "Not authorized", email: userEmail }, { status: 403 });
  }

  try {
    const { kv } = await import("@vercel/kv");
    const existing = (await kv.get(`user:${userId}`)) || {};

    await kv.set(`user:${userId}`, {
      ...existing,
      hasPaid: true,
      plan: "assessment",
      email: userEmail,
      grantedAt: new Date().toISOString(),
      grantedBy: "admin-script",
    });

    return Response.json({
      ok: true,
      message: `Assessment access granted to ${userEmail}`,
      userId,
      plan: "assessment",
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
