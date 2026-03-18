import { auth } from "@clerk/nextjs/server";

const KV_AVAILABLE = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

export async function POST() {
  const { userId } = await auth();
  if (!userId) return Response.json({ verified: false }, { status: 401 });

  if (!KV_AVAILABLE) return Response.json({ verified: false });

  try {
    const { kv } = await import("@vercel/kv");
    const userData = await kv.get(`user:${userId}`);
    return Response.json({ verified: userData?.hasPaid === true });
  } catch {
    return Response.json({ verified: false });
  }
}
