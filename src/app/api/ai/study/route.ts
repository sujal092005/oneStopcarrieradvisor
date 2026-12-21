import { NextResponse } from "next/server";

type Body = {
  career?: string;
  tab?: "videos" | "courses" | "articles";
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

  const career = body.career?.trim() || "software developer";
  const tab = body.tab ?? "videos";

  const prompt = [
    "You are OSCAR learning coach.",
    "Return ONLY JSON with keys: summary, videoQuery, courseFocus, articleFocus.",
    "Keep values short and practical.",
    `Career: ${career}`,
    `Tab: ${tab}`,
  ].join("\n");

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 350 },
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
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  const sliced = start >= 0 && end >= start ? raw.slice(start, end + 1) : raw;

  try {
    const parsed = JSON.parse(sliced) as {
      summary?: string;
      videoQuery?: string;
      courseFocus?: string;
      articleFocus?: string;
    };
    return NextResponse.json({
      summary: parsed.summary ?? `Recommended learning focus for ${career}.`,
      videoQuery: parsed.videoQuery ?? `${career} roadmap`,
      courseFocus: parsed.courseFocus ?? `${career} fundamentals`,
      articleFocus: parsed.articleFocus ?? `${career} interview preparation`,
    });
  } catch {
    return NextResponse.json({
      summary: `Recommended learning focus for ${career}.`,
      videoQuery: `${career} roadmap`,
      courseFocus: `${career} fundamentals`,
      articleFocus: `${career} interview preparation`,
    });
  }
}

