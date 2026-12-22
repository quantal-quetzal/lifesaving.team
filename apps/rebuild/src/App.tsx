import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Trophy,
  UserRound,
  UsersRound,
  Waves,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { Separator } from "@/components/ui/separator";

const navigation = [
  { title: "Übersicht", icon: LayoutDashboard, active: true },
  { title: "Athlet:innen", icon: UsersRound, active: false },
  { title: "Trainingsgruppen", icon: CalendarDays, active: false },
  { title: "Kader", icon: Trophy, active: false },
];

function Brand() {
  return (
    <div className="flex items-center gap-3 px-1 py-1">
      <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-ink bg-lime shadow-[2px_2px_0_var(--color-ink)]">
        <Waves aria-hidden="true" className="size-[18px]" strokeWidth={2.8} />
      </span>
      <span className="text-[15px] font-black tracking-tight">
        lifesaving<span className="text-coral">.</span>team
      </span>
    </div>
  );
}

function Landing({ onSignIn }: { onSignIn: () => void }) {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-paper text-ink">
      <header className="relative z-10 mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-6 sm:px-10">
        <Brand />
        <Button onClick={onSignIn} size="sm" variant="secondary">
          Anmelden <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </header>

      <section id="start" className="relative mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-20 sm:px-10">
        <div aria-hidden="true" className="absolute -right-52 top-1/2 size-[36rem] -translate-y-1/2 rounded-full border-[3px] border-ink/10 sm:-right-40" />
        <div aria-hidden="true" className="absolute -right-36 top-1/2 size-[25rem] -translate-y-1/2 rounded-full border-[3px] border-ink/10 sm:-right-24" />
        <div aria-hidden="true" className="absolute -right-20 top-1/2 size-52 -translate-y-1/2 rounded-full border-[3px] border-ink/10 bg-lime sm:-right-10" />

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
              <span aria-hidden="true" className="absolute -bottom-1 left-0 -z-10 h-[0.2em] w-full -rotate-1 bg-lime" />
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

function DemoWorkspace({ onSignOut }: { onSignOut: () => void }) {
  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader className="border-b-2 border-sidebar-border px-3 py-4">
          <Brand />
        </SidebarHeader>
        <SidebarContent className="px-2 py-4">
          <SidebarGroup>
            <SidebarGroupLabel className="font-extrabold uppercase tracking-[0.12em]">
              Arbeitsbereich
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigation.map(({ title, icon: Icon, active }) => (
                  <SidebarMenuItem key={title}>
                    <SidebarMenuButton
                      disabled={!active}
                      isActive={active}
                      tooltip={active ? undefined : `${title} kommt später`}
                    >
                      <Icon aria-hidden="true" />
                      <span>{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t-2 border-sidebar-border p-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-ink bg-white">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-xs font-extrabold">Demo-Nutzer</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-sidebar-foreground/60">Lokale Vorschau</p>
            </div>
            <Button
              aria-label="Abmelden"
              onClick={onSignOut}
              size="icon-sm"
              title="Abmelden"
              variant="ghost"
            >
              <LogOut aria-hidden="true" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-h-svh bg-paper">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b-2 border-ink/15 px-4 sm:px-7">
          <SidebarTrigger aria-label="Navigation umschalten" />
          <Separator orientation="vertical" className="h-5 bg-ink/20" />
          <span className="text-sm font-bold">Übersicht</span>
          <span className="ml-auto rounded-full border border-ink/25 bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em]">
            Demo-Modus
          </span>
        </header>
        <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">Arbeitsbereich</p>
              <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] sm:text-5xl">Übersicht</h1>
            </div>
            <span className="mb-1 rounded-full border border-ink/20 px-3 py-1 font-mono text-xs text-ink-soft">v0.1</span>
          </div>
          <div className="mt-8 grid min-h-64 place-items-center rounded-lg border-2 border-dashed border-ink/25 bg-white/50 px-6 py-12 text-center">
            <div>
              <span aria-hidden="true" className="mx-auto grid size-12 place-items-center rounded-md border-2 border-ink bg-lime">
                <Waves className="size-5" strokeWidth={2.6} />
              </span>
              <h2 className="mt-5 text-lg font-extrabold">Noch keine Daten verbunden</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                Diese Demo zeigt nur den Aufbau der Anwendung. Es werden keine echten Konten oder Daten verwendet.
              </p>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function App() {
  const [demoSignedIn, setDemoSignedIn] = useState(false);

  function signInToDemo() {
    setDemoSignedIn(true);
    toast.success("Demoansicht geöffnet");
  }

  function signOutOfDemo() {
    setDemoSignedIn(false);
    toast.info("Demoansicht geschlossen");
  }

  return (
    <>
      {demoSignedIn ? (
        <DemoWorkspace onSignOut={signOutOfDemo} />
      ) : (
        <Landing onSignIn={signInToDemo} />
      )}
      <Toaster position="bottom-right" />
    </>
  );
}

export default App;
