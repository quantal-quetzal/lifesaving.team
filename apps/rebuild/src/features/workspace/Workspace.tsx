import { ArchiveButton } from "@/features/training/archive/ArchiveButton";
import { lazy, Suspense, useState, useEffect } from "react";
import { useNavigate, useLocation } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import {
  Check,
  ChevronsUpDown,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Trophy,
  UsersRound,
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
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

import { Brand } from "@/components/brand/Brand";
import { CreateOrganizationDialog } from "@/features/organizations/CreateOrganizationDialog";
import type {
  Landesverband,
  MembershipRole,
  OrganizationAccess,
} from "@/features/organizations/model";
import type {
  AthleteHealthDeclaration,
  HealthDeclarationMimeType,
} from "@/features/athletes/healthDeclarationModel";
import { AthletesPage } from "@/features/athletes/AthletesPage";
import { AthleteDetailsPage } from "@/features/athletes/AthleteDetailsPage";
import { getOrganizationAthletes } from "@/features/athletes/athleteState";
import type {
  Athlete,
  AthleteAddress,
  AthleteCertificate,
  CertificateExaminer,
  CertificateType,
} from "@/features/athletes/model";
import { getOrganizationSquads } from "@/features/squads/squadState";
import type {
  CompetitionSquad,
  SquadMembership,
} from "@/features/squads/model";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import type { FunctionReturnType } from "convex/server";
import { api } from "../../../convex/_generated/api";
import { OrganizationAdministration } from "@/features/organizations/OrganizationAdministration";
import { OverviewPage } from "@/features/workspace/OverviewPage";
import type { WorkspaceRouteState } from "@/features/workspace/routeState";

const SquadsPage = lazy(() =>
  import("@/features/squads/SquadsPage").then((module) => ({
    default: module.SquadsPage,
  })),
);
const TrainingGroupsPage = lazy(() =>
  import("@/features/training/TrainingGroupsPage").then((module) => ({
    default: module.TrainingGroupsPage,
  })),
);

type WorkspaceProps = {
  route: WorkspaceRouteState;
  organizations: OrganizationAccess[];
  activeOrganization: OrganizationAccess | null;
  athletes: Athlete[];
  certificates: AthleteCertificate[];
  examiners: CertificateExaminer[];
  healthDeclarations: AthleteHealthDeclaration[];
  squads: CompetitionSquad[];
  squadMemberships: SquadMembership[];
  onOrganizationChange: (organizationId: string) => void;
  onCreateOrganization: (
    name: string,
    landesverband: Landesverband,
    bezirk: string,
    gliederung: string,
  ) => boolean;
  onCreateAthlete: (
    name: string,
    dateOfBirth: string | null,
    gender: Athlete["gender"],
  ) => boolean;
  onSaveCertificate: (
    athleteId: string,
    id: string,
    type: CertificateType,
    date: string,
    location: string,
    examinerId: string | null,
  ) => boolean;
  onDeleteCertificate: (athleteId: string, certificateId: string) => boolean;
  onSaveExaminer: (id: string, name: string, licenseNumber: string) => boolean;
  onDeleteExaminer: (id: string) => boolean;
  onSaveSquad: (id: string, name: string, year: number) => boolean;
  onDeleteSquad: (id: string) => boolean;
  onAddSquadMembers: (squadId: string, athleteIds: string[]) => boolean | Promise<boolean>;
  onRemoveSquadMembers: (squadId: string, athleteIds: string[]) => boolean;
  onUpdateAthlete: (
    athleteId: string,
    name: string,
    dateOfBirth: string | null,
    gender: Athlete["gender"],
    address: AthleteAddress | null,
    organizationEntryDate: string | null,
  ) => boolean;
  onSetAthleteArchived: (athleteId: string, archived: boolean) => boolean;
  onSaveAthletePhoto: (
    athleteId: string,
    photoUrl: string | null,
    mimeType: Athlete["passportPhotoMimeType"],
  ) => boolean;
  onSaveHealthDeclaration: (
    athleteId: string,
    id: string,
    signedAt: string,
    file: {
      fileUrl: string;
      storageId?: string;
      fileName: string;
      mimeType: HealthDeclarationMimeType;
    },
  ) => boolean;
  onDeleteHealthDeclaration: (
    athleteId: string,
    declarationId: string,
  ) => boolean;
  onSignOut: () => void;
  userLabel?: string;
  activeOrganizationDoc: Doc<"organizations"> | null;
  organizationMembers:
    | FunctionReturnType<typeof api.organizations.members>
    | undefined;
  organizationInvitations:
    | FunctionReturnType<typeof api.organizations.listInvitations>
    | undefined;
};

export function Workspace({
  route,
  organizations,
  activeOrganization,
  athletes,
  certificates,
  examiners,
  healthDeclarations,
  squads,
  squadMemberships,
  onOrganizationChange,
  onCreateOrganization,
  onCreateAthlete,
  onUpdateAthlete,
  onSetAthleteArchived,
  onSaveAthletePhoto,
  onSaveHealthDeclaration,
  onDeleteHealthDeclaration,
  onSaveCertificate,
  onDeleteCertificate,
  onSaveExaminer,
  onDeleteExaminer,
  onSaveSquad,
  onDeleteSquad,
  onAddSquadMembers,
  onRemoveSquadMembers,
  onSignOut,
  userLabel = "Konto",
  activeOrganizationDoc,
  organizationMembers,
  organizationInvitations,
}: WorkspaceProps) {
  const navigate = useNavigate();
  const now = new Date();
  const currentYear = now.getFullYear();
  const navigationYears =
    now.getMonth() >= 11 ? [currentYear, currentYear + 1] : [currentYear];
  const navigationTrainingGroups = useQuery(
    api.training.listNavigationGroups,
    activeOrganization
      ? {
          organizationId: activeOrganization.organization
            .id as Id<"organizations">,
          years: route.section === "training" ? [route.year] : navigationYears,
        }
      : "skip",
  );
  const [createOrganizationOpen, setCreateOrganizationOpen] = useState(false);
  const activeSection = route.section;
  const selectedAthlete =
    route.section === "athletes" && route.athleteId
      ? (athletes.find(({ id }) => id === route.athleteId) ?? null)
      : null;
  const navigationTarget =
    route.section === "squads" && route.squadId
      ? { type: "squad" as const, id: route.squadId }
      : route.section === "training" && route.groupId
        ? { type: "training" as const, id: route.groupId }
        : null;
  const navigationSquads = squads
    .filter((squad) => navigationYears.includes(squad.year))
    .sort((a, b) => b.year - a.year || a.name.localeCompare(b.name, "de"));

  function changeOrganization(organizationId: string) {
    void navigate({ to: "/" });
    onOrganizationChange(organizationId);
  }

  function openSquad(squad?: { id: string; year: number }) {
    if (squad)
      void navigate({
        to: "/squads/$squadId",
        params: { squadId: squad.id },
        search: { year: squad.year },
      });
    else void navigate({ to: "/squads", search: { year: currentYear } });
  }

  function openTrainingGroup(group?: { id: string; year: number }) {
    if (group)
      void navigate({
        to: "/training/$groupId",
        params: { groupId: group.id },
        search: { year: group.year },
      });
    else void navigate({ to: "/training", search: { year: currentYear } });
  }

  return (
    <SidebarProvider open>
      <CloseNavigationOnRouteChange />
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader className="border-b border-ink/15 px-3 py-4">
          <Brand />
          {activeOrganization && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  className="mt-3 h-auto min-h-12 border border-ink/15 bg-white px-2 py-2 data-[state=open]:bg-sidebar-accent"
                  isActive={activeSection === "organization"}
                  size="lg"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded border border-ink bg-lime text-xs font-black">
                    {activeOrganization.organization.name.slice(0, 1)}
                  </span>
                  <span className="grid min-w-0 flex-1 text-left leading-tight">
                    <span className="truncate text-xs font-extrabold">
                      {activeOrganization.organization.name}
                    </span>
                    <span className="truncate text-[10px] font-bold text-ink-soft">
                      {activeOrganization.membership.role}
                    </span>
                  </span>
                  <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-60" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                side="bottom"
                className="w-64 max-w-[calc(100vw-2rem)]"
              >
                <DropdownMenuLabel>Organisation</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {organizations.map((access) => {
                  const isActive =
                    access.organization.id ===
                    activeOrganization.organization.id;

                  return (
                    <DropdownMenuItem
                      key={access.organization.id}
                      className="min-h-12 gap-3 py-2"
                      onSelect={() =>
                        changeOrganization(access.organization.id)
                      }
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded border border-ink bg-paper text-xs font-black">
                        {access.organization.name.slice(0, 1)}
                      </span>
                      <span className="grid min-w-0 flex-1 leading-tight">
                        <span className="truncate font-bold">
                          {access.organization.name}
                        </span>
                        <span className="mt-0.5 truncate text-xs text-ink-soft">
                          {access.membership.role}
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
                <DropdownMenuItem
                  onSelect={() => setCreateOrganizationOpen(true)}
                >
                  <Plus aria-hidden="true" />
                  Organisation erstellen
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => void navigate({ to: "/organization" })}
                >
                  <Settings aria-hidden="true" />
                  Organisation verwalten
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </SidebarHeader>
        <SidebarContent className="px-2 py-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "overview"}
                onClick={() => void navigate({ to: "/" })}
              >
                <LayoutDashboard aria-hidden="true" />
                <span>Übersicht</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "athletes"}
                onClick={() => void navigate({ to: "/athletes" })}
              >
                <UsersRound aria-hidden="true" />
                <span>Athlet:innen</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "squads" && !route.squadId}
                onClick={() => openSquad()}
              >
                <Trophy aria-hidden="true" />
                <span>Kader</span>
              </SidebarMenuButton>
              {navigationSquads.length > 0 && (
                <SidebarMenuSub>
                  {navigationSquads.map((squad) => (
                    <SidebarMenuSubItem key={squad.id}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={
                          navigationTarget?.type === "squad" &&
                          navigationTarget.id === squad.id
                        }
                        title={`${squad.name} · ${squad.year}`}
                      >
                        <button
                          onClick={() =>
                            openSquad({ id: squad.id, year: squad.year })
                          }
                          type="button"
                        >
                          <span>{squad.name}</span>
                          <span className="ml-auto shrink-0 text-[10px] text-sidebar-foreground/60">
                            {squad.year}
                          </span>
                        </button>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              )}
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "training" && !route.groupId}
                onClick={() => openTrainingGroup()}
              >
                <Dumbbell aria-hidden="true" />
                <span>Trainingsgruppen</span>
              </SidebarMenuButton>
              {!!navigationTrainingGroups?.length && (
                <SidebarMenuSub>
                  {navigationTrainingGroups.map((group) => (
                    <SidebarMenuSubItem key={group.id}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={
                          navigationTarget?.type === "training" &&
                          navigationTarget.id === group.id
                        }
                        title={group.name}
                      >
                        <button
                          onClick={() =>
                            openTrainingGroup({
                              id: group.id,
                              year: group.year,
                            })
                          }
                          type="button"
                        >
                          <span>{group.name}</span>
                          <span className="ml-auto shrink-0 text-[10px] text-sidebar-foreground/60">
                            {group.years.join(" · ")}
                          </span>
                        </button>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="border-t border-ink/15 p-3">
          <ArchiveButton />
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-md border-2 border-ink bg-white">
              <UserRound aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-xs font-extrabold">{userLabel}</p>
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

      <SidebarInset className="min-h-svh min-w-0 bg-paper">
        <header className="flex h-14 shrink-0 items-center gap-3 px-3 md:hidden">
          <SidebarTrigger aria-label="Navigation umschalten" />
          <span className="text-sm font-bold truncate">
            {activeOrganization?.organization.name ?? "lifesaving.team"}
          </span>
        </header>
        <main className="flex min-w-0 flex-1 items-start justify-center px-3 pb-8 sm:px-6 md:pt-6 lg:px-9">
          {!activeOrganization ? (
            <section className="grid justify-items-start gap-5 rounded-lg border-2 border-ink bg-white p-6 shadow-[6px_6px_0_var(--color-ink)] sm:p-8">
              <h1 className="text-2xl font-black tracking-[-0.05em]">
                Keine Organisation
              </h1>
              <Button onClick={() => setCreateOrganizationOpen(true)}>
                <Plus aria-hidden="true" />
                Organisation erstellen
              </Button>
            </section>
          ) : activeSection === "overview" ? (
            <OverviewPage
              organizationId={activeOrganization.organization.id}
              athletes={athletes}
              certificates={certificates}
              squads={squads}
              memberships={squadMemberships}
              onOpenAthlete={(athleteId) =>
                void navigate({
                  to: "/athletes/$athleteId",
                  params: { athleteId },
                })
              }
            />
          ) : activeSection === "athletes" && selectedAthlete ? (
            <AthleteDetailsPage
              athlete={selectedAthlete}
              organizationId={activeOrganization.organization.id}
              certificates={certificates}
              examiners={examiners}
              healthDeclarations={healthDeclarations}
              onSaveCertificate={(id, type, date, location, examinerId) =>
                onSaveCertificate(
                  selectedAthlete.id,
                  id,
                  type,
                  date,
                  location,
                  examinerId,
                )
              }
              onDeleteCertificate={(id) =>
                onDeleteCertificate(selectedAthlete.id, id)
              }
              onSaveExaminer={onSaveExaminer}
              onDeleteExaminer={onDeleteExaminer}
              onSaveHealthDeclaration={(id, signedAt, file) =>
                onSaveHealthDeclaration(selectedAthlete.id, id, signedAt, file)
              }
              onDeleteHealthDeclaration={(id) =>
                onDeleteHealthDeclaration(selectedAthlete.id, id)
              }
              onUpdate={(name, dateOfBirth, gender, address, entryDate) =>
                onUpdateAthlete(
                  selectedAthlete.id,
                  name,
                  dateOfBirth,
                  gender,
                  address,
                  entryDate,
                )
              }
              onSavePhoto={(photoUrl, mimeType) =>
                onSaveAthletePhoto(selectedAthlete.id, photoUrl, mimeType)
              }
              backLabel={
                route.section === "athletes" && route.from === "squads"
                  ? "Kader"
                  : "Athlet:innen"
              }
              canAccessSignedDocuments={
                activeOrganization.membership.role !== "COACH"
              }
              onBack={() => {
                if (
                  route.section === "athletes" &&
                  route.from === "squads" &&
                  route.squadId
                )
                  void navigate({
                    to: "/squads/$squadId",
                    params: { squadId: route.squadId },
                    search: { year: route.year ?? currentYear },
                  });
                else void navigate({ to: "/athletes" });
              }}
            />
          ) : activeSection === "athletes" ? (
            <AthletesPage
              athletes={athletes}
              onCreateAthlete={onCreateAthlete}
              onSetArchived={onSetAthleteArchived}
              onSelectAthlete={(athleteId) =>
                void navigate({
                  to: "/athletes/$athleteId",
                  params: { athleteId },
                })
              }
            />
          ) : activeSection === "organization" && activeOrganizationDoc ? (
            <OrganizationAdministration
              key={activeOrganizationDoc._id}
              organization={activeOrganizationDoc}
              role={activeOrganization?.membership.role as MembershipRole}
              members={organizationMembers}
              invitations={organizationInvitations}
            />
          ) : activeSection === "training" ? (
            <Suspense
              fallback={
                <div className="min-h-24" role="status">
                  Trainingsgruppen werden geladen …
                </div>
              }
            >
              <TrainingGroupsPage
                key={`${activeOrganization.organization.id}:${route.section === "training" ? route.year : currentYear}`}
                organizationId={activeOrganization.organization.id}
                athletes={getOrganizationAthletes(
                  athletes,
                  activeOrganization.organization.id,
                )}
                year={route.section === "training" ? route.year : currentYear}
                selectedGroupId={
                  route.section === "training" ? (route.groupId ?? null) : null
                }
                week={route.section === "training" ? route.week : undefined}
                normal={route.section === "training" ? route.normal : undefined}
                onWeekChange={(groupId, week, normal) => {
                  if (route.section === "training")
                    void navigate({
                      to: "/training/$groupId",
                      params: { groupId },
                      search: {
                        year: route.year,
                        week,
                        normal: normal || undefined,
                      },
                    });
                }}
                selectedPlanId={
                  route.section === "training" ? route.planId : undefined
                }
                planningWizard={
                  route.section === "training" ? route.wizard : undefined
                }
                planningWizardStep={
                  route.section === "training" ? route.wizardStep : undefined
                }
                onYearChange={(nextYear) =>
                  void navigate({
                    to: "/training",
                    search: { year: nextYear },
                  })
                }
                onSelectionChange={(id, selectedYear) =>
                  id
                    ? void navigate({
                        to: "/training/$groupId",
                        params: { groupId: id },
                        search: { year: selectedYear },
                      })
                    : void navigate({
                        to: "/training",
                        search: { year: selectedYear },
                      })
                }
                onPlanSelectionChange={(planId, seasonYear) => {
                  if (route.section === "training" && route.groupId)
                    void navigate({
                      to: "/training/$groupId",
                      params: { groupId: route.groupId },
                      search: { year: seasonYear ?? route.year, plan: planId },
                    });
                }}
                onPlanningWizardChange={(wizard, wizardStep, planId) => {
                  if (route.section !== "training" || !route.groupId) return;
                  void navigate({
                    to: "/training/$groupId",
                    params: { groupId: route.groupId },
                    search: {
                      year: route.year,
                      plan: planId ?? route.planId,
                      wizard,
                      wizardStep,
                    },
                  });
                }}
              />
            </Suspense>
          ) : (
            <Suspense
              fallback={
                <div className="min-h-24" role="status">
                  Kader wird geladen …
                </div>
              }
            >
              <SquadsPage
                certificates={certificates}
                examiners={examiners}
                healthDeclarations={healthDeclarations}
                key={`${activeOrganization.organization.id}:${route.section === "squads" ? `${route.year}:${route.squadId ?? "list"}` : currentYear}`}
                athletes={getOrganizationAthletes(
                  athletes,
                  activeOrganization.organization.id,
                )}
                memberships={squadMemberships}
                organization={activeOrganization.organization}
                onAddMembers={onAddSquadMembers}
                onDeleteSquad={onDeleteSquad}
                onOpenAthlete={(athleteId, squadId) => {
                  const squad = squads.find((item) => item.id === squadId);
                  void navigate({
                    to: "/athletes/$athleteId",
                    params: { athleteId },
                    search: {
                      from: "squads",
                      squadId,
                      year: squad?.year ?? currentYear,
                    },
                  });
                }}
                initialSelectedSquadId={
                  route.section === "squads" ? (route.squadId ?? null) : null
                }
                onSelectionChange={(id) =>
                  id
                    ? openSquad(squads.find((item) => item.id === id))
                    : void navigate({
                        to: "/squads",
                        search: {
                          year:
                            route.section === "squads"
                              ? route.year
                              : currentYear,
                        },
                      })
                }
                onUpdateAthlete={onUpdateAthlete}
                onSaveCertificate={onSaveCertificate}
                onSaveAthletePhoto={onSaveAthletePhoto}
                onSaveHealthDeclaration={onSaveHealthDeclaration}
                onRemoveMembers={onRemoveSquadMembers}
                onSaveSquad={onSaveSquad}
                organizationId={activeOrganization.organization.id}
                year={route.section === "squads" ? route.year : currentYear}
                onYearChange={(nextYear) =>
                  void navigate({ to: "/squads", search: { year: nextYear } })
                }
                squads={getOrganizationSquads(
                  squads,
                  activeOrganization.organization.id,
                )}
              />
            </Suspense>
          )}
        </main>
      </SidebarInset>
      <CreateOrganizationDialog
        open={createOrganizationOpen}
        onOpenChange={setCreateOrganizationOpen}
        onCreate={onCreateOrganization}
      />
    </SidebarProvider>
  );
}

function CloseNavigationOnRouteChange() {
  const href = useLocation({ select: (l) => l.href });
  const { setOpenMobile } = useSidebar();
  useEffect(() => {
    setOpenMobile(false);
  }, [href, setOpenMobile]);
  return null;
}
