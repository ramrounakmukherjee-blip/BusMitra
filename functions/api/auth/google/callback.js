import { createSession, json, loginRedirect } from "../../_auth.js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  if (url.searchParams.has("error") || !state || !code) return loginRedirect(request, "google_cancelled");
  if (!env.DB || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return loginRedirect(request, "google_unavailable");

  try {
    const saved = await env.DB.prepare("SELECT code_verifier, expires_at FROM auth_oauth_states WHERE state = ? LIMIT 1").bind(state).first();
    await env.DB.prepare("DELETE FROM auth_oauth_states WHERE state = ?").bind(state).run();
    if (!saved || saved.expires_at <= Math.floor(Date.now() / 1000)) return loginRedirect(request, "google_state");

    const callback = new URL("/api/auth/google/callback", request.url).toString();
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        code,
        code_verifier: saved.code_verifier,
        grant_type: "authorization_code",
        redirect_uri: callback,
      }),
    });
    if (!tokenResponse.ok) return loginRedirect(request, "google_exchange");
    const tokens = await tokenResponse.json();
    if (!tokens.id_token) return loginRedirect(request, "google_identity");

    // Google's tokeninfo endpoint validates the ID token signature and claims.
    const verifyResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokens.id_token)}`);
    if (!verifyResponse.ok) return loginRedirect(request, "google_identity");
    const claims = await verifyResponse.json();
    const issuerOk = ["accounts.google.com", "https://accounts.google.com"].includes(claims.iss);
    const emailVerified = claims.email_verified === true || claims.email_verified === "true";
    if (claims.aud !== env.GOOGLE_CLIENT_ID || !issuerOk || Number(claims.exp) <= Math.floor(Date.now() / 1000) || !claims.sub || !emailVerified || !claims.email) {
      return loginRedirect(request, "google_identity");
    }

    const email = String(claims.email).toLowerCase();
    const name = String(claims.name || email.split("@")[0]).trim().slice(0, 80);
    let user = await env.DB.prepare("SELECT id, email, name, google_sub FROM users WHERE email = ? LIMIT 1").bind(email).first();
    if (!user) {
      const id = crypto.randomUUID();
      const now = Math.floor(Date.now() / 1000);
      await env.DB.prepare("INSERT INTO users (id, email, name, google_sub, created_at) VALUES (?, ?, ?, ?, ?)")
        .bind(id, email, name, claims.sub, now).run();
      user = { id, email, name, google_sub: claims.sub };
    } else if (user.google_sub && user.google_sub !== claims.sub) {
      return loginRedirect(request, "google_account_conflict");
    } else if (!user.google_sub) {
      await env.DB.prepare("UPDATE users SET google_sub = ? WHERE id = ?").bind(claims.sub, user.id).run();
    }

    const cookie = await createSession(request, env, user);
    const response = loginRedirect(request, null);
    response.headers.append("Set-Cookie", cookie);
    return response;
  } catch {
    return loginRedirect(request, "google_server");
  }
}
