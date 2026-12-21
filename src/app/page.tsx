import Link from "next/link";

export default function Home() {
  return (
    <div className="oscar-grid flex-1">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 md:py-24">
        <div className="oscar-glass-strong rounded-3xl px-6 py-10 md:px-12 md:py-14">
          <div className="flex flex-col gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium text-[color:var(--oscar-muted)] dark:text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))]" />
              Premium UI • Offline AI simulation • Modern dashboard
            </div>

            <h1 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
              Meet <span className="oscar-gradient-text">OSCAR</span> — One Stop
              Career Advisor
            </h1>

            <p className="max-w-2xl text-pretty text-base leading-7 text-[color:var(--oscar-muted)] md:text-lg">
              A clean, glassy career workspace inspired by top products like
              Notion and ChatGPT. Practice interviews, generate roadmaps, learn
              from study material, and chat with an offline AI simulation.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/get-started"
                className="group inline-flex h-12 items-center justify-center rounded-2xl bg-[linear-gradient(90deg,var(--oscar-primary-from),var(--oscar-primary-to))] px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                Start Onboarding
                <span className="ml-2 inline-block transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
              <Link
                href="/chatbot"
                className="inline-flex h-12 items-center justify-center rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 px-5 text-sm font-semibold text-[color:var(--oscar-fg)] backdrop-blur transition-colors hover:bg-white/60 dark:bg-white/10 dark:hover:bg-white/15"
              >
                Try Chatbot
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="oscar-glass rounded-2xl p-5">
            <div className="text-sm font-semibold">Offline AI Chat</div>
            <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
              Local JSON knowledge base with a ChatGPT-style experience.
            </div>
          </div>
          <div className="oscar-glass rounded-2xl p-5">
            <div className="text-sm font-semibold">Roadmap Generator</div>
            <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
              Timelines, checkboxes, animated progress, and saving.
            </div>
          </div>
          <div className="oscar-glass rounded-2xl p-5">
            <div className="text-sm font-semibold">Interview Practice</div>
            <div className="mt-1 text-sm text-[color:var(--oscar-muted)]">
              Timer, scoring, and “Analyzing…” flow — fully offline.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
