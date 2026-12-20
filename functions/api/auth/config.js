// GET /api/auth/config · expose availability only; never return secrets.
export async function onRequestGet({ env }) {
  return Response.json({
    emailPassword: Boolean(env.DB),
    google: Boolean(env.DB && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  });
}
