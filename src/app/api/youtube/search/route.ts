import { NextResponse } from "next/server";

type YoutubeSearchApiResponse = {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: {
      title?: string;
      channelTitle?: string;
      thumbnails?: {
        medium?: { url?: string };
        default?: { url?: string };
      };
    };
  }>;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const max = Number(searchParams.get("max") ?? "8");

  if (!q) {
    return NextResponse.json({ error: "Missing query 'q'." }, { status: 400 });
  }

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    return NextResponse.json(
      {
        error:
          "YouTube API key not configured. Add YOUTUBE_API_KEY to .env.local.",
      },
      { status: 500 },
    );
  }

  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("type", "video");
  url.searchParams.set("maxResults", String(Math.min(20, Math.max(1, max))));
  url.searchParams.set("q", q);
  url.searchParams.set("safeSearch", "moderate");
  url.searchParams.set("key", key);

  const res = await fetch(url.toString(), { next: { revalidate: 60 } });
  if (!res.ok) {
    const text = await res.text();
    return NextResponse.json(
      { error: "YouTube API request failed.", details: text },
      { status: 502 },
    );
  }

  const json = (await res.json()) as YoutubeSearchApiResponse;
  const items =
    json.items?.map((it) => ({
      videoId: it.id?.videoId ?? null,
      title: it.snippet?.title ?? "",
      channel: it.snippet?.channelTitle ?? "",
      thumbnail:
        it.snippet?.thumbnails?.medium?.url ??
        it.snippet?.thumbnails?.default?.url ??
        "",
    })) ?? [];

  return NextResponse.json({ items });
}

