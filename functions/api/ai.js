// POST /api/ai · optional LLM proxy.
// Set GEMINI_API_KEY or OPENAI_API_KEY as a Pages secret to enable it.
// The frontend always keeps a rule-based fallback, so the demo works without keys.
export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { query, lang = "English", context = "" } = body || {};
  if (!query) return Response.json({ error: "Missing query" }, { status: 400 });

  const system = `You are BusMitra AI, a friendly public-transit assistant for Kolkata.
Answer ONLY in ${lang}. Keep responses under 6 short lines, practical and easy to read.
Ground every answer in the transit context below; never invent stops or routes.
If the context is insufficient, say so briefly and suggest a hub stop.

Transit context:
${context}`;

  if (env.GEMINI_API_KEY) {
    const model = env.AI_MODEL || "gemini-2.5-flash";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: query }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 400 },
        }),
      }
    );
    if (!res.ok) {
      return Response.json({ error: "Gemini request failed" }, { status: 502 });
    }
    const data = await res.json();
    const text =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
    return Response.json({ text, provider: "gemini" });
  }

  if (env.OPENAI_API_KEY) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.AI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: query },
        ],
        temperature: 0.4,
        max_tokens: 400,
      }),
    });
    if (!res.ok) {
      return Response.json({ error: "OpenAI request failed" }, { status: 502 });
    }
    const data = await res.json();
    return Response.json({
      text: data.choices?.[0]?.message?.content || "",
      provider: "openai",
    });
  }

  return Response.json(
    { error: "No AI key configured", fallback: true },
    { status: 501 }
  );
}
