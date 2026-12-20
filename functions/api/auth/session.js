import { currentUser, json, safeUser } from "../_auth.js";

export async function onRequestGet({ request, env }) {
  try {
    const user = await currentUser(request, env);
    return json({ user: user ? safeUser(user) : null });
  } catch {
    return json({ user: null, authAvailable: false }, 200, { "Cache-Control": "no-store" });
  }
}
