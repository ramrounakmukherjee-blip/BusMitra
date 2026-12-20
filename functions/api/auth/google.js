import { json, randomToken } from "../_auth.js";

export async function onRequestGet({ request, env }) {
  if (!env.DB || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return json({ error: "Google sign-in is not configured on this deployment." }, 503);
  }
  const state = randomToken(24);
  const verifier = randomToken(48);
  const expiresAt = Math.floor(Date.now() / 1000) + 600;
  try {
    await env.DB.prepare("DELETE FROM auth_oauth_states WHERE expires_at <= ?").bind(Math.floor(Date.now() / 1000)).run();
    await env.DB.prepare("INSERT INTO auth_oauth_states (state, code_verifier, expires_at) VALUES (?, ?, ?)")
      .bind(state, verifier, expiresAt).run();
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
    const callback = new URL("/api/auth/google/callback", request.url).toString();
    const authorize = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorize.search = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: callback,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
      prompt: "select_account",
    }).toString();
    return Response.redirect(authorize.toString(), 302);
  } catch {
    return json({ error: "Could not start Google sign-in. Please try again." }, 500);
  }
}
