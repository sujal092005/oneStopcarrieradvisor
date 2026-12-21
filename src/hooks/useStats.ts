"use client";

import * as React from "react";
import { getLocal, setLocal } from "@/utils/storage";

export type OscarStats = {
  interviewScoreAvg: number;
  videosWatched: number;
  roadmapProgress: number; // 0..1
  bookmarks: number;
};

const KEY = "oscar.stats.v1";

const DEFAULT: OscarStats = {
  interviewScoreAvg: 72,
  videosWatched: 4,
  roadmapProgress: 0.35,
  bookmarks: 3,
};

export function useStats() {
  const [stats, setStats] = React.useState<OscarStats>(DEFAULT);

  React.useEffect(() => {
    setStats(getLocal<OscarStats>(KEY, DEFAULT));
  }, []);

  const update = React.useCallback((next: OscarStats) => {
    setStats(next);
    setLocal(KEY, next);
  }, []);

  return { stats, update };
}

export function bumpVideosWatched() {
  const current = getLocal<OscarStats>(KEY, DEFAULT);
  setLocal(KEY, { ...current, videosWatched: current.videosWatched + 1 });
}

