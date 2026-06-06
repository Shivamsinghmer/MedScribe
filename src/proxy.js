import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/auth/setup(.*)",
  "/api/auth/redirect(.*)",
  "/api/webhooks(.*)",
  "/session(.*)",
  "/auth(.*)",
]);

// Only enforce authentication — NOT role. Role checks belong in the pages
// themselves (client-side via useUser), not here in the proxy where the JWT
// may be stale right after publicMetadata is updated.
export const proxy = clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) return NextResponse.next();

  const { userId } = await auth();

  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
