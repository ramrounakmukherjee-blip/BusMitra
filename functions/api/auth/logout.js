import { currentUser, json, sessionCookie } from "../_auth.js";

export async function onRequestPost({ request, env }) {
  try {
    if (env.DB) {
      const token = (request.headers.get("Cookie") || "").split(";").map((part) => part.trim()).find((part) => part.startsWith("busmitra_session="))?.slice("busmitra_session=".length);
      const user = await currentUser(request, env);
      if (token && user) {
        const raw = decodeURIComponent(token);
        const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
        const tokenHash = btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
        await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run();
      }
    }
    return json({ success: true }, 200, { "Set-Cookie": sessionCookie(request, "", 0) });
  } catch {
    return json({ error: "Could not sign out right now." }, 500);
  }
}
