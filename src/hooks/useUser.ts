"use client";

import * as React from "react";
import { getLocal, setLocal } from "@/utils/storage";

export type OscarUser = {
  name: string;
  title?: string;
};

const KEY = "oscar.user.v1";

export function useUser() {
  const [user, setUser] = React.useState<OscarUser>({ name: "Sujal" });

  React.useEffect(() => {
    setUser(getLocal<OscarUser>(KEY, { name: "Sujal" }));
  }, []);

  const update = React.useCallback((next: OscarUser) => {
    setUser(next);
    setLocal(KEY, next);
  }, []);

  return { user, update };
}

