import { NextResponse } from "next/server";

type Body = {
  message?: string;
  history?: Array<{ role: "user" | "assistant"; text: string }>;
};

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Missing GEMINI_API_KEY in .env.local" },
      { status: 500 },
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const msg = body.message?.trim();
  if (!msg) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const history = (body.history ?? []).slice(-6);
  const prompt = [
    "You are OSCAR, a concise and practical career advisor.",
    "Focus on: interview prep, roadmaps, study planning, resume tips, and confidence coaching.",
    "Keep answers short, actionable, and beginner-friendly.",
    "If user asks unrelated things, gently redirect to career help.",
    "",
    ...history.map((h) => `${h.role === "user" ? "User" : "OSCAR"}: ${h.text}`),
    `User: ${msg}`,
    "OSCAR:",
  ].join("\n");

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 400,
      },
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    return NextResponse.json(
      { error: "Gemini request failed", details: txt },
      { status: 502 },
    );
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text =
    json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim() ??
    "";

  if (!text) {
    return NextResponse.json(
      { error: "Empty response from Gemini." },
      { status: 502 },
    );
  }

  return NextResponse.json({ text });
}

