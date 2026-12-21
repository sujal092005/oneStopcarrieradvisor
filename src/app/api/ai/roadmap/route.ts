import { NextResponse } from "next/server";

type Body = {
  career?: string;
  durationWeeks?: number;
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

  const career = body.career?.trim();
  const durationWeeks = Math.max(4, Math.min(52, body.durationWeeks ?? 12));
  if (!career) {
    return NextResponse.json({ error: "Career is required." }, { status: 400 });
  }

  const prompt = [
    "You are OSCAR, a practical career coach.",
    "Return ONLY JSON, no markdown.",
    "Create a roadmap with 5 to 8 steps.",
    "Schema:",
    '{ "title":"string", "steps":[{"title":"string","detail":"string"}] }',
    `Career: ${career}`,
    `DurationWeeks: ${durationWeeks}`,
  ].join("\n");

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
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
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw =
    json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim() ??
    "";
  if (!raw) {
    return NextResponse.json({ error: "Empty response from Gemini." }, { status: 502 });
  }

  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  const sliced = start >= 0 && end >= start ? raw.slice(start, end + 1) : raw;

  try {
    const parsed = JSON.parse(sliced) as {
      title?: string;
      steps?: Array<{ title?: string; detail?: string }>;
    };
    const steps = (parsed.steps ?? [])
      .filter((s) => s.title && s.detail)
      .slice(0, 8)
      .map((s) => ({ title: s.title as string, detail: s.detail as string }));
    if (!steps.length) {
      return NextResponse.json({ error: "No roadmap steps generated." }, { status: 502 });
    }
    return NextResponse.json({
      title: parsed.title || career,
      steps,
    });
  } catch {
    return NextResponse.json({ error: "Failed to parse roadmap JSON." }, { status: 502 });
  }
}

