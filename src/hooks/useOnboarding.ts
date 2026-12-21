"use client";

import * as React from "react";
import { getLocal, setLocal } from "@/utils/storage";

export type OnboardingState = {
  started: boolean;
  loggedIn: boolean;
  name: string;
  email: string;
  career: string;
};

const KEY = "oscar.onboarding.v1";

const DEFAULT: OnboardingState = {
  started: false,
  loggedIn: false,
  name: "",
  email: "",
  career: "",
};

export function useOnboarding() {
  const [state, setState] = React.useState<OnboardingState>(DEFAULT);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    const next = getLocal<OnboardingState>(KEY, DEFAULT);
    setState(next);
    setHydrated(true);
  }, []);

  const save = React.useCallback((next: OnboardingState) => {
    setState(next);
    setLocal(KEY, next);
  }, []);

  return { state, save, hydrated };
}

