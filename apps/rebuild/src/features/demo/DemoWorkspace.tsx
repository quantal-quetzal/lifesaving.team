import {
  CalendarDays,
  Check,
  ChevronsUpDown,
  LayoutDashboard,
  LogOut,
  Trophy,
  UserRound,
  UsersRound,
  Waves,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Separator } from "@/components/ui/separator";
import { Brand } from "@/components/brand/Brand";
import {
  demoOrganizations,
  type DemoOrganization,
} from "@/features/organizations/demoOrganizations";

const navigation = [
  { title: "Übersicht", icon: LayoutDashboard, active: true },
  { title: "Athlet:innen", icon: UsersRound, active: false },
  { title: "Trainingsgruppen", icon: CalendarDays, active: false },
  { title: "Kader", icon: Trophy, active: false },
];

type DemoWorkspaceProps = {
  activeOrganization: DemoOrganization;
  onOrganizationChange: (organizationId: string) => void;
  onSignOut: () => void;
};

export function DemoWorkspace({
  activeOrganization,
  onOrganizationChange,
  onSignOut,
}: DemoWorkspaceProps) {
  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader className="border-b-2 border-sidebar-border px-3 py-4">
          <Brand />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                className="mt-3 h-auto min-h-12 border-2 border-sidebar-border bg-white px-2 py-2 data-[state=open]:bg-sidebar-accent"
                size="lg"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded border border-ink bg-lime text-xs font-black">
                  {activeOrganization.name.slice(0, 1)}
                </span>
                <span className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate text-xs font-extrabold">
                    {activeOrganization.name}
                  </span>
                  <span className="truncate text-[10px] font-bold text-ink-soft">
                    {activeOrganization.kind} · {activeOrganization.role}
                  </span>
                </span>
                <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-60 group-data-[collapsible=icon]:hidden" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              side="bottom"
              className="w-64 max-w-[calc(100vw-2rem)]"
            >
              <DropdownMenuLabel>Organisation wechseln</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {demoOrganizations.map((organization) => {
                const isActive = organization.id === activeOrganization.id;

                return (
                  <DropdownMenuItem
                    key={organization.id}
                    className="min-h-12 gap-3 py-2"
                    onSelect={() => onOrganizationChange(organization.id)}
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded border border-ink bg-paper text-xs font-black">
                      {organization.name.slice(0, 1)}
                    </span>
                    <span className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate font-bold">
                        {organization.name}
                      </span>
                      <span className="mt-0.5 truncate text-xs text-ink-soft">
                        {organization.kind} · {organization.role}
                      </span>
                    </span>
                    {isActive && (
                      <Check
                        aria-label="Aktive Organisation"
                        className="size-4"
                      />
                    )}
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>
                Organisation anlegen — kommt später
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
              <p className="text-[10px] font-bold uppercase tracking-wider text-sidebar-foreground/60">
                Lokale Vorschau
              </p>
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
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">
                Arbeitsbereich
              </p>
              <h1 className="mt-2 text-4xl font-black tracking-[-0.06em] sm:text-5xl">
                Übersicht
              </h1>
            </div>
            <span className="mb-1 rounded-full border border-ink/20 px-3 py-1 font-mono text-xs text-ink-soft">
              v0.1
            </span>
          </div>
          <div className="mt-8 grid min-h-64 place-items-center rounded-lg border-2 border-dashed border-ink/25 bg-white/50 px-6 py-12 text-center">
            <div>
              <span
                aria-hidden="true"
                className="mx-auto grid size-12 place-items-center rounded-md border-2 border-ink bg-lime"
              >
                <Waves className="size-5" strokeWidth={2.6} />
              </span>
              <h2 className="mt-5 text-lg font-extrabold">
                Noch keine Daten verbunden
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
                Aktive Organisation: {activeOrganization.name}. Diese Demo zeigt
                nur den Aufbau; echte Konten und Daten sind nicht verbunden.
              </p>
            </div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
