// PATCH /api/tickets/:id · conductor mode marks a ticket as USED
export async function onRequestPatch({ params, env }) {
  try {
    const result = await env.DB.prepare(
      "UPDATE tickets SET status = 'USED' WHERE id = ? AND status = 'ACTIVE'"
    )
      .bind(params.id)
      .run();
    return Response.json({
      success: true,
      id: params.id,
      changed: result.meta?.changes ?? 0,
    });
  } catch (err) {
    return Response.json({ error: "Validation failed", detail: String(err) }, { status: 500 });
  }
}
