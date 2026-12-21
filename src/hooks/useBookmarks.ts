"use client";

import * as React from "react";
import { getLocal, setLocal } from "@/utils/storage";
import { useStats } from "@/hooks/useStats";

export type Bookmark = {
  id: string;
  type: "video" | "course" | "article";
  title: string;
  url?: string;
  meta?: Record<string, string>;
  addedAt: number;
};

const KEY = "oscar.bookmarks.v1";

export function useBookmarks() {
  const { stats, update } = useStats();
  const [items, setItems] = React.useState<Bookmark[]>([]);

  React.useEffect(() => {
    setItems(getLocal<Bookmark[]>(KEY, []));
  }, []);

  const persist = React.useCallback(
    (next: Bookmark[]) => {
      setItems(next);
      setLocal(KEY, next);
      update({ ...stats, bookmarks: next.length });
    },
    [stats, update],
  );

  const toggle = React.useCallback(
    (b: Omit<Bookmark, "addedAt">) => {
      const next = getLocal<Bookmark[]>(KEY, []);
      const exists = next.some((x) => x.id === b.id);
      const updated = exists
        ? next.filter((x) => x.id !== b.id)
        : [{ ...b, addedAt: Date.now() }, ...next];
      persist(updated);
    },
    [persist],
  );

  const isBookmarked = React.useCallback((id: string) => {
    const next = getLocal<Bookmark[]>(KEY, []);
    return next.some((x) => x.id === id);
  }, []);

  return { items, toggle, isBookmarked };
}

