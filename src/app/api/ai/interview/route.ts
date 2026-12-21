import { NextResponse } from "next/server";

type Body = {
  question?: string;
  answer?: string;
  roleMode?: "hr" | "technical" | "managerial";
  score?: number;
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

  if (!body.question?.trim() || !body.answer?.trim()) {
    return NextResponse.json(
      { error: "Question and answer are required." },
      { status: 400 },
    );
  }

  const prompt = [
    "You are OSCAR interview evaluator.",
    "Return ONLY JSON with keys: feedback, followUp, strengths, improvements.",
    "Each should be concise text. strengths and improvements as comma-separated text.",
    `Role mode: ${body.roleMode ?? "hr"}`,
    `Question: ${body.question}`,
    `Answer: ${body.answer}`,
    `Score hint: ${body.score ?? 0}`,
  ].join("\n");

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 500 },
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
      feedback?: string;
      followUp?: string;
      strengths?: string;
      improvements?: string;
    };
    return NextResponse.json({
      feedback: parsed.feedback ?? "Good attempt. Improve clarity and structure.",
      followUp:
        parsed.followUp ??
        "What was the biggest challenge you faced and what measurable outcome did you achieve?",
      strengths: parsed.strengths ?? "Clarity",
      improvements: parsed.improvements ?? "Add metrics and clearer result",
    });
  } catch {
    return NextResponse.json({
      feedback: "Good attempt. Improve clarity and structure.",
      followUp:
        "What was the biggest challenge you faced and what measurable outcome did you achieve?",
      strengths: "Clarity",
      improvements: "Add metrics and clearer result",
    });
  }
}

