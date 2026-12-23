import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useAuthToken } from "@convex-dev/auth/react";
import {
  BookUser,
  Cake,
  Camera,
  Download,
  FileSignature,
  HeartPulse,
  LogIn,
  MoreHorizontal,
  PenLine,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Trophy,
  UserPlus,
  UsersRound,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ContentPanel,
  PageHeader,
  PageLayout,
  PageSection,
} from "@/components/layout/page-layout";
import { RowActionsMenu } from "@/components/layout/row-actions-menu";
import type { Athlete, AthleteAddress } from "@/features/athletes/model";
import { AthleteFormDialog } from "@/features/athletes/AthleteFormDialog";
import { formatPlainDate } from "@/features/athletes/dateInput";
import type { AthleteCertificate } from "@/features/athletes/model";
import {
  findStartAuthorizationCertificate,
  getMissingStartAuthorizationData,
  getStartAuthorizationProfileChecks,
} from "@/features/athletes/startAuthorization";
import type { Organization } from "@/features/organizations/model";
import type { AthleteHealthDeclaration } from "@/features/athletes/healthDeclarationModel";
import { getValidHealthDeclaration } from "@/features/athletes/healthDeclarationState";
import { fetchPrivateFileBlob } from "@/convex/usePrivateFileUrl";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { createHealthDeclarationDraftPdf } from "@/features/signatures/createHealthDeclarationDraftPdf";
import { toast } from "sonner";
import { AddSquadMembersDialog } from "./AddSquadMembersDialog";
import type { CompetitionSquad, SquadMembership } from "./model";
import { getSquadMembers } from "./squadState";
import { SquadFormDialog } from "./SquadFormDialog";

type Props = {
  organizationId: string;
  organization: Organization;
  squads: CompetitionSquad[];
  athletes: Athlete[];
  certificates: AthleteCertificate[];
  healthDeclarations: AthleteHealthDeclaration[];
  memberships: SquadMembership[];
  onSaveSquad: (id: string, name: string, year: number) => boolean;
  onDeleteSquad: (id: string) => boolean;
  onAddMembers: (squadId: string, athleteIds: string[]) => boolean;
  onRemoveMembers: (squadId: string, athleteIds: string[]) => boolean;
  onOpenAthlete: (athleteId: string, squadId: string) => void;
  initialSelectedSquadId?: string | null;
  onUpdateAthlete: (
    athleteId: string,
    name: string,
    dateOfBirth: string | null,
    gender: Athlete["gender"],
    address: AthleteAddress | null,
    organizationEntryDate: string | null,
  ) => boolean;
};

function safeDownloadName(value: string, fallback: string): string {
  return (
    value
      .normalize("NFKD")
      .replace(/[^a-zA-Z0-9-]+/g, "-")
      .replace(/^-|-$/g, "") || fallback
  );
}

function RequirementStatusIcon({
  label,
  complete,
  icon: Icon,
}: {
  label: string;
  complete: boolean;
  icon: typeof BookUser;
}) {
  const statusLabel = `${label}: ${complete ? "vollständig" : "fehlt"}`;
  return (
    <span
      aria-label={statusLabel}
      className={complete ? "text-emerald-700" : "text-muted-foreground"}
      role="listitem"
      title={statusLabel}
    >
      <Icon aria-hidden="true" className="size-4" />
    </span>
  );
}

