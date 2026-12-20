import { createSession, hashPassword, json, safeUser } from "../_auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Email sign-in is not configured on this deployment." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Please submit valid form details." }, 400); }
  const name = String(body?.name || "").trim().replace(/\s+/g, " ");
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (name.length < 2 || name.length > 80) return json({ error: "Enter your name (2–80 characters)." }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (password.length < 12 || password.length > 128) return json({ error: "Use a password between 12 and 128 characters." }, 400);
  try {
    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(password);
    const now = Math.floor(Date.now() / 1000);
    const inserted = await env.DB.prepare(
      "INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
    ).bind(id, email, name, passwordHash, now).run();
    if (!inserted.meta?.changes) return json({ error: "An account with that email already exists. Try signing in instead." }, 409);
    const user = { id, email, name };
    const cookie = await createSession(request, env, user);
    return json({ user: safeUser(user) }, 201, { "Set-Cookie": cookie });
  } catch {
    return json({ error: "Could not create your account. Please try again." }, 500);
  }
}
