// One shared password for the family. A session is a signed cookie, so no
// server-side store is needed. The signing key includes the password, so
// changing SITE_PASSWORD signs everyone out.

const COOKIE = "violet_session";
const MAX_AGE = 60 * 60 * 24 * 90; // 90 days
const encoder = new TextEncoder();

// Paths anyone can load: the login page and what it needs, plus the app's
// static shell (code and styles, no journal data).
const PUBLIC_PATH = /^\/(?:login(?:\.html)?$|api\/log(?:in|out)$|assets\/|floral-border\.webp$|favicon\.png$|apple-touch-icon\.png$|og\.jpg$|robots\.txt$)/;

export function isPublicPath(pathname: string) {
  return PUBLIC_PATH.test(pathname);
}

/** On Vercel the password is mandatory; locally it is only on when set. */
export function passwordRequired() {
  return Boolean(process.env.SITE_PASSWORD) || process.env.VERCEL === "1";
}

export function passwordConfigured() {
  return Boolean(process.env.SITE_PASSWORD);
}

async function sign(data: string): Promise<string> {
  const secret = `${process.env.SESSION_SECRET ?? ""}|${process.env.SITE_PASSWORD ?? ""}`;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(data)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function sameString(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(attempt: string) {
  const password = process.env.SITE_PASSWORD;
  if (!password) return false;
  // Compare signatures, not the raw strings, so timing says nothing about the password.
  return sameString(await sign(`pw:${attempt}`), await sign(`pw:${password}`));
}

export async function sessionCookie(secure: boolean) {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  const value = `${expires}.${await sign(`session:${expires}`)}`;
  return `${COOKIE}=${value}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function clearedCookie(secure: boolean) {
  return `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export async function isSignedIn(request: Request) {
  if (!passwordConfigured()) return false;
  const cookie = request.headers.get("cookie") ?? "";
  const value = cookie.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) * 1000 < Date.now()) return false;
  return sameString(signature, await sign(`session:${expires}`));
}

/** Only same-site paths are allowed as a post-login destination. */
export function safeNext(path: string | null | undefined) {
  return path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : "/";
}
