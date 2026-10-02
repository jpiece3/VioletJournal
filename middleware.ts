import { next } from "@vercel/functions";
import { isPublicPath, isSignedIn, passwordConfigured, passwordRequired } from "./lib/auth.js";

// Runs before every request (Vercel Routing Middleware). Static code bundles
// and the login page skip it; everything else needs the family password.
export const config = {
  matcher: ["/((?!assets/|login|floral-border|favicon|apple-touch-icon|og.jpg|robots.txt).*)"],
};

export default async function middleware(request: Request) {
  const url = new URL(request.url);
  if (isPublicPath(url.pathname) || !passwordRequired()) return next();

  if (!passwordConfigured()) {
    return new Response("This site has no password set yet (SITE_PASSWORD).", { status: 503 });
  }
  if (await isSignedIn(request)) return next();

  if (url.pathname.startsWith("/api/")) {
    return Response.json({ error: "Please sign in." }, { status: 401 });
  }
  const login = new URL("/login", url);
  if (url.pathname !== "/" || url.search) login.searchParams.set("next", url.pathname + url.search);
  return Response.redirect(login, 302);
}
