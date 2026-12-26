import { TrainerDirectory } from "./TrainerDirectory";
import { ShareLinkDialog } from "@/components/layout/ShareLinkDialog";
import { OrganizationResources } from "./OrganizationResources";
import { useState, type FormEvent } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import type { FunctionReturnType } from "convex/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  PageSection,
  PageLayout,
} from "@/components/layout/page-layout";
import { toast } from "sonner";
import { landesverbaende } from "@/domain/organizations";
import type { MembershipRole } from "./model";
import { Skeleton } from "@/components/ui/skeleton";

export function OrganizationAdministration({
  organization,
  role,
  members,
  invitations,
}: {
  organization: Doc<"organizations">;
  role: MembershipRole;
  members: FunctionReturnType<typeof api.organizations.members> | undefined;
  invitations:
    | FunctionReturnType<typeof api.organizations.listInvitations>
    | undefined;
}) {
  const admin = role !== "COACH";
  const update = useMutation(api.organizations.update);
  const changeRole = useMutation(api.organizations.changeRole);
  const createInvitation = useMutation(api.organizations.createInvitation);
  const revokeInvitation = useMutation(api.organizations.revokeInvitation);
  const [values, setValues] = useState({
    name: organization.name,
    landesverband: organization.landesverband,
    bezirk: organization.bezirk,
    gliederung: organization.gliederung,
  });
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await update({ organizationId: organization._id, ...values });
      toast.success("Organisationsdaten gespeichert.");
    } catch {
      toast.error("Organisationsdaten konnten nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  }
  const [inviteLink, setInviteLink] = useState("");
  const [creating, setCreating] = useState(false);
  async function copyInvitation(token: string) {
    const url = window.location.origin + "/invite/" + token;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Einladungslink kopiert.");
    } catch {
      setInviteLink(url);
    }
  }
  async function invite() {
    if (creating) return;
    setCreating(true);
    try {
      const item = await createInvitation({ organizationId: organization._id });
      await copyInvitation(item.token);
    } catch {
      toast.error("Einladung konnte nicht erstellt werden.");
    } finally {
      setCreating(false);
    }
  }
  async function setMemberRole(
    membershipId: Id<"memberships">,
    nextRole: "ADMIN" | "COACH",
  ) {
    try {
      await changeRole({ membershipId, role: nextRole });
      toast.success("Rolle geändert.");
    } catch {
      toast.error("Rolle konnte nicht geändert werden.");
    }
  }
  async function revoke(invitationId: Id<"invitations">) {
    try {
      await revokeInvitation({ invitationId });
      toast.success("Einladung widerrufen.");
    } catch {
      toast.error("Einladung konnte nicht widerrufen werden.");
    }
  }

  return (
    <PageLayout>
      {inviteLink && (
        <ShareLinkDialog
          label="Einladungslink"
          link={inviteLink}
          description="Kopiere den Link und teile ihn mit dem neuen Mitglied."
          onClose={() => setInviteLink("")}
        />
      )}
      <PageHeader title="Organisation" description={organization.name} />
      <PageSection id="organization-info" title="Gliederungsinfos">
        <ContentPanel>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => void save(event)}
          >
            <label className="block space-y-2 text-sm font-bold sm:col-span-2">
              Name
              <Input
                required
                maxLength={255}
                disabled={!admin}
                value={values.name}
                onChange={(event) =>
                  setValues({ ...values, name: event.target.value })
                }
              />
            </label>
            <label className="block space-y-2 text-sm font-bold">
              Landesverband
              <Select
                disabled={!admin}
                value={values.landesverband}
                onValueChange={(landesverband) =>
                  setValues({ ...values, landesverband })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {landesverbaende.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="block space-y-2 text-sm font-bold">
              Bezirk
              <Input
                required
                maxLength={255}
                disabled={!admin}
                value={values.bezirk}
                onChange={(event) =>
                  setValues({ ...values, bezirk: event.target.value })
                }
              />
            </label>
            <label className="block space-y-2 text-sm font-bold sm:col-span-2">
              Gliederung
              <Input
                required
                maxLength={255}
                disabled={!admin}
                value={values.gliederung}
                onChange={(event) =>
                  setValues({ ...values, gliederung: event.target.value })
                }
              />
            </label>
            {admin && (
              <div className="flex justify-end sm:col-span-2">
                <Button disabled={saving}>
                  {saving ? "Wird gespeichert …" : "Änderungen speichern"}
                </Button>
              </div>
            )}
          </form>
        </ContentPanel>
      </PageSection>
      <TrainerDirectory
        organizationId={organization._id}
        admin={admin}
        members={members}
      />
      <OrganizationResources organizationId={organization._id} admin={admin} />
      <PageSection id="organization-members" title="Mitglieder">
        <ContentPanel padded={false}>
          <Table aria-label="Mitglieder" aria-busy={members === undefined}>
            <TableHeader>
              <TableRow>
                <TableHead>Mitglied</TableHead>
                <TableHead>Rolle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members === undefined ? (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Skeleton className="h-5 w-56" />
                  </TableCell>
                </TableRow>
              ) : (
                members.map((member) => (
                  <TableRow key={member._id}>
                    <TableCell>
                      {member.email ?? `Mitglied ${member.userId.slice(-6)}`}
                    </TableCell>
                    <TableCell>
                      {member.role === "OWNER" ? (
                        "Eigentümer:in"
                      ) : admin ? (
                        <Select
                          value={member.role}
                          onValueChange={(value) =>
                            void setMemberRole(
                              member._id,
                              value as "ADMIN" | "COACH",
                            )
                          }
                        >
                          <SelectTrigger
                            aria-label={`Rolle von ${member.email ?? "Mitglied"}`}
                            className="w-36"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ADMIN">Admin</SelectItem>
                            <SelectItem value="COACH">Mitglied</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : member.role === "ADMIN" ? (
                        "Admin"
                      ) : (
                        "Mitglied"
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ContentPanel>
      </PageSection>
      {admin && (
        <PageSection
          id="organization-invites"
          title="Einladungen"
          actions={
            <Button disabled={creating} size="sm" onClick={() => void invite()}>
              Einladungslink erstellen
            </Button>
          }
        >
          <ContentPanel padded={false}>
            <Table
              aria-label="Einladungen"
              aria-busy={invitations === undefined}
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Einladungslink</TableHead>
                  <TableHead>Gültig bis</TableHead>
                  <TableHead>
                    <span className="sr-only">Aktionen</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations === undefined ? (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Skeleton className="h-5 w-56" />
                    </TableCell>
                  </TableRow>
                ) : (
                  invitations.map((item) => (
                    <TableRow key={item._id}>
                      <TableCell>
                        <button
                          type="button"
                          className="py-2 text-sm font-bold text-blue-800 hover:underline"
                          onClick={() => void copyInvitation(item.token)}
                        >
                          Link kopieren · …{item.token.slice(-5)}
                        </button>
                      </TableCell>
                      <TableCell data-label="Gültig bis">
                        {new Intl.DateTimeFormat("de-DE", {
                          dateStyle: "medium",
                        }).format(item.expiresAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void revoke(item._id)}
                        >
                          Widerrufen
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            {invitations?.length === 0 && (
              <p className="p-5 text-sm text-muted-foreground">
                Keine aktiven Einladungen.
              </p>
            )}
          </ContentPanel>
        </PageSection>
      )}
    </PageLayout>
  );
}
