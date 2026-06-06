import { getSession, createSession } from "@/lib/sessionStore";

export async function GET(_req, ctx) {
  const { sessionId } = await ctx.params;
  const session = getSession(sessionId);
  return Response.json(session);
}

export async function POST(_req, ctx) {
  const { sessionId } = await ctx.params;
  createSession(sessionId);
  return Response.json({ ok: true });
}
