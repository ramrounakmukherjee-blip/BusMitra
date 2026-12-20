// POST /api/book · create a QR ticket in Cloudflare D1
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const {
      user_name,
      origin,
      destination,
      route_code,
      ticket_type = "SINGLE",
      passengers = 1,
      fare = 0,
    } = body || {};

    if (!origin || !destination || !route_code) {
      return Response.json({ error: "Missing required booking fields" }, { status: 400 });
    }

    const ticketId = "TKT-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const qrPayload = JSON.stringify({
      ticketId,
      route_code,
      origin,
      destination,
      passengers,
    });

    await env.DB.prepare(
      `INSERT INTO tickets (id, user_name, origin, destination, route_code, ticket_type, passengers, fare, qr_code_data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        ticketId,
        user_name || "Guest Commuter",
        origin,
        destination,
        route_code,
        ticket_type,
        passengers,
        fare,
        qrPayload
      )
      .run();

    return Response.json(
      {
        success: true,
        ticket: {
          id: ticketId,
          user_name: user_name || "Guest Commuter",
          origin,
          destination,
          route_code,
          ticket_type,
          passengers,
          fare,
          status: "ACTIVE",
          qr_code_data: qrPayload,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return Response.json({ error: "Booking failed", detail: String(err) }, { status: 500 });
  }
}
