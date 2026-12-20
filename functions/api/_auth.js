const SESSION_COOKIE = "busmitra_session";
const SESSION_DAYS = 30;
const encoder = new TextEncoder();

export function json(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function randomToken(bytes = 32) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...data)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function cookieValue(request, name) {
  const cookies = request.headers.get("Cookie") || "";
  for (const part of cookies.split(";")) {
    const index = part.indexOf("=");
    if (index > 0 && part.slice(0, index).trim() === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return null;
}

export function sessionCookie(request, token, maxAge = SESSION_DAYS * 24 * 60 * 60) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export async function currentUser(request, env) {
  if (!env.DB) return null;
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await digest(token);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name
       FROM auth_sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ? LIMIT 1`
  ).bind(tokenHash, Math.floor(Date.now() / 1000)).first();
  return row || null;
}

export async function createSession(request, env, user) {
  const token = randomToken();
  const tokenHash = await digest(token);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM auth_sessions WHERE expires_at <= ?").bind(now).run();
  await env.DB.prepare(
    "INSERT INTO auth_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).bind(tokenHash, user.id, now + SESSION_DAYS * 24 * 60 * 60, now).run();
  return sessionCookie(request, token);
}

export async function hashPassword(password, salt = randomToken(16)) {
  const iterations = 210000;
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations }, key, 256);
  const hash = btoa(String.fromCharCode(...new Uint8Array(bits))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  return `pbkdf2-sha256$${iterations}$${salt}$${hash}`;
}

export async function verifyPassword(password, stored) {
  if (!stored) return false;
  const [algorithm, rounds, salt, expected] = stored.split("$");
  if (algorithm !== "pbkdf2-sha256" || !Number.isInteger(Number(rounds)) || Number(rounds) < 100000 || Number(rounds) > 500000) return false;
  const actual = (await hashPassword(password, salt)).split("$")[3];
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) difference |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  return difference === 0;
}

export function safeUser(row) {
  return { id: row.id, email: row.email, name: row.name };
}

export function loginRedirect(request, error) {
  const url = new URL("/", request.url);
  url.searchParams.set(error ? "auth_error" : "auth", error || "success");
  return Response.redirect(url.toString(), 302);
}
