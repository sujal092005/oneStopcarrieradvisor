"use client";

import * as React from "react";
import { Bookmark, Save } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useUser } from "@/hooks/useUser";
import { useStats } from "@/hooks/useStats";
import { useBookmarks } from "@/hooks/useBookmarks";

export default function ProfilePage() {
  const { user, update } = useUser();
  const { stats } = useStats();
  const { items } = useBookmarks();

  const [name, setName] = React.useState(user.name);

  React.useEffect(() => setName(user.name), [user.name]);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Profile"
        subtitle="Edit your info and see your learning & interview progress."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <GlassCard className="p-6">
          <div className="text-sm font-bold text-white">User info</div>
          <div className="mt-5 grid gap-3">
            <div>
              <div className="text-xs font-semibold text-white/65">Name</div>
              <div className="mt-2">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            </div>
            <Button
              variant="primary"
              onClick={() => update({ ...user, name: name.trim() || "Learner" })}
            >
              <Save className="h-4 w-4" />
              Save
            </Button>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="text-sm font-bold text-white">Stats</div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <div className="text-xs font-semibold text-white/65">
                Interview average
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {Math.round(stats.interviewScoreAvg)}%
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <div className="text-xs font-semibold text-white/65">
                Videos watched
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {stats.videosWatched}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <div className="text-xs font-semibold text-white/65">
                Roadmap progress
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {Math.round(stats.roadmapProgress * 100)}%
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <div className="text-xs font-semibold text-white/65">
                Bookmarks
              </div>
              <div className="mt-2 text-2xl font-bold text-white">
                {stats.bookmarks}
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-white">Bookmarks</div>
            <div className="mt-1 text-sm text-white/60">
              Saved videos, courses, and articles.
            </div>
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/6 text-white/70">
            <Bookmark className="h-4.5 w-4.5" />
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {items.length ? (
            items.slice(0, 10).map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-white/10 bg-white/6 p-4"
              >
                <div className="text-xs font-semibold text-white/60">
                  {b.type.toUpperCase()}
                </div>
                <div className="mt-1 text-sm font-bold text-white">{b.title}</div>
                {b.url ? (
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex text-xs font-semibold text-cyan-200 hover:underline"
                  >
                    Open
                  </a>
                ) : null}
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/6 p-4 text-sm text-white/65">
              No bookmarks yet. Save something from Study Material.
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

