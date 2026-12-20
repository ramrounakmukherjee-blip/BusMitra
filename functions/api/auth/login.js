import { createSession, json, safeUser, verifyPassword } from "../_auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Email sign-in is not configured on this deployment." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Please submit valid sign-in details." }, 400); }
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (!email || !password) return json({ error: "Enter your email and password." }, 400);
  try {
    const user = await env.DB.prepare("SELECT id, email, name, password_hash FROM users WHERE email = ? LIMIT 1").bind(email).first();
    if (!user?.password_hash || !(await verifyPassword(password, user.password_hash))) {
      return json({ error: "Email or password is incorrect." }, 401);
    }
    const cookie = await createSession(request, env, user);
    return json({ user: safeUser(user) }, 200, { "Set-Cookie": cookie });
  } catch {
    return json({ error: "Could not sign you in right now. Please try again." }, 500);
  }
}
