import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import type { Id } from "../../convex/_generated/dataModel";
import { api } from "../../convex/_generated/api";
import type { FunctionReturnType } from "convex/server";
import { toast } from "sonner";
import type {
  Athlete,
  AthleteCertificate,
  CertificateExaminer,
} from "@/features/athletes/model";
import type { AthleteHealthDeclaration } from "@/features/athletes/healthDeclarationModel";
import type {
  CompetitionSquad,
  SquadMembership,
} from "@/features/squads/model";
import type { OrganizationAccess } from "@/features/organizations/model";
import type { Landesverband } from "@/domain/organizations";
import type { WorkspaceRouteState } from "@/features/workspace/routeState";

const Workspace = lazy(() =>
  import("@/features/workspace/Workspace").then((module) => ({
    default: module.Workspace,
  })),
);

const report = (operation: Promise<unknown>, message: string) => {
  void operation.catch(() => toast.error(message));
};

export function ConvexWorkspaceData({ route }: { route: WorkspaceRouteState }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useAuthActions();
  const records = useQuery(
    api.organizations.listMine,
    isAuthenticated ? {} : "skip",
  );
  const [activeId, setActiveId] = useState<Id<"organizations"> | null>(() => {
    const saved = sessionStorage.getItem("activeOrganizationId");
    return saved ? (saved as Id<"organizations">) : null;
  });
  const activeAccess =
    records?.find((item) => item.organization._id === activeId) ??
    records?.[0] ??
    null;
  const organizationId = activeAccess?.organization._id;
  const snapshot = useQuery(
    api.workspace.snapshot,
    organizationId ? { organizationId } : "skip",
  );
  const memberRows = useQuery(
    api.organizations.members,
    organizationId ? { organizationId } : "skip",
  );
  const canManage = activeAccess?.role !== "COACH";
  const invitationQueryArgs =
    activeAccess && canManage && activeAccess.organization._id
      ? { organizationId: activeAccess.organization._id }
      : "skip";
  const inviteRows = useQuery(
    api.organizations.listInvitations,
    invitationQueryArgs,
  );

  const createOrganization = useMutation(api.organizations.create);
  const createAthlete = useMutation(api.athletes.create);
  const updateAthlete = useMutation(api.athletes.update);
  const setArchived = useMutation(api.athletes.setArchived);
  const savePhoto = useMutation(api.records.saveAthletePhoto);
  const saveCertificate = useMutation(api.records.saveCertificate);
  const deleteCertificate = useMutation(api.records.deleteCertificate);
  const saveExaminer = useMutation(api.organizations.saveExaminer);
  const deleteExaminer = useMutation(api.organizations.deleteExaminer);
  const saveDeclaration = useMutation(api.records.saveHealthDeclaration);
  const deleteDeclaration = useMutation(api.records.deleteHealthDeclaration);
  const saveSquad = useMutation(api.records.saveSquad);
  const deleteSquad = useMutation(api.records.deleteSquad);
  const changeMembers = useMutation(api.records.changeSquadMembers);
  const uploadUrl = useMutation(api.records.generateUploadUrl);

  useEffect(() => {
    if (organizationId)
      sessionStorage.setItem("activeOrganizationId", organizationId);
    else sessionStorage.removeItem("activeOrganizationId");
  }, [organizationId]);

  const organizations: OrganizationAccess[] = useMemo(
    () =>
      (records ?? []).map(({ organization, role }) => ({
        organization: {
          id: organization._id,
          name: organization.name,
          isPersonal: false,
          landesverband: organization.landesverband as Landesverband,
          bezirk: organization.bezirk,
          gliederung: organization.gliederung,
        },
        membership: { organizationId: organization._id, role },
      })),
    [records],
  );

  const data = useMemo(
    () =>
      snapshot
        ? {
            ...snapshot,
            athletes: snapshot.athletes.map((athlete) => ({
              ...athlete,
              passportPhotoUrl: null,
            })),
            healthDeclarations: snapshot.healthDeclarations.map(
              (declaration) => ({
                ...declaration,
                fileUrl: "",
              }),
            ),
          }
        : undefined,
    [snapshot],
  );

  if (
    isLoading ||
    (isAuthenticated && records === undefined) ||
    (organizationId && snapshot === undefined)
  ) {
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  }
  if (!isAuthenticated) return null;
  const orgId = organizationId;

  function uploadFile(organizationId: Id<"organizations">, fileUrl: string) {
    return fetch(fileUrl)
      .then((response) => response.blob())
      .then(async (blob) => {
        const url = await uploadUrl({ organizationId });
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": blob.type || "application/octet-stream" },
          body: blob,
        });
        if (!response.ok)
          throw new Error("Datei konnte nicht hochgeladen werden.");
        return (await response.json()).storageId as Id<"_storage">;
      });
  }

  return (
    <Suspense
      fallback={<main className="min-h-screen bg-paper" aria-busy="true" />}
    >
      <Workspace
        route={route}
        organizations={organizations}
        activeOrganization={
          activeAccess
            ? (organizations.find(
                (item) =>
                  item.organization.id === activeAccess.organization._id,
              ) ?? null)
            : null
        }
        activeOrganizationDoc={activeAccess?.organization ?? null}
        organizationMembers={
          memberRows as
            | FunctionReturnType<typeof api.organizations.members>
            | undefined
        }
        organizationInvitations={
          inviteRows as
            | FunctionReturnType<typeof api.organizations.listInvitations>
            | undefined
        }
        athletes={(data?.athletes ?? []) as Athlete[]}
        certificates={(data?.certificates ?? []) as AthleteCertificate[]}
        examiners={(data?.examiners ?? []) as CertificateExaminer[]}
        healthDeclarations={
          (data?.healthDeclarations ?? []) as AthleteHealthDeclaration[]
        }
        squads={(data?.squads ?? []) as CompetitionSquad[]}
        squadMemberships={(data?.squadMemberships ?? []) as SquadMembership[]}
        userLabel="Konto"
        onOrganizationChange={(id) => setActiveId(id as Id<"organizations">)}
        onCreateOrganization={(name, landesverband, bezirk, gliederung) => {
          report(
            createOrganization({
              name,
              landesverband,
              bezirk,
              gliederung,
            }).then(setActiveId),
            "Organisation konnte nicht erstellt werden.",
          );
          return true;
        }}
        onCreateAthlete={(name, dateOfBirth, gender) => {
          if (!orgId) return false;
          const [firstName, ...rest] = name.trim().split(/\s+/);
          if (!firstName) {
            toast.error("Bitte einen Namen eingeben.");
            return false;
          }
          report(
            createAthlete({
              organizationId: orgId,
              firstName,
              lastName: rest.join(" "),
              dateOfBirth,
              gender,
              address: null,
              organizationEntryDate: null,
            }),
            "Athlet:in konnte nicht angelegt werden.",
          );
          return true;
        }}
        onUpdateAthlete={(
          id,
          name,
          dateOfBirth,
          gender,
          address,
          organizationEntryDate,
        ) => {
          const athlete = data?.athletes.find((item) => item.id === id);
          if (!athlete) return false;
          const [firstName, ...rest] = name.trim().split(/\s+/);
          if (!firstName) {
            toast.error("Bitte einen Namen eingeben.");
            return false;
          }
          report(
            updateAthlete({
              athleteId: id as Id<"athletes">,
              firstName,
              lastName: rest.join(" "),
              dateOfBirth,
              gender,
              address,
              organizationEntryDate,
            }),
            "Athlet:in konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onSetAthleteArchived={(id, archived) => {
          report(
            setArchived({ athleteId: id as Id<"athletes">, archived }),
            "Archivstatus konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onSaveAthletePhoto={(id, photoUrl, mimeType) => {
          if (!photoUrl || !mimeType) {
            report(
              savePhoto({
                athleteId: id as Id<"athletes">,
                storageId: null,
                mimeType: null,
              }),
              "Foto konnte nicht entfernt werden.",
            );
            return true;
          }
          if (!orgId) return false;
          report(
            uploadFile(orgId, photoUrl).then((storageId) =>
              savePhoto({
                athleteId: id as Id<"athletes">,
                storageId,
                mimeType,
              }),
            ),
            "Foto konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onSaveCertificate={(
          athleteId,
          certificateId,
          type,
          date,
          location,
          examinerId,
        ) => {
          if (!orgId) return false;
          const savedId = data?.certificates.some(
            (item) => item.id === certificateId,
          )
            ? (certificateId as Id<"certificates">)
            : undefined;
          report(
            saveCertificate({
              organizationId: orgId,
              athleteId: athleteId as Id<"athletes">,
              ...(savedId ? { certificateId: savedId } : {}),
              type,
              date,
              examLocation: location,
              examinerId: examinerId as Id<"examiners"> | null,
            }),
            "Abzeichen konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onDeleteCertificate={(athleteId, certificateId) => {
          void athleteId;
          report(
            deleteCertificate({
              certificateId: certificateId as Id<"certificates">,
            }),
            "Abzeichen konnte nicht gelöscht werden.",
          );
          return true;
        }}
        onSaveExaminer={(id, name, licenseNumber) => {
          if (!orgId) return false;
          const savedId = data?.examiners.some((item) => item.id === id)
            ? (id as Id<"examiners">)
            : undefined;
          report(
            saveExaminer({
              organizationId: orgId,
              ...(savedId ? { examinerId: savedId } : {}),
              name,
              licenseNumber,
            }),
            "Prüfer:in konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onDeleteExaminer={(id) => {
          report(
            deleteExaminer({ examinerId: id as Id<"examiners"> }),
            "Prüfer:in kann noch bei einem Abzeichen verwendet werden.",
          );
          return true;
        }}
        onSaveHealthDeclaration={(athleteId, declarationId, signedAt, file) => {
          if (!orgId) return false;
          const savedId = data?.healthDeclarations.some(
            (item) => item.id === declarationId,
          )
            ? (declarationId as Id<"healthDeclarations">)
            : undefined;
          const save = (storageId: Id<"_storage">) =>
            saveDeclaration({
              organizationId: orgId,
              athleteId: athleteId as Id<"athletes">,
              ...(savedId ? { declarationId: savedId } : {}),
              signedAt,
              storageId,
              fileName: file.fileName,
              mimeType: file.mimeType,
            });
          report(
            file.storageId
              ? save(file.storageId as Id<"_storage">)
              : uploadFile(orgId, file.fileUrl).then(save),
            "Gesundheitszeugnis konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onDeleteHealthDeclaration={(athleteId, declarationId) => {
          void athleteId;
          report(
            deleteDeclaration({
              declarationId: declarationId as Id<"healthDeclarations">,
            }),
            "Gesundheitszeugnis konnte nicht gelöscht werden.",
          );
          return true;
        }}
        onSaveSquad={(id, name, year) => {
          if (!orgId) return false;
          const savedId = data?.squads.some((item) => item.id === id)
            ? (id as Id<"squads">)
            : undefined;
          report(
            saveSquad({
              organizationId: orgId,
              ...(savedId ? { squadId: savedId } : {}),
              name,
              year,
            }),
            "Kader konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onDeleteSquad={(id) => {
          report(
            deleteSquad({ squadId: id as Id<"squads"> }),
            "Kader konnte nicht gelöscht werden.",
          );
          return true;
        }}
        onAddSquadMembers={(squadId, athleteIds) => {
          report(
            changeMembers({
              squadId: squadId as Id<"squads">,
              athleteIds: athleteIds as Id<"athletes">[],
              add: true,
            }),
            "Zuordnung konnte nicht gespeichert werden.",
          );
          return true;
        }}
        onRemoveSquadMembers={(squadId, athleteIds) => {
          report(
            changeMembers({
              squadId: squadId as Id<"squads">,
              athleteIds: athleteIds as Id<"athletes">[],
              add: false,
            }),
            "Zuordnung konnte nicht entfernt werden.",
          );
          return true;
        }}
        onSignOut={() => {
          sessionStorage.removeItem("activeOrganizationId");
          void signOut();
        }}
      />
    </Suspense>
  );
}
