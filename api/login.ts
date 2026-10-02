import { checkPassword, safeNext, sessionCookie } from "../lib/auth.js";

// POST /api/login from the form on /login.
export default {
  async fetch(request: Request) {
    const url = new URL(request.url);
    if (request.method !== "POST") return Response.redirect(new URL("/login", url), 303);

    const form = await request.formData();
    const next = safeNext(String(form.get("next") ?? ""));
    if (await checkPassword(String(form.get("password") ?? ""))) {
      return new Response(null, {
        status: 303,
        headers: { Location: next, "Set-Cookie": await sessionCookie(url.protocol === "https:") },
      });
    }

    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    const back = new URL("/login", url);
    back.searchParams.set("error", "1");
    if (next !== "/") back.searchParams.set("next", next);
    return Response.redirect(back, 303);
  },
};
