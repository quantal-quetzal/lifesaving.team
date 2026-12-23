import { lazy, Suspense, useState } from "react";
import {
  Check,
  ChevronsUpDown,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Plus,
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
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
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
import type { Doc } from "../../../convex/_generated/dataModel";
import type { FunctionReturnType } from "convex/server";
import { api } from "../../../convex/_generated/api";
import { OrganizationAdministration } from "@/features/organizations/OrganizationAdministration";
import { OverviewPage } from "@/features/workspace/OverviewPage";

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
  onAddSquadMembers: (squadId: string, athleteIds: string[]) => boolean;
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
  const [createOrganizationOpen, setCreateOrganizationOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<
    "overview" | "athletes" | "squads" | "organization" | "training"
  >("overview");
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(
    null,
  );
  const [athleteReturn, setAthleteReturn] = useState<
    { section: "athletes" } | { section: "squads"; squadId: string }
  >({ section: "athletes" });
  const selectedAthlete =
    athletes.find(({ id }) => id === selectedAthleteId) ?? null;

  function changeOrganization(organizationId: string) {
    setSelectedAthleteId(null);
    setAthleteReturn({ section: "athletes" });
    onOrganizationChange(organizationId);
  }

  return (
    <SidebarProvider open>
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader className="border-b-2 border-sidebar-border px-3 py-4">
          <Brand />
          {activeOrganization && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  className="mt-3 h-auto min-h-12 border-2 border-sidebar-border bg-white px-2 py-2 data-[state=open]:bg-sidebar-accent"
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
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </SidebarHeader>
        <SidebarContent className="px-2 py-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "overview"}
                onClick={() => {
                  setActiveSection("overview");
                  setSelectedAthleteId(null);
                }}
              >
                <LayoutDashboard aria-hidden="true" />
                <span>Übersicht</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "athletes"}
                onClick={() => {
                  setActiveSection("athletes");
                  setSelectedAthleteId(null);
                  setAthleteReturn({ section: "athletes" });
                }}
              >
                <UsersRound aria-hidden="true" />
                <span>Athlet:innen</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "organization"}
                onClick={() => {
                  setActiveSection("organization");
                  setSelectedAthleteId(null);
                }}
              >
                <UserRound aria-hidden="true" />
                <span>Organisation</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "squads"}
                onClick={() => {
                  setActiveSection("squads");
                  setSelectedAthleteId(null);
                }}
              >
                <Trophy aria-hidden="true" />
                <span>Kader</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={activeSection === "training"}
                onClick={() => {
                  setActiveSection("training");
                  setSelectedAthleteId(null);
                }}
              >
                <Dumbbell aria-hidden="true" />
                <span>Trainingsgruppen</span>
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

      <SidebarInset className="min-h-svh bg-paper">
        <header className="flex h-14 shrink-0 items-center gap-3 px-4 md:hidden">
          <SidebarTrigger aria-label="Navigation umschalten" />
          <Separator orientation="vertical" className="h-5 bg-ink/20" />
        </header>
        <main className="flex flex-1 items-start justify-center p-6 sm:p-10">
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
              onOpenAthlete={(athleteId) => {
                setAthleteReturn({ section: "athletes" });
                setActiveSection("athletes");
                setSelectedAthleteId(athleteId);
              }}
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
                athleteReturn.section === "squads" ? "Kader" : "Athlet:innen"
              }
              canAccessSignedDocuments={
                activeOrganization.membership.role !== "COACH"
              }
              onBack={() => {
                setSelectedAthleteId(null);
                if (athleteReturn.section === "squads") {
                  setActiveSection("squads");
                }
              }}
            />
          ) : activeSection === "athletes" ? (
            <AthletesPage
              athletes={athletes}
              onCreateAthlete={onCreateAthlete}
              onSetArchived={onSetAthleteArchived}
              onSelectAthlete={(athleteId) => {
                setAthleteReturn({ section: "athletes" });
                setSelectedAthleteId(athleteId);
              }}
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
                organizationId={activeOrganization.organization.id}
                athletes={getOrganizationAthletes(
                  athletes,
                  activeOrganization.organization.id,
                )}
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
                key={activeOrganization.organization.id}
                athletes={getOrganizationAthletes(
                  athletes,
                  activeOrganization.organization.id,
                )}
                memberships={squadMemberships}
                organization={activeOrganization.organization}
                onAddMembers={onAddSquadMembers}
                onDeleteSquad={onDeleteSquad}
                onOpenAthlete={(athleteId, squadId) => {
                  setAthleteReturn({
                    section: "squads",
                    squadId,
                  });
                  setActiveSection("athletes");
                  setSelectedAthleteId(athleteId);
                }}
                initialSelectedSquadId={
                  athleteReturn.section === "squads"
                    ? athleteReturn.squadId
                    : null
                }
                onUpdateAthlete={onUpdateAthlete}
                onSaveCertificate={onSaveCertificate}
                onSaveAthletePhoto={onSaveAthletePhoto}
                onSaveHealthDeclaration={onSaveHealthDeclaration}
                onRemoveMembers={onRemoveSquadMembers}
                onSaveSquad={onSaveSquad}
                organizationId={activeOrganization.organization.id}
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
