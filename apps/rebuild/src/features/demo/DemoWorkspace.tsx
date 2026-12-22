import {
  Check,
  ChevronsUpDown,
  LayoutDashboard,
  LogOut,
  UserRound,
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

type DemoWorkspaceProps = {
  activeOrganization: DemoOrganization;
  onOrganizationChange: (organizationId: string) => void;
  onCloseDemo: () => void;
};

export function DemoWorkspace({
  activeOrganization,
  onOrganizationChange,
  onCloseDemo,
}: DemoWorkspaceProps) {
  return (
    <SidebarProvider open>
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
              <DropdownMenuLabel>Organisation</DropdownMenuLabel>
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
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarHeader>
        <SidebarContent className="px-2 py-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <LayoutDashboard aria-hidden="true" />
                <span>Übersicht</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="border-t-2 border-sidebar-border p-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-ink bg-white">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-xs font-extrabold">Demo</p>
            </div>
            <Button
              aria-label="Abmelden"
              onClick={onCloseDemo}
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
          <SidebarTrigger
            aria-label="Navigation umschalten"
            className="md:hidden"
          />
          <Separator
            orientation="vertical"
            className="h-5 bg-ink/20 md:hidden"
          />
          <span className="text-sm font-bold">Übersicht</span>
        </header>
      </SidebarInset>
    </SidebarProvider>
  );
}
