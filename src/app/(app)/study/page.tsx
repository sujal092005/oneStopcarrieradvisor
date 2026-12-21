"use client";

import * as React from "react";
import Image from "next/image";
import { Bookmark, ExternalLink, Play, Search } from "lucide-react";
import data from "@/data/study-material.json";
import { PageHeader } from "@/components/ui/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { VideoModal } from "@/components/study/VideoModal";
import { bumpVideosWatched } from "@/hooks/useStats";
import { useBookmarks } from "@/hooks/useBookmarks";
import { useOnboarding } from "@/hooks/useOnboarding";
import { cn } from "@/utils/cn";

type Tab = "videos" | "courses" | "articles";

type VideoItem = {
  videoId: string;
  title: string;
  channel: string;
  thumbnail: string;
};

type YoutubeSearchResponse =
  | { items: VideoItem[] }
  | { error: string; details?: string };

export default function StudyPage() {
  const { toggle, isBookmarked } = useBookmarks();
  const { state } = useOnboarding();
  const [tab, setTab] = React.useState<Tab>("videos");
  const [query, setQuery] = React.useState(data.defaultVideoQueries[0] ?? "career roadmap");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [videos, setVideos] = React.useState<VideoItem[]>([]);
  const [openVideo, setOpenVideo] = React.useState<VideoItem | null>(null);
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiSummary, setAiSummary] = React.useState<string | null>(null);
  const [courseFocus, setCourseFocus] = React.useState<string | null>(null);
  const [articleFocus, setArticleFocus] = React.useState<string | null>(null);

  async function searchVideos(q: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/youtube/search?q=${encodeURIComponent(q)}&max=9`);
      const json = (await res.json()) as YoutubeSearchResponse;
      if (!res.ok) {
        setError("error" in json ? json.error : "Failed to load videos.");
        setVideos([]);
      } else {
        setVideos(("items" in json ? json.items : []).filter((x) => x.videoId));
      }
    } catch {
      setError("Network error while loading videos.");
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    void searchVideos(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function getAiRecommendations() {
    setAiLoading(true);
    setAiSummary(null);
    try {
      const res = await fetch("/api/ai/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          career: state.career || "Software Developer",
          tab,
        }),
      });
      if (!res.ok) throw new Error("AI recommendations failed");
      const json = (await res.json()) as {
        summary: string;
        videoQuery: string;
        courseFocus: string;
        articleFocus: string;
      };
      setAiSummary(json.summary);
      setCourseFocus(json.courseFocus);
      setArticleFocus(json.articleFocus);
      if (tab === "videos") {
        setQuery(json.videoQuery);
        await searchVideos(json.videoQuery);
      }
    } catch {
      setAiSummary("AI is currently unavailable. Showing standard study content.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Study Material"
        subtitle="Videos (YouTube), curated courses, and interview-friendly articles."
      />

      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[color:var(--oscar-fg)]">
              AI study recommendations
            </div>
            <div className="text-xs text-[color:var(--oscar-muted)]">
              Personalized for {state.career || "your career path"} and current tab.
            </div>
          </div>
          <div className="ml-auto">
            <Button
              size="sm"
              variant="primary"
              onClick={() => void getAiRecommendations()}
              disabled={aiLoading}
            >
              {aiLoading ? "Thinking..." : "Recommend with AI"}
            </Button>
          </div>
        </div>
        {aiSummary ? (
          <div className="mt-2 text-xs text-[color:var(--oscar-muted)]">{aiSummary}</div>
        ) : null}
      </GlassCard>

      <div className="flex flex-wrap items-center gap-2">
        {(["videos", "courses", "articles"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-2xl border border-white/10 bg-white/6 px-4 py-2 text-sm font-semibold text-[color:var(--oscar-fg)]/70 transition hover:bg-white/10",
              tab === t && "bg-white/12 text-[color:var(--oscar-fg)]",
            )}
          >
            {t === "videos" ? "Videos" : t === "courses" ? "Courses" : "Articles"}
          </button>
        ))}
      </div>

      {tab === "videos" ? (
        <GlassCard className="p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="text-sm font-bold text-[color:var(--oscar-fg)]">Videos</div>
              <div className="mt-1 text-sm text-[color:var(--oscar-fg)]/60">
                Uses a server-side proxy so your API key stays in `.env.local`.
              </div>
              {courseFocus ? (
                <div className="mt-2 text-xs text-[color:var(--oscar-muted)]">
                  AI focus: {courseFocus}
                </div>
              ) : null}
            </div>
            <div className="flex w-full gap-3 md:w-auto">
              <div className="relative w-full md:w-[360px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--oscar-muted)]" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-10"
                  placeholder="Search YouTube (e.g. React hooks)"
                />
              </div>
              <Button
                variant="primary"
                onClick={() => void searchVideos(query)}
                disabled={!query.trim() || loading}
              >
                Search
              </Button>
            </div>
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
              <div className="mt-1 text-xs text-red-200/70">
                If you haven’t set a key yet, create `.env.local` with `YOUTUBE_API_KEY=...`.
              </div>
            </div>
          ) : null}

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-2xl border border-white/10 bg-white/6 p-4"
                  >
                    <div className="aspect-video rounded-xl bg-white/10" />
                    <div className="mt-3 h-4 w-4/5 rounded bg-white/10" />
                    <div className="mt-2 h-3 w-2/5 rounded bg-white/10" />
                  </div>
                ))
              : videos.map((v) => {
                  const bookmarked = isBookmarked(`yt:${v.videoId}`);
                  return (
                    <div
                      key={v.videoId}
                      className="rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur transition hover:bg-white/8"
                    >
                      <button
                        className="group relative block w-full overflow-hidden rounded-xl"
                        onClick={() => {
                          setOpenVideo(v);
                          bumpVideosWatched();
                        }}
                        aria-label="Play video"
                      >
                        <Image
                          src={v.thumbnail}
                          alt={v.title}
                          width={640}
                          height={360}
                          className="aspect-video w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-0 grid place-items-center bg-black/15 opacity-0 transition group-hover:opacity-100">
                          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 backdrop-blur">
                            <Play className="h-4 w-4 text-[color:var(--oscar-fg)]" />
                          </div>
                        </div>
                      </button>

                      <div className="mt-3 line-clamp-2 text-sm font-semibold text-[color:var(--oscar-fg)]">
                        {v.title}
                      </div>
                      <div className="mt-1 text-xs text-[color:var(--oscar-fg)]/60">{v.channel}</div>

                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setOpenVideo(v);
                            bumpVideosWatched();
                          }}
                        >
                          <Play className="h-4 w-4" />
                          Watch
                        </Button>
                        <button
                          className={cn(
                            "ml-auto inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white/75 transition hover:bg-white/10",
                            bookmarked && "bg-indigo-500/20 text-indigo-200",
                          )}
                          onClick={() =>
                            toggle({
                              id: `yt:${v.videoId}`,
                              type: "video",
                              title: v.title,
                              url: `https://www.youtube.com/watch?v=${v.videoId}`,
                              meta: { channel: v.channel },
                            })
                          }
                          aria-label="Bookmark video"
                          title="Bookmark"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
          </div>
        </GlassCard>
      ) : null}

      {tab === "courses" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courseFocus ? (
            <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-[color:var(--oscar-border)] bg-white/45 px-4 py-3 text-sm text-[color:var(--oscar-muted)] dark:bg-white/8">
              AI course focus: {courseFocus}
            </div>
          ) : null}
          {data.courses.map((c) => {
            const id = `course:${c.id}`;
            const bookmarked = isBookmarked(id);
            return (
              <GlassCard key={c.id} className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[color:var(--oscar-fg)]/60">
                      {c.platform}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[color:var(--oscar-fg)]">
                      {c.title}
                    </div>
                  </div>
                  <button
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-[color:var(--oscar-fg)]/75 transition hover:bg-white/10",
                      bookmarked && "bg-indigo-500/20 text-indigo-200",
                    )}
                    onClick={() =>
                      toggle({ id, type: "course", title: c.title, url: c.url })
                    }
                    aria-label="Bookmark course"
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex"
                >
                  <Button variant="primary" size="sm">
                    Study on platform <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              </GlassCard>
            );
          })}
        </div>
      ) : null}

      {tab === "articles" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articleFocus ? (
            <div className="md:col-span-2 lg:col-span-3 rounded-2xl border border-[color:var(--oscar-border)] bg-white/45 px-4 py-3 text-sm text-[color:var(--oscar-muted)] dark:bg-white/8">
              AI article focus: {articleFocus}
            </div>
          ) : null}
          {data.articles.map((a) => {
            const id = `article:${a.id}`;
            const bookmarked = isBookmarked(id);
            return (
              <GlassCard key={a.id} className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[color:var(--oscar-fg)]">{a.title}</div>
                    <div className="mt-2 text-sm text-[color:var(--oscar-fg)]/60">
                      {a.description}
                    </div>
                  </div>
                  <button
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-[color:var(--oscar-fg)]/75 transition hover:bg-white/10",
                      bookmarked && "bg-indigo-500/20 text-indigo-200",
                    )}
                    onClick={() =>
                      toggle({ id, type: "article", title: a.title, url: a.url })
                    }
                    aria-label="Bookmark article"
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex"
                >
                  <Button variant="secondary" size="sm">
                    Read more <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              </GlassCard>
            );
          })}
        </div>
      ) : null}

      <VideoModal
        open={Boolean(openVideo)}
        onClose={() => setOpenVideo(null)}
        videoId={openVideo?.videoId ?? null}
        title={openVideo?.title}
      />
    </div>
  );
}