function downloadPdfFile(pdfBytes: Uint8Array, fileName: string) {
  const blob = new Blob([new Uint8Array(pdfBytes)], {
    type: "application/pdf",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

async function prepareStartAuthorizationFiles(
  authToken: string | null,
  athlete: Athlete,
  healthDeclaration: AthleteHealthDeclaration | null,
) {
  const objectUrls: string[] = [];
  try {
    let preparedAthlete = athlete;
    let preparedDeclaration = healthDeclaration;
    if (athlete.passportPhotoStorageId) {
      if (!authToken)
        throw new Error("Anmeldung für privaten Fotoabruf fehlt.");
      const photoBlob = await fetchPrivateFileBlob(authToken, {
        kind: "athlete-photo",
        athleteId: athlete.id,
        storageId: athlete.passportPhotoStorageId,
      });
      const passportPhotoUrl = URL.createObjectURL(photoBlob);
      objectUrls.push(passportPhotoUrl);
      preparedAthlete = { ...athlete, passportPhotoUrl };
    }
    if (healthDeclaration?.storageId) {
      if (!authToken)
        throw new Error("Anmeldung für privaten Dokumentabruf fehlt.");
      const fileBlob = await fetchPrivateFileBlob(authToken, {
        kind: "health-declaration",
        declarationId: healthDeclaration.id,
        storageId: healthDeclaration.storageId,
      });
      const fileUrl = URL.createObjectURL(fileBlob);
      objectUrls.push(fileUrl);
      preparedDeclaration = { ...healthDeclaration, fileUrl };
    }
    return {
      athlete: preparedAthlete,
      healthDeclaration: preparedDeclaration,
      cleanup: () => objectUrls.forEach((url) => URL.revokeObjectURL(url)),
    };
  } catch (error) {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    throw error;
  }
}

export function SquadsPage({
  organizationId,
  organization,
  squads,
  athletes,
  certificates,
  healthDeclarations,
  memberships,
  onSaveSquad,
  onDeleteSquad,
  onAddMembers,
  onRemoveMembers,
  onOpenAthlete,
  initialSelectedSquadId = null,
  onUpdateAthlete,
}: Props) {
  const authToken = useAuthToken();
  const generateUploadUrl = useMutation(api.records.generateUploadUrl);
  const publishSignaturePacket = useMutation(api.signatures.publish);
  const [selectedSquadId, setSelectedSquadId] = useState<string | null>(
    initialSelectedSquadId,
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingSquad, setEditingSquad] = useState<CompetitionSquad>();
  const [deleteTarget, setDeleteTarget] = useState<CompetitionSquad>();
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [removeMembersOpen, setRemoveMembersOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Athlete>();
  const [bulkPrintPending, setBulkPrintPending] = useState(false);
  const [signaturePending, setSignaturePending] = useState(false);
  const [signatureLink, setSignatureLink] = useState<string | null>(null);
  const [signatureManagerOpen, setSignatureManagerOpen] = useState(false);
  const [rejectingPacketId, setRejectingPacketId] = useState<string | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [previewDocumentUrl, setPreviewDocumentUrl] = useState<string | null>(
    null,
  );
  const squad = squads.find(
    (item) =>
      item.id === selectedSquadId && item.organizationId === organizationId,
  );
  const signaturePackets = useQuery(
    api.signatures.listForSquad,
    squad ? { squadId: squad.id as Id<"squads"> } : "skip",
  );
  const reviewSignaturePacket = useMutation(api.signatures.review);
  const members = squad
    ? getSquadMembers(memberships, athletes, organizationId, squad.id)
    : [];
  const memberIds = new Set(
    memberships
      .filter(
        (membership) =>
          membership.organizationId === organizationId &&
          membership.squadId === squad?.id,
      )
      .map((membership) => membership.athleteId),
  );
  const activeAthletes = athletes.filter(
    (athlete) => athlete.organizationId === organizationId && !athlete.archived,
  );
  const allMembersSelected =
    members.length > 0 &&
    members.every((member) => selectedMemberIds.includes(member.id));

  function startCreate() {
    setEditingSquad(undefined);
    setFormOpen(true);
  }

  function startEdit(target: CompetitionSquad) {
    setEditingSquad(target);
    setFormOpen(true);
  }

  function closeForm(open: boolean) {
    setFormOpen(open);
    if (!open) setEditingSquad(undefined);
  }

  function confirmDeleteSquad() {
    if (!deleteTarget) return;
    if (onDeleteSquad(deleteTarget.id) && selectedSquadId === deleteTarget.id)
      setSelectedSquadId(null);
    setDeleteTarget(undefined);
  }

  function confirmRemoveMembers() {
    if (!squad) return;
    if (onRemoveMembers(squad.id, selectedMemberIds)) setSelectedMemberIds([]);
    setRemoveMembersOpen(false);
  }

  async function downloadStartAuthorization(
    member: Athlete,
    qualifyingCertificate: ReturnType<typeof findStartAuthorizationCertificate>,
    healthDeclaration: AthleteHealthDeclaration | null,
  ) {
    if (!squad) return;
    const missing = getMissingStartAuthorizationData(
      member,
      qualifyingCertificate,
    );

    if (missing.length) {
      toast.error("Startberechtigung kann nicht erstellt werden", {
        description: `Bitte ergänzen: ${missing.join(", ")}.`,
      });
      return;
    }
    if (!qualifyingCertificate) return;

    let preparedFiles:
      Awaited<ReturnType<typeof prepareStartAuthorizationFiles>> | undefined;
    try {
      const response = await fetch("/forms/start-authorization-template.pdf");
      if (!response.ok) throw new Error("Vorlage konnte nicht geladen werden.");
      preparedFiles = await prepareStartAuthorizationFiles(
        authToken,
        member,
        healthDeclaration,
      );
      const { createStartAuthorizationPdf } =
        await import("@/features/athletes/startAuthorizationPdf");
      const pdfBytes = await createStartAuthorizationPdf(
        new Uint8Array(await response.arrayBuffer()),
        {
          athlete: preparedFiles.athlete,
          organization,
          year: squad.year,
          qualifyingCertificate,
          healthDeclarationValid: Boolean(healthDeclaration),
          healthDeclaration: preparedFiles.healthDeclaration ?? undefined,
        },
      );
      downloadPdfFile(
        pdfBytes,
        `Startberechtigung-${safeDownloadName(member.name, "Athlet")}-${squad.year}.pdf`,
      );
      toast.success("Startberechtigung heruntergeladen");
    } catch {
      toast.error("Startberechtigung konnte nicht erstellt werden");
    } finally {
      preparedFiles?.cleanup();
    }
  }

  async function downloadSelectedStartAuthorizations() {
    if (!squad || bulkPrintPending) return;
    const selectedMembers = members.filter((member) =>
      selectedMemberIds.includes(member.id),
    );
    if (!selectedMembers.length) return;

    const selectedRecords = selectedMembers.map((member) => {
      const memberCertificates = certificates.filter(
        (certificate) =>
          certificate.organizationId === organizationId &&
          certificate.athleteId === member.id,
      );
      return {
        athlete: member,
        qualifyingCertificate: findStartAuthorizationCertificate(
          member.dateOfBirth,
          memberCertificates,
          `${squad.year}-12-31`,
        ),
        healthDeclaration: getValidHealthDeclaration(
          healthDeclarations,
          organizationId,
          member.id,
          squad.year,
        ),
      };
    });
    const incompleteRecords = selectedRecords
      .map(({ athlete, qualifyingCertificate }) => ({
        name: athlete.name,
        missing: getMissingStartAuthorizationData(
          athlete,
          qualifyingCertificate,
        ),
      }))
      .filter(({ missing }) => missing.length > 0);

    if (incompleteRecords.length) {
      const visibleProblems = incompleteRecords
        .slice(0, 4)
        .map(({ name, missing }) => `${name}: ${missing.join(", ")}`);
      const additionalCount = incompleteRecords.length - visibleProblems.length;
      toast.error("Sammeldruck nicht gestartet", {
        description: [
          ...visibleProblems,
          ...(additionalCount ? [`und ${additionalCount} weitere`] : []),
        ].join(" · "),
      });
      return;
    }

    setBulkPrintPending(true);
    const preparedFiles: Awaited<
      ReturnType<typeof prepareStartAuthorizationFiles>
    >[] = [];
    try {
      const response = await fetch("/forms/start-authorization-template.pdf");
      if (!response.ok) throw new Error("Vorlage konnte nicht geladen werden.");
      const { createCombinedStartAuthorizationPdf } =
        await import("@/features/athletes/startAuthorizationPdf");
      const readyRecords = selectedRecords.flatMap(
        ({ athlete, qualifyingCertificate, healthDeclaration }) =>
          qualifyingCertificate
            ? [{ athlete, qualifyingCertificate, healthDeclaration }]
            : [],
      );
      if (readyRecords.length !== selectedRecords.length) {
        throw new Error("Unvollständige Auswahl.");
      }

      for (const record of readyRecords) {
        preparedFiles.push(
          await prepareStartAuthorizationFiles(
            authToken,
            record.athlete,
            record.healthDeclaration,
          ),
        );
      }

      const pdfBytes = await createCombinedStartAuthorizationPdf(
        new Uint8Array(await response.arrayBuffer()),
        readyRecords.map(({ qualifyingCertificate }, index) => ({
          athlete: preparedFiles[index].athlete,
          organization,
          year: squad.year,
          qualifyingCertificate,
          healthDeclarationValid: Boolean(
            preparedFiles[index].healthDeclaration,
          ),
          healthDeclaration:
            preparedFiles[index].healthDeclaration ?? undefined,
        })),
        `${squad.name} · Wettkampfjahr ${squad.year}`,
      );
      downloadPdfFile(
        pdfBytes,
        `Startberechtigungen-${safeDownloadName(squad.name, "Kader")}-${squad.year}.pdf`,
      );
      toast.success(
        selectedMembers.length === 1
          ? "PDF heruntergeladen"
          : `Sammel-PDF mit ${selectedMembers.length} Startberechtigungen heruntergeladen`,
      );
    } catch {
      toast.error("Sammel-PDF konnte nicht erstellt werden");
    } finally {
      preparedFiles.forEach(({ cleanup }) => cleanup());
      setBulkPrintPending(false);
    }
  }

  async function uploadPdf(bytes: Uint8Array) {
    const uploadUrl = await generateUploadUrl({
      organizationId: organizationId as Id<"organizations">,
    });
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": "application/pdf" },
      body: new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    });
    if (!response.ok) throw new Error("PDF konnte nicht hochgeladen werden.");
    const result = (await response.json()) as { storageId: Id<"_storage"> };
    return result.storageId;
  }

  async function publishSignatureLink(
    member: Athlete,
    qualifyingCertificate: ReturnType<typeof findStartAuthorizationCertificate>,
  ) {
    if (!squad || signaturePending) return;
    const missing = getMissingStartAuthorizationData(
      member,
      qualifyingCertificate,
    );
    if (missing.length || !qualifyingCertificate) {
      toast.error("Unterschriftslink kann nicht erstellt werden", {
        description: "Bitte ergänzen: " + missing.join(", ") + ".",
      });
      return;
    }
    setSignaturePending(true);
    let preparedFiles:
      Awaited<ReturnType<typeof prepareStartAuthorizationFiles>> | undefined;
    try {
      const [startTemplateResponse, healthTemplateResponse] = await Promise.all(
        [
          fetch("/forms/start-authorization-template.pdf"),
          fetch("/forms/health-declaration-template.pdf"),
        ],
      );
      if (!startTemplateResponse.ok || !healthTemplateResponse.ok)
        throw new Error("Dokumentvorlage fehlt.");
      preparedFiles = await prepareStartAuthorizationFiles(
        authToken,
        member,
        null,
      );
      const { createStartAuthorizationPdf } =
        await import("@/features/athletes/startAuthorizationPdf");
      const [startBytes, healthBytes] = await Promise.all([
        createStartAuthorizationPdf(
          new Uint8Array(await startTemplateResponse.arrayBuffer()),
          {
            athlete: preparedFiles.athlete,
            organization,
            year: squad.year,
            qualifyingCertificate,
            healthDeclarationValid: false,
          },
        ),
        createHealthDeclarationDraftPdf(
          new Uint8Array(await healthTemplateResponse.arrayBuffer()),
          member,
        ),
      ]);
      const [startDraftStorageId, healthDraftStorageId] = await Promise.all([
        uploadPdf(startBytes),
        uploadPdf(healthBytes),
      ]);
      const [published] = await publishSignaturePacket({
        squadId: squad.id as Id<"squads">,
        entries: [
          {
            athleteId: member.id as Id<"athletes">,
            startDraftStorageId,
            healthDraftStorageId,
          },
        ],
      });
      if (!published)
        throw new Error("Unterschriftslink wurde nicht erstellt.");
      setSignatureLink(window.location.origin + "/sign/" + published.token);
    } catch {
      toast.error("Unterschriftslink konnte nicht erstellt werden");
    } finally {
      preparedFiles?.cleanup();
      setSignaturePending(false);
    }
  }

  return (
    <PageLayout className="space-y-8">
      {squad ? (
        <>
          <PageHeader
            actions={
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      aria-label="Weitere Kaderaktionen"
                      size="sm"
                      variant="outline"
                    >
                      <MoreHorizontal aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => startEdit(squad)}>
                      Bearbeiten
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => setDeleteTarget(squad)}
                      variant="destructive"
                    >
                      <Trash2 aria-hidden="true" />
                      Kader löschen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  onClick={() => setSignatureManagerOpen(true)}
                  size="sm"
                  variant="outline"
                >
                  <FileSignature aria-hidden="true" />
                  Unterschriften
                </Button>
                <Button onClick={() => setAddMembersOpen(true)} size="sm">
                  <UserPlus aria-hidden="true" />
                  Athlet:innen hinzufügen
                </Button>
              </>
            }
            backLabel="Kader"
            description={`Wettkampfjahr ${squad.year}`}
            onBack={() => {
              setSelectedSquadId(null);
              setSelectedMemberIds([]);
            }}
            title={squad.name}
          />
          <PageSection
            actions={
              <>
                <span className="text-sm font-semibold text-ink-soft">
                  {members.length}{" "}
                  {members.length === 1 ? "Mitglied" : "Mitglieder"}
                </span>
                {selectedMemberIds.length > 0 && (
                  <div
                    aria-label="Ausgewählte Mitgliedschaften"
                    aria-busy={bulkPrintPending}
                    aria-live="polite"
                    className="flex flex-wrap items-center gap-2 rounded-md border border-ink/20 bg-white px-3 py-2"
                    role="group"
                  >
                    <span className="text-sm font-semibold">
                      {selectedMemberIds.length} ausgewählt
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-label="Weitere Aktionen für Auswahl"
                          disabled={bulkPrintPending}
                          size="sm"
                          variant="outline"
                        >
                          <MoreHorizontal aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onSelect={() => setRemoveMembersOpen(true)}
                          variant="destructive"
                        >
                          <Trash2 aria-hidden="true" />
                          Aus Kader entfernen
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button
                      disabled={bulkPrintPending}
                      onClick={() => void downloadSelectedStartAuthorizations()}
                      size="sm"
                    >
                      <Download aria-hidden="true" />
                      {bulkPrintPending
                        ? "PDF wird erstellt …"
                        : "Sammel-PDF herunterladen"}
                    </Button>
                  </div>
                )}
              </>
            }
            id={`squad-${squad.id}-members`}
            title="Mitglieder"
          >
            {members.length ? (
              <ContentPanel padded={false}>
                <Table aria-label={`Mitglieder von ${squad.name}`}>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          aria-label={
                            allMembersSelected
                              ? "Auswahl aufheben"
                              : "Alle Mitglieder auswählen"
                          }
                          checked={allMembersSelected}
                          disabled={bulkPrintPending}
                          onCheckedChange={(checked) =>
                            setSelectedMemberIds(
                              checked ? members.map((member) => member.id) : [],
                            )
                          }
                        />
                      </TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Geburtsdatum
                      </TableHead>
                      <TableHead>Unterschriften</TableHead>
                      <TableHead>Unterlagen ({squad.year})</TableHead>
                      <TableHead>
                        <span className="sr-only">Dokumente</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((member) => {
                      const memberCertificates = certificates.filter(
                        (certificate) =>
                          certificate.organizationId === organizationId &&
                          certificate.athleteId === member.id,
                      );
                      const qualifyingCertificate =
                        findStartAuthorizationCertificate(
                          member.dateOfBirth,
                          memberCertificates,
                          `${squad.year}-12-31`,
                        );
                      const profileChecks = getStartAuthorizationProfileChecks(
                        member.address,
                        member.organizationEntryDate,
                      );
                      const healthDeclaration = getValidHealthDeclaration(
                        healthDeclarations,
                        organizationId,
                        member.id,
                        squad.year,
                      );
                      const photoAvailable = Boolean(
                        member.passportPhotoStorageId ||
                        member.passportPhotoUrl,
                      );
                      const profileComplete = Boolean(
                        profileChecks.addressComplete &&
                        profileChecks.organizationEntryDateSet &&
                        member.dateOfBirth,
                      );
                      const documentsComplete = Boolean(
                        qualifyingCertificate &&
                        photoAvailable &&
                        healthDeclaration,
                      );
                      const packet = signaturePackets?.find(
                        (item) => item.athleteId === member.id,
                      );
                      const athleteSigned = Boolean(
                        packet?.signatures.some(
                          (signature) => signature.role === "ATHLETE",
                        ),
                      );
                      const guardianSigned = Boolean(
                        packet?.signatures.some(
                          (signature) => signature.role === "GUARDIAN",
                        ),
                      );

                      return (
                        <TableRow key={member.id}>
                          <TableCell>
                            <Checkbox
                              aria-label={`${member.name} auswählen`}
                              checked={selectedMemberIds.includes(member.id)}
                              disabled={bulkPrintPending}
                              onCheckedChange={(checked) =>
                                setSelectedMemberIds((current) =>
                                  checked
                                    ? [...current, member.id]
                                    : current.filter((id) => id !== member.id),
                                )
                              }
                            />
                          </TableCell>
                          <TableHead scope="row">
                            <Button
                              className="h-auto min-h-0 p-0 font-bold text-ink underline decoration-transparent underline-offset-2 hover:decoration-current"
                              onClick={() => onOpenAthlete(member.id, squad.id)}
                              size="sm"
                              variant="link"
                            >
                              {member.name}
                            </Button>
                          </TableHead>
                          <TableCell className="hidden tabular-nums sm:table-cell">
                            {member.dateOfBirth
                              ? formatPlainDate(member.dateOfBirth)
                              : "–"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span
                                aria-label={
                                  "Athlet:in " +
                                  (athleteSigned
                                    ? "hat unterschrieben"
                                    : "hat noch nicht unterschrieben")
                                }
                                className={
                                  athleteSigned
                                    ? "text-emerald-700"
                                    : "text-muted-foreground"
                                }
                                title={
                                  "Athlet:in " +
                                  (athleteSigned
                                    ? "hat unterschrieben"
                                    : "hat noch nicht unterschrieben")
                                }
                              >
                                <PenLine
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              </span>
                              <span
                                aria-label={
                                  !packet
                                    ? "Noch keine Unterschriftsanfrage"
                                    : packet.requiresGuardian
                                      ? "Sorgeberechtigte:r " +
                                        (guardianSigned
                                          ? "hat unterschrieben"
                                          : "hat noch nicht unterschrieben")
                                      : "Keine Unterschrift einer sorgeberechtigten Person erforderlich"
                                }
                                className={
                                  !packet
                                    ? "text-muted-foreground"
                                    : packet.requiresGuardian
                                      ? guardianSigned
                                        ? "text-emerald-700"
                                        : "text-muted-foreground"
                                      : "text-muted-foreground/30"
                                }
                                title={
                                  !packet
                                    ? "Noch keine Unterschriftsanfrage"
                                    : packet.requiresGuardian
                                      ? "Sorgeberechtigte:r " +
                                        (guardianSigned
                                          ? "hat unterschrieben"
                                          : "hat noch nicht unterschrieben")
                                      : "Keine Unterschrift einer sorgeberechtigten Person erforderlich"
                                }
                              >
                                <UsersRound
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              </span>
                              {packet?.status === "REJECTED" && (
                                <span className="text-xs font-semibold text-destructive">
                                  Überarbeitung
                                </span>
                              )}
                              {packet?.status === "READY_FOR_REVIEW" && (
                                <span className="text-xs font-semibold">
                                  Prüfung
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div
                              aria-label={`${member.name}: Vollständigkeit der Unterlagen`}
                              className="flex items-center gap-2"
                              role="list"
                            >
                              <RequirementStatusIcon
                                complete={Boolean(member.dateOfBirth)}
                                icon={Cake}
                                label="Geburtsdatum"
                              />
                              <RequirementStatusIcon
                                complete={profileChecks.addressComplete}
                                icon={BookUser}
                                label="Adresse"
                              />
                              <RequirementStatusIcon
                                complete={
                                  profileChecks.organizationEntryDateSet
                                }
                                icon={LogIn}
                                label="Eintrittsdatum"
                              />
                              <RequirementStatusIcon
                                complete={photoAvailable}
                                icon={Camera}
                                label="Foto"
                              />
                              <RequirementStatusIcon
                                complete={Boolean(qualifyingCertificate)}
                                icon={ShieldCheck}
                                label="Gültiges Abzeichen"
                              />
                              <RequirementStatusIcon
                                complete={Boolean(healthDeclaration)}
                                icon={HeartPulse}
                                label="Gültige Gesundheitserklärung"
                              />
                            </div>
                            {qualifyingCertificate && (
                              <p className="mt-1 text-xs text-ink-soft">
                                {qualifyingCertificate.certificate.type} ·{" "}
                                {formatPlainDate(
                                  qualifyingCertificate.certificate.date,
                                )}
                                {qualifyingCertificate.combinedExercise && (
                                  <>
                                    {" · Kombi "}
                                    {formatPlainDate(
                                      qualifyingCertificate.combinedExercise
                                        .date,
                                    )}
                                  </>
                                )}
                              </p>
                            )}
                            {(!profileComplete || !documentsComplete) && (
                              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                                {!profileComplete && (
                                  <Button
                                    className="mt-1 h-auto min-h-0 px-0 py-0 text-xs"
                                    onClick={() => setEditingMember(member)}
                                    size="sm"
                                    variant="link"
                                  >
                                    <Pencil aria-hidden="true" />
                                    Angaben ergänzen
                                  </Button>
                                )}
                                {!documentsComplete && (
                                  <Button
                                    className="mt-1 h-auto min-h-0 px-0 py-0 text-xs"
                                    onClick={() =>
                                      onOpenAthlete(member.id, squad.id)
                                    }
                                    size="sm"
                                    variant="link"
                                  >
                                    Unterlagen öffnen
                                  </Button>
                                )}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button
                              aria-label={`Startberechtigung für ${member.name} als PDF herunterladen`}
                              onClick={() =>
                                void downloadStartAuthorization(
                                  member,
                                  qualifyingCertificate,
                                  healthDeclaration,
                                )
                              }
                              size="sm"
                              variant="outline"
                            >
                              <Download aria-hidden="true" />
                              PDF
                            </Button>
                            <Button
                              aria-label={
                                "Unterschriftslink für " +
                                member.name +
                                " erstellen"
                              }
                              disabled={signaturePending}
                              onClick={() =>
                                void publishSignatureLink(
                                  member,
                                  qualifyingCertificate,
                                )
                              }
                              size="icon-sm"
                              variant="outline"
                            >
                              <FileSignature aria-hidden="true" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </ContentPanel>
            ) : (
              <ContentPanel>
                <p className="font-semibold text-ink-soft">
                  Noch keine Mitglieder
                </p>
              </ContentPanel>
            )}
          </PageSection>
          {addMembersOpen && (
            <AddSquadMembersDialog
              athletes={activeAthletes}
              existingIds={memberIds}
              onAdd={(athleteIds) => onAddMembers(squad.id, athleteIds)}
              onOpenChange={setAddMembersOpen}
              open={addMembersOpen}
            />
          )}
          <AlertDialog
            open={removeMembersOpen}
            onOpenChange={setRemoveMembersOpen}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Mitgliedschaften entfernen?</AlertDialogTitle>
                <AlertDialogDescription>
                  {selectedMemberIds.length} Athlet:innen werden aus „
                  {squad.name}“ entfernt. Ihre Profile und andere
                  Kaderzuordnungen bleiben bestehen.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmRemoveMembers}
                  variant="destructive"
                >
                  Entfernen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {editingMember && (
            <AthleteFormDialog
              athlete={editingMember}
              expandOptionalFields
              onOpenChange={(open) => {
                if (!open) setEditingMember(undefined);
              }}
              onSave={(name, dateOfBirth, gender, address, entryDate) =>
                onUpdateAthlete(
                  editingMember.id,
                  name,
                  dateOfBirth,
                  gender,
                  address,
                  entryDate,
                )
              }
              open
            />
          )}
        </>
      ) : (
        <>
          <PageHeader
            actions={
              <Button onClick={startCreate} size="sm">
                <Plus aria-hidden="true" />
                Kader anlegen
              </Button>
            }
            description="Wettkämpfe und Startberechtigungen organisieren"
            title="Kader"
          />
          {squads.length ? (
            <ContentPanel padded={false}>
              <Table aria-label="Kader">
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Jahr</TableHead>
                    <TableHead>Mitglieder</TableHead>
                    <TableHead>
                      <span className="sr-only">Aktionen</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {squads.map((item) => {
                    const count = memberships.filter(
                      (membership) =>
                        membership.organizationId === organizationId &&
                        membership.squadId === item.id,
                    ).length;
                    return (
                      <TableRow
                        className="cursor-pointer"
                        key={item.id}
                        onClick={() => setSelectedSquadId(item.id)}
                      >
                        <TableHead scope="row">
                          <Button
                            aria-label={`Details für ${item.name} öffnen`}
                            className="h-auto min-h-0 p-0 font-bold text-ink underline decoration-transparent underline-offset-2 hover:decoration-current"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedSquadId(item.id);
                            }}
                            size="sm"
                            variant="link"
                          >
                            <Trophy aria-hidden="true" className="size-4" />
                            {item.name}
                          </Button>
                        </TableHead>
                        <TableCell className="tabular-nums">
                          {item.year}
                        </TableCell>
                        <TableCell>{count}</TableCell>
                        <TableCell>
                          <RowActionsMenu label={`Aktionen für ${item.name}`}>
                            <DropdownMenuItem onSelect={() => startEdit(item)}>
                              <Pencil aria-hidden="true" />
                              Bearbeiten
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => setDeleteTarget(item)}
                              variant="destructive"
                            >
                              <Trash2 aria-hidden="true" />
                              Löschen
                            </DropdownMenuItem>
                          </RowActionsMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ContentPanel>
          ) : (
            <ContentPanel className="max-w-3xl">
              <p className="font-semibold text-ink-soft">Keine Kader</p>
            </ContentPanel>
          )}
        </>
      )}

      {formOpen && (
        <SquadFormDialog
          onOpenChange={closeForm}
          onSave={onSaveSquad}
          open={formOpen}
          squad={editingSquad}
        />
      )}
      <Dialog
        open={Boolean(signatureLink)}
        onOpenChange={(open) => {
          if (!open) setSignatureLink(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unterschriftslink bereit</DialogTitle>
            <DialogDescription>
              Teile den Link mit Athlet:in und gegebenenfalls einer
              sorgeberechtigten Person. Er ist 14 Tage gültig.
            </DialogDescription>
          </DialogHeader>
          <Input
            aria-label="Unterschriftslink"
            readOnly
            value={signatureLink ?? ""}
          />
          <DialogFooter>
            <Button
              onClick={async () => {
                if (!signatureLink) return;
                try {
                  await navigator.clipboard.writeText(signatureLink);
                  toast.success("Link kopiert");
                } catch {
                  toast.error("Link konnte nicht kopiert werden");
                }
              }}
            >
              Link kopieren
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={signatureManagerOpen}
        onOpenChange={setSignatureManagerOpen}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Unterschriften · {squad?.name}</DialogTitle>
            <DialogDescription>
              Offene Unterschriften prüfen und freigeben. Links kannst du über
              das Symbol in der Kaderliste neu erstellen.
            </DialogDescription>
          </DialogHeader>
          {!signaturePackets?.length ? (
            <p className="text-sm text-ink-soft">
              Noch keine Unterschriftsanfragen.
            </p>
          ) : (
            <ul className="divide-y rounded-md border">
              {signaturePackets.map((packet) => {
                const status = packet.status;
                return (
                  <li className="space-y-2 p-3" key={packet.id}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-bold">{packet.athleteName}</p>
                        <p className="text-xs text-ink-soft">
                          Version {packet.revision} ·{" "}
                          {new Date(packet.expiresAt).toLocaleDateString(
                            "de-DE",
                          )}
                        </p>
                      </div>
                      <span className="text-sm font-semibold">
                        {status === "AWAITING_SIGNATURES"
                          ? "Wartet auf Unterschrift"
                          : status === "SIGNING"
                            ? "Wird verarbeitet"
                            : status === "READY_FOR_REVIEW"
                              ? "Prüfung erforderlich"
                              : status === "APPROVED"
                                ? "Freigegeben"
                                : status === "REJECTED"
                                  ? "Abgelehnt"
                                  : status === "EXPIRED"
                                    ? "Abgelaufen"
                                    : "Ersetzt"}
                      </span>
                    </div>
                    {packet.signatures.length > 0 && (
                      <p className="text-sm text-ink-soft">
                        Unterschrieben:{" "}
                        {packet.signatures
                          .map(
                            (signature) =>
                              signature.signerName +
                              " (" +
                              (signature.role === "ATHLETE"
                                ? "Athlet:in"
                                : "Sorgeberechtigte:r") +
                              ")",
                          )
                          .join(", ")}
                      </p>
                    )}
                    {status === "READY_FOR_REVIEW" &&
                      packet.healthHasRestrictions && (
                        <p className="text-sm font-semibold">
                          Gesundheitliche Einschränkungen:{" "}
                          {packet.healthRestrictions}
                        </p>
                      )}
                    {status === "READY_FOR_REVIEW" && packet.canReview && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={async () => {
                            try {
                              if (!authToken) throw new Error();
                              const url = new URL(
                                import.meta.env.VITE_CONVEX_SITE_URL +
                                  "/signed-document",
                              );
                              url.searchParams.set("packetId", packet.id);
                              url.searchParams.set(
                                "type",
                                "START_AUTHORIZATION",
                              );
                              const response = await fetch(url, {
                                headers: {
                                  Authorization: "Bearer " + authToken,
                                },
                              });
                              if (!response.ok) throw new Error();
                              setSignatureManagerOpen(false);
                              setPreviewDocumentUrl(
                                URL.createObjectURL(await response.blob()),
                              );
                            } catch {
                              toast.error(
                                "Dokument konnte nicht geladen werden",
                              );
                            }
                          }}
                          size="sm"
                          variant="outline"
                        >
                          Startberechtigung ansehen
                        </Button>
                        <Button
                          onClick={async () => {
                            try {
                              if (!authToken) throw new Error();
                              const url = new URL(
                                import.meta.env.VITE_CONVEX_SITE_URL +
                                  "/signed-document",
                              );
                              url.searchParams.set("packetId", packet.id);
                              url.searchParams.set(
                                "type",
                                "HEALTH_SELF_DECLARATION",
                              );
                              const response = await fetch(url, {
                                headers: {
                                  Authorization: "Bearer " + authToken,
                                },
                              });
                              if (!response.ok) throw new Error();
                              setSignatureManagerOpen(false);
                              setPreviewDocumentUrl(
                                URL.createObjectURL(await response.blob()),
                              );
                            } catch {
                              toast.error(
                                "Dokument konnte nicht geladen werden",
                              );
                            }
                          }}
                          size="sm"
                          variant="outline"
                        >
                          Gesundheit ansehen
                        </Button>
                        <Button
                          onClick={() =>
                            void reviewSignaturePacket({
                              packetId: packet.id as Id<"signaturePackets">,
                              approve: true,
                            })
                              .then(() =>
                                toast.success("Dokumente freigegeben"),
                              )
                              .catch(() =>
                                toast.error("Freigabe fehlgeschlagen"),
                              )
                          }
                          size="sm"
                        >
                          Freigeben
                        </Button>
                        <Button
                          onClick={() => {
                            setRejectingPacketId(packet.id);
                            setRejectionReason("");
                          }}
                          size="sm"
                          variant="outline"
                        >
                          Ablehnen
                        </Button>
                      </div>
                    )}
                    {rejectingPacketId === packet.id && (
                      <div className="flex flex-wrap gap-2">
                        <Input
                          aria-label={
                            "Ablehnungsgrund für " + packet.athleteName
                          }
                          onChange={(event) =>
                            setRejectionReason(event.target.value)
                          }
                          placeholder="Grund der Ablehnung"
                          value={rejectionReason}
                        />
                        <Button
                          disabled={!rejectionReason.trim()}
                          onClick={() =>
                            void reviewSignaturePacket({
                              packetId: packet.id as Id<"signaturePackets">,
                              approve: false,
                              reason: rejectionReason,
                            })
                              .then(() => {
                                setRejectingPacketId(null);
                                toast.success("Dokumente abgelehnt");
                              })
                              .catch(() =>
                                toast.error("Ablehnung fehlgeschlagen"),
                              )
                          }
                          size="sm"
                          variant="destructive"
                        >
                          Ablehnen
                        </Button>
                        <Button
                          onClick={() => setRejectingPacketId(null)}
                          size="sm"
                          variant="ghost"
                        >
                          Abbrechen
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(previewDocumentUrl)}
        onOpenChange={(open) => {
          if (!open && previewDocumentUrl) {
            URL.revokeObjectURL(previewDocumentUrl);
            setPreviewDocumentUrl(null);
          }
        }}
      >
        <DialogContent className="grid h-[85vh] max-w-5xl grid-rows-[auto_1fr]">
          <DialogHeader>
            <DialogTitle>Unterschriebenes Dokument</DialogTitle>
          </DialogHeader>
          {previewDocumentUrl && (
            <iframe
              className="h-full min-h-0 w-full rounded-md border"
              src={previewDocumentUrl}
              title="Unterschriebenes PDF"
            />
          )}
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kader löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              „{deleteTarget?.name}“ und seine Mitgliedschaften werden gelöscht.
              Athlet:innenprofile und ihre Mitgliedschaften in anderen Kadern
              bleiben bestehen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(undefined)}>
              Abbrechen
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSquad}
              variant="destructive"
            >
              Kader löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageLayout>
  );
}
