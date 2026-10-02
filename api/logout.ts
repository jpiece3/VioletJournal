import { clearedCookie } from "../lib/auth.js";

// GET /api/logout: forget this browser.
export default {
  fetch(request: Request) {
    const url = new URL(request.url);
    return new Response(null, {
      status: 303,
      headers: { Location: "/login", "Set-Cookie": clearedCookie(url.protocol === "https:") },
    });
  },
};
