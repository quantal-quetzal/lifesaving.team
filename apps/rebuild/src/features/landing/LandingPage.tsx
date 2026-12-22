import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/brand/Brand";

export function LandingPage({ onSignIn }: { onSignIn: () => void }) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-paper text-ink">
      <header className="relative z-10 mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-6 sm:px-10">
        <Brand />
        <Button onClick={onSignIn} size="sm" variant="secondary">
          Anmelden <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </header>

      <section
        id="start"
        className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-20 sm:px-10"
      >
        <div
          aria-hidden="true"
          className="absolute -right-52 top-1/2 size-[36rem] -translate-y-1/2 rounded-full border-[3px] border-ink/10 sm:-right-40"
        />
        <div
          aria-hidden="true"
          className="absolute -right-36 top-1/2 size-[25rem] -translate-y-1/2 rounded-full border-[3px] border-ink/10 sm:-right-24"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 top-1/2 size-52 -translate-y-1/2 rounded-full border-[3px] border-ink/10 bg-lime sm:-right-10"
        />

        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-ink-soft">
            <span className="size-2 rounded-full bg-coral" />
            Rettungssportverwaltung
          </p>
          <h1 className="mt-6 text-5xl font-black leading-[0.95] tracking-[-0.065em] sm:text-7xl">
            Athlet:innen.
            <br />
            Training.
            <br />
            <span className="relative inline-block">
              Wettkampf.
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 -z-10 h-[0.2em] w-full -rotate-1 bg-lime"
              />
            </span>
          </h1>
          <p className="mt-7 max-w-lg text-lg font-medium leading-relaxed text-ink-soft">
            Verwaltung und Planung für euren Verein.
          </p>
        </div>
      </section>

      <footer className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 text-xs font-semibold text-ink-soft sm:px-10">
        <span>lifesaving.team</span>
        <span>Rettungssport</span>
      </footer>
    </main>
  );
}
