"use client";

import { useRouter } from "next/navigation";
import { Briefcase } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useOnboarding } from "@/hooks/useOnboarding";

const careers = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "Machine Learning Engineer",
  "UI/UX Designer",
];

export default function CareerPage() {
  const router = useRouter();
  const { state, save } = useOnboarding();

  function choose(career: string) {
    save({ ...state, career, started: true, loggedIn: true });
    router.push("/dashboard");
  }

  return (
    <div className="oscar-grid flex-1">
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <h1 className="text-3xl font-bold text-[color:var(--oscar-fg)]">
          Choose your career path
        </h1>
        <p className="mt-2 text-sm text-[color:var(--oscar-muted)]">
          OSCAR will personalize roadmap and learning recommendations.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {careers.map((career) => (
            <GlassCard 
              key={career} 
              className="h-full p-5 transition hover:-translate-y-1 cursor-pointer"
              onClick={() => choose(career)}
            >
              <Briefcase className="h-5 w-5 text-indigo-400" />
              <div className="mt-3 font-semibold text-[color:var(--oscar-fg)]">
                {career}
              </div>
              <div className="mt-2">
                <Button variant="secondary" size="sm">
                  Select
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      </main>
    </div>
  );
}

