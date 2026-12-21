"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell/AppShell";
import { ChatDock } from "@/components/chat/ChatDock";
import { getLocal } from "@/utils/storage";
import type { OnboardingState } from "@/hooks/useOnboarding";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  React.useEffect(() => {
    const state = getLocal<OnboardingState>("oscar.onboarding.v1", {
      started: false,
      loggedIn: false,
      name: "",
      email: "",
      career: "",
    });
    if (!state.started) router.replace("/get-started");
    else if (!state.loggedIn) router.replace("/login");
    else if (!state.career) router.replace("/career");
  }, [pathname, router]);

  return (
    <AppShell>
      {children}
      <ChatDock />
    </AppShell>
  );
}

