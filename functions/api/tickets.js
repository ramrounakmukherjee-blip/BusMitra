// GET /api/tickets · recent tickets stored in D1
export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      "SELECT * FROM tickets ORDER BY created_at DESC LIMIT 20"
    ).all();
    return Response.json({ tickets: results });
  } catch (err) {
    return Response.json({ error: "Could not load tickets", detail: String(err) }, { status: 500 });
  }
}
