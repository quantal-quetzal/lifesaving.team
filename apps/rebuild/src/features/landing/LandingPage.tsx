import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Brand } from "@/components/brand/Brand";

export function LandingPage({ onOpenDemo }: { onOpenDemo: () => void }) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-paper text-ink">
      <header className="relative z-10 mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-6 sm:px-10">
        <Brand />
        <Button onClick={onOpenDemo} size="sm" variant="secondary">
          Demo öffnen <ArrowRight aria-hidden="true" className="size-4" />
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
      </section>
    </main>
  );
}
