import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ConvexAuthProvider, useAuthActions } from "@convex-dev/auth/react";
import {
  useConvexAuth,
  useMutation,
  useQuery,
  usePaginatedQuery,
  ConvexReactClient,
} from "convex/react";
import {
  useSendEmailMagicLink,
  useSignInWithEmailMagicLink,
} from "@convex-dev/auth/methods/email-magic-link/react";
import { api } from "../../convex/_generated/api";
import type { Doc, Id } from "../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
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
import { ExpandableSearch } from "@/components/layout/ExpandableSearch";
import { Brand } from "@/components/brand/Brand";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Archive, ChevronDown, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  landesverbaende,
  type Landesverband,
} from "@/features/organizations/model";
import { formatDateInput, parseDateInput } from "@/features/athletes/dateInput";

export function ConvexApplication() {
  const convexClient = useMemo(
    () => new ConvexReactClient(import.meta.env.VITE_CONVEX_URL),
    [],
  );
  return (
    <ConvexAuthProvider
      client={convexClient}
      api={{
        refreshSession: api.auth.refreshSession,
        signOut: api.auth.signOut,
        isAuthenticated: api.auth.isAuthenticated,
      }}
    >
      <ConvexWorkspace />
      <Toaster />
    </ConvexAuthProvider>
  );
}

function ConvexWorkspace() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const code = new URLSearchParams(window.location.search).get("code");
  if (code) return <MagicLinkLanding code={code} />;
  const inviteToken = window.location.pathname.match(/^\/invite\/([a-f0-9]+)$/)?.[1];
  if (isLoading)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!isAuthenticated) {
    if (inviteToken) sessionStorage.setItem("inviteReturnPath", `/invite/${inviteToken}`);
    return <SignInPage />;
  }
  return inviteToken ? <AcceptInvitation token={inviteToken} /> : <OrganizationWorkspace />;
}

function SignInPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { sendMagicLink, pending } = useSendEmailMagicLink(api.auth);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const result = await sendMagicLink({ email: email.trim() });
    if (result.success) setSentTo(email.trim());
    else
      setError(
        "Der Anmeldelink konnte nicht gesendet werden. Bitte prüfe die E-Mail-Adresse und versuche es erneut.",
      );
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex h-20 max-w-6xl items-center px-6 sm:px-10">
        <Brand />
      </header>
      <section className="mx-auto mt-12 w-full max-w-md px-6 sm:mt-20">
        <div className="rounded-xl border-2 border-ink bg-white p-6 shadow-[5px_5px_0_var(--color-ink)] sm:p-8">
          <h1 className="text-3xl font-black tracking-tight">Anmelden</h1>
          {sentTo ? (
            <div className="mt-6 space-y-4" role="status" aria-live="polite">
              <p>
                Der Anmeldelink wurde an <strong>{sentTo}</strong> gesendet.
              </p>
              <Button variant="outline" onClick={() => setSentTo(null)}>
                Andere Adresse verwenden
              </Button>
            </div>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={submit}>
              <label
                className="block space-y-2 text-sm font-bold"
                htmlFor="sign-in-email"
              >
                E-Mail-Adresse
                <Input
                  id="sign-in-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              {error && (
                <p className="text-sm font-semibold text-red-700" role="alert">
                  {error}
                </p>
              )}
              <Button className="w-full" disabled={pending}>
                {pending ? "Wird gesendet …" : "Anmeldelink senden"}
              </Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

function MagicLinkLanding({ code }: { code: string }) {
  const state = useSignInWithEmailMagicLink(api.auth, { emailCode: code });
  useEffect(() => {
    if (state.status === "complete") {
      window.history.replaceState({}, "", window.location.pathname);
      const returnPath = sessionStorage.getItem("inviteReturnPath");
      if (returnPath) {
        sessionStorage.removeItem("inviteReturnPath");
        window.location.replace(returnPath);
      }
    }
  }, [state.status]);
  if (state.status === "complete") {
    return (
      <main className="grid min-h-screen place-items-center bg-paper">
        <p role="status">Angemeldet …</p>
      </main>
    );
  }
  if (state.status === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-paper px-6">
        <div className="max-w-md space-y-4">
          <h1 className="text-2xl font-black">Anmeldelink ungültig</h1>
          <p>
            Dieser Link ist abgelaufen oder wurde in einem anderen Browser
            angefordert.
          </p>
          <Button
            onClick={() => {
              window.location.href = "/";
            }}
          >
            Erneut anmelden
          </Button>
        </div>
      </main>
    );
  }
  return (
    <main className="grid min-h-screen place-items-center bg-paper">
      <p aria-live="polite">Anmeldung wird abgeschlossen …</p>
    </main>
  );
}

function AcceptInvitation({ token }: { token: string }) {
  const invitation = useQuery(api.organizations.invitationByToken, { token });
  const accept = useMutation(api.organizations.acceptInvitation);
  const [accepting, setAccepting] = useState(false);
  if (invitation === undefined) return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (!invitation) return <main className="grid min-h-screen place-items-center bg-paper p-6"><div className="max-w-md rounded-xl border-2 border-ink bg-white p-7"><h1 className="text-2xl font-black">Einladung nicht verfügbar</h1><p className="mt-3">Der Link ist ungültig, abgelaufen oder wurde widerrufen.</p><Button className="mt-5" onClick={() => window.location.replace("/")}>Zur Anwendung</Button></div></main>;
  return <main className="grid min-h-screen place-items-center bg-paper p-6"><div className="max-w-md rounded-xl border-2 border-ink bg-white p-7 shadow-[5px_5px_0_var(--color-ink)]"><h1 className="text-2xl font-black">Einladung annehmen</h1><p className="mt-3">Du wirst zu <strong>{invitation.organizationName}</strong> hinzugefügt.</p><Button className="mt-5" disabled={accepting} onClick={async () => { setAccepting(true); try { await accept({ token }); window.location.replace("/"); } catch { toast.error("Einladung konnte nicht angenommen werden."); setAccepting(false); } }}>{accepting ? "Wird hinzugefügt …" : "Beitreten"}</Button></div></main>;
}

function OrganizationWorkspace() {
  const organizations = useQuery(api.organizations.listMine);
  const [activeId, setActiveId] = useState<Id<"organizations"> | null>(() => {
    const saved = sessionStorage.getItem("activeOrganizationId");
    return saved ? saved as Id<"organizations"> : null;
  });
  const [view, setView] = useState<"athletes" | "organization">("athletes");
  const [showCreate, setShowCreate] = useState(false);
  const activeMembership = organizations?.find((item) => item.organization._id === activeId) ?? organizations?.[0];
  const activeOrganization = activeMembership?.organization;
  useEffect(() => {
    if (activeOrganization) sessionStorage.setItem("activeOrganizationId", activeOrganization._id);
  }, [activeOrganization]);
  const { signOut } = useAuthActions();

  if (organizations === undefined)
    return <main className="min-h-screen bg-paper" aria-busy="true" />;
  if (organizations.length === 0 || showCreate) {
    return (
      <OrganizationForm
        onCreated={(id) => {
          setActiveId(id);
          setShowCreate(false);
        }}
        onCancel={() => setShowCreate(false)}
        canCancel={organizations.length > 0}
      />
    );
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="border-b-2 border-ink bg-white">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <Brand />
          <div className="flex items-center gap-2">
            {organizations.length > 1 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Organisation <ChevronDown aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuRadioGroup
                    value={activeOrganization?._id}
                    onValueChange={(id) =>
                      setActiveId(id as Id<"organizations">)
                    }
                  >
                    {organizations.map(({ organization }) => (
                      <DropdownMenuRadioItem
                        key={organization._id}
                        value={organization._id}
                      >
                        {organization.name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button variant="outline" size="sm" onClick={() => void signOut()}>
              Abmelden
            </Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-2 px-4 pb-3 sm:px-8" aria-label="Organisationsbereich">
          <Button size="sm" variant={view === "athletes" ? "secondary" : "ghost"} onClick={() => setView("athletes")}>Athlet:innen</Button>
          <Button size="sm" variant={view === "organization" ? "secondary" : "ghost"} onClick={() => setView("organization")}>Organisation</Button>
        </nav>
      </header>
      <div className="mx-auto px-4 py-8 sm:px-8">
        <PageLayout>
          {activeOrganization && (
            <>
              <PageHeader
                title={activeOrganization.name}
                actions={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCreate(true)}
                  >
                    <Plus aria-hidden="true" /> Organisation erstellen
                  </Button>
                }
              />
              {view === "athletes" ? <AthleteList organization={activeOrganization} /> : <OrganizationManagement key={activeOrganization._id} organization={activeOrganization} role={activeMembership.role} />}
            </>
          )}
        </PageLayout>
      </div>
    </main>
  );
}

function OrganizationForm({
  onCreated,
  onCancel,
  canCancel,
}: {
  onCreated: (id: Id<"organizations">) => void;
  onCancel: () => void;
  canCancel: boolean;
}) {
  const create = useMutation(api.organizations.create);
  const [values, setValues] = useState<{
    name: string;
    landesverband: Landesverband | "";
    bezirk: string;
    gliederung: string;
  }>({ name: "", landesverband: "", bezirk: "", gliederung: "" });
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = {
      name: values.name.trim(),
      landesverband: values.landesverband,
      bezirk: values.bezirk.trim(),
      gliederung: values.gliederung.trim(),
    };
    if (!input.name || !input.bezirk || !input.gliederung) {
      toast.error("Name, Bezirk und Gliederung sind erforderlich.");
      return;
    }
    if (!input.landesverband) {
      toast.error("Bitte Landesverband auswählen.");
      return;
    }
    setSaving(true);
    try {
      onCreated(await create({ ...input, landesverband: input.landesverband }));
    } catch {
      toast.error("Organisation konnte nicht erstellt werden.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <main className="min-h-screen bg-paper px-5 py-12 text-ink">
      <form
        className="mx-auto max-w-xl rounded-xl border-2 border-ink bg-white p-6 shadow-[5px_5px_0_var(--color-ink)] sm:p-8"
        onSubmit={submit}
      >
        <Brand />
        <h1 className="mt-7 text-3xl font-black tracking-tight">
          Organisation erstellen
        </h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Name" className="sm:col-span-2">
            <Input
              required
              autoFocus
              maxLength={255}
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
            />
          </Field>
          <label className="block space-y-2 text-sm font-bold">
            Landesverband
            <Select
              value={values.landesverband}
              onValueChange={(value) =>
                setValues({ ...values, landesverband: value as Landesverband })
              }
            >
              <SelectTrigger aria-label="Landesverband">
                <SelectValue placeholder="Auswählen" />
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
          <Field label="Bezirk">
            <Input
              required
              maxLength={255}
              value={values.bezirk}
              onChange={(e) => setValues({ ...values, bezirk: e.target.value })}
            />
          </Field>
          <Field label="Gliederung" className="sm:col-span-2">
            <Input
              required
              maxLength={255}
              value={values.gliederung}
              onChange={(e) =>
                setValues({ ...values, gliederung: e.target.value })
              }
            />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          {canCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Abbrechen
            </Button>
          )}
          <Button disabled={saving}>
            {saving ? "Wird erstellt …" : "Organisation erstellen"}
          </Button>
        </div>
      </form>
    </main>
  );
}

function OrganizationManagement({ organization, role }: { organization: Doc<"organizations">; role: "OWNER" | "ADMIN" | "COACH" }) {
  const isAdmin = role !== "COACH";
  const members = useQuery(api.organizations.members, { organizationId: organization._id });
  const invitations = useQuery(api.organizations.listInvitations, isAdmin ? { organizationId: organization._id } : "skip");
  const examiners = useQuery(api.organizations.examiners, { organizationId: organization._id });
  const updateOrganization = useMutation(api.organizations.update);
  const changeRole = useMutation(api.organizations.changeRole);
  const createInvitation = useMutation(api.organizations.createInvitation);
  const revokeInvitation = useMutation(api.organizations.revokeInvitation);
  const saveExaminer = useMutation(api.organizations.saveExaminer);
  const deleteExaminer = useMutation(api.organizations.deleteExaminer);
  const [values, setValues] = useState({ name: organization.name, landesverband: organization.landesverband, bezirk: organization.bezirk, gliederung: organization.gliederung });
  const [examinerDialog, setExaminerDialog] = useState<Doc<"examiners"> | "new" | null>(null);
  const [examinerDeleteTarget, setExaminerDeleteTarget] = useState<Doc<"examiners"> | null>(null);
  const [examinerName, setExaminerName] = useState("");
  const [examinerLicense, setExaminerLicense] = useState("");
  const [saving, setSaving] = useState(false);
  async function saveOrg(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true);
    try { await updateOrganization({ organizationId: organization._id, ...values }); toast.success("Organisationsdaten gespeichert."); }
    catch { toast.error("Organisationsdaten konnten nicht gespeichert werden."); }
    finally { setSaving(false); }
  }
  async function invite() {
    try { const created = await createInvitation({ organizationId: organization._id }); try { await navigator.clipboard.writeText(`${window.location.origin}/invite/${created.token}`); toast.success("Einladungslink erstellt und kopiert."); } catch { toast.success("Einladungslink erstellt. Kopiere ihn aus der Liste."); } }
    catch { toast.error("Einladung konnte nicht erstellt werden."); }
  }
  function openExaminer(item: Doc<"examiners"> | "new") { setExaminerDialog(item); setExaminerName(item === "new" ? "" : item.name); setExaminerLicense(item === "new" ? "" : item.licenseNumber); }
  async function saveExaminerForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!examinerDialog) return; setSaving(true);
    try { await saveExaminer({ organizationId: organization._id, ...(examinerDialog === "new" ? {} : { examinerId: examinerDialog._id }), name: examinerName, licenseNumber: examinerLicense }); toast.success("Prüfer:in gespeichert."); setExaminerDialog(null); }
    catch { toast.error("Prüfer:in konnte nicht gespeichert werden."); }
    finally { setSaving(false); }
  }
  return <div className="space-y-8">
    <PageHeader title="Organisation verwalten" description={organization.name} />
    <PageSection id="organization-details" title="Gliederungsinfos">
      <ContentPanel><form onSubmit={saveOrg} className="grid gap-4 sm:grid-cols-2">
        <Field label="Organisationsname" className="sm:col-span-2"><Input required maxLength={255} disabled={!isAdmin} value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })}/></Field>
        <label className="block space-y-2 text-sm font-bold">Landesverband<Select disabled={!isAdmin} value={values.landesverband} onValueChange={(value) => setValues({ ...values, landesverband: value })}><SelectTrigger><SelectValue placeholder="Auswählen"/></SelectTrigger><SelectContent>{landesverbaende.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></label>
        <Field label="Bezirk"><Input required maxLength={255} disabled={!isAdmin} value={values.bezirk} onChange={(e) => setValues({ ...values, bezirk: e.target.value })}/></Field>
        <Field label="Gliederung"><Input required maxLength={255} disabled={!isAdmin} value={values.gliederung} onChange={(e) => setValues({ ...values, gliederung: e.target.value })}/></Field>
        {isAdmin && <div className="sm:col-span-2 flex justify-end"><Button disabled={saving}>Änderungen speichern</Button></div>}
      </form></ContentPanel>
    </PageSection>
    <PageSection id="organization-members" title="Mitglieder">
      <ContentPanel padded={false}><Table aria-label="Organisationsmitglieder"><TableHeader><TableRow><TableHead>Mitglied</TableHead><TableHead>Rolle</TableHead></TableRow></TableHeader><TableBody>{members?.map((member) => <TableRow key={member._id}><TableCell>{member.email ?? `Mitglied ${member.userId.slice(-6)}`}</TableCell><TableCell>{member.role === "OWNER" ? "Eigentümer:in" : isAdmin ? <Select value={member.role} onValueChange={async (value) => { try { await changeRole({ membershipId: member._id, role: value as "ADMIN" | "COACH" }); toast.success("Rolle geändert."); } catch { toast.error("Rolle konnte nicht geändert werden."); } }}><SelectTrigger className="w-40"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="ADMIN">Admin</SelectItem><SelectItem value="COACH">Mitglied</SelectItem></SelectContent></Select> : member.role === "ADMIN" ? "Admin" : "Mitglied"}</TableCell></TableRow>)}</TableBody></Table></ContentPanel>
    </PageSection>
    {isAdmin && <PageSection id="organization-invitations" title="Einladungen" actions={<Button onClick={() => void invite()}><Plus aria-hidden="true"/> Einladungslink erstellen</Button>}>
      <ContentPanel padded={false}><Table aria-label="Einladungslinks"><TableHeader><TableRow><TableHead>Link</TableHead><TableHead>Läuft ab</TableHead><TableHead><span className="sr-only">Aktionen</span></TableHead></TableRow></TableHeader><TableBody>{invitations?.map((item) => <TableRow key={item._id}><TableCell><button className="max-w-[26rem] truncate text-left font-semibold underline underline-offset-2" onClick={async () => { await navigator.clipboard.writeText(`${window.location.origin}/invite/${item.token}`); toast.success("Einladungslink kopiert."); }}>{window.location.origin}/invite/{item.token}</button></TableCell><TableCell>{new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(item.expiresAt)}</TableCell><TableCell className="text-right"><Button variant="outline" size="sm" onClick={() => void revokeInvitation({ invitationId: item._id }).then(() => toast.success("Einladung widerrufen.")).catch(() => toast.error("Einladung konnte nicht widerrufen werden."))}>Widerrufen</Button></TableCell></TableRow>)}</TableBody></Table>{invitations?.length === 0 && <p className="p-5 text-sm text-muted-foreground">Keine aktiven Einladungen.</p>}</ContentPanel>
    </PageSection>}
    <PageSection id="organization-examiners" title="Prüfer:innen" actions={isAdmin ? <Button onClick={() => openExaminer("new")}><Plus aria-hidden="true"/> Prüfer:in hinzufügen</Button> : undefined}>
      <ContentPanel padded={false}><Table aria-label="Prüfer:innen"><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Prüfernummer</TableHead><TableHead><span className="sr-only">Aktionen</span></TableHead></TableRow></TableHeader><TableBody>{examiners?.map((item) => <TableRow key={item._id}><TableCell className="font-semibold">{item.name}</TableCell><TableCell>{item.licenseNumber || "–"}</TableCell><TableCell className="text-right">{isAdmin && <div className="flex justify-end gap-1"><Button variant="ghost" size="icon-sm" aria-label={`${item.name} bearbeiten`} onClick={() => openExaminer(item)}><Pencil aria-hidden="true"/></Button><Button variant="ghost" size="icon-sm" aria-label={`${item.name} löschen`} onClick={() => setExaminerDeleteTarget(item)}><Trash2 aria-hidden="true"/></Button></div>}</TableCell></TableRow>)}</TableBody></Table>{examiners?.length === 0 && <p className="p-5 text-sm text-muted-foreground">Noch keine Prüfer:innen eingetragen.</p>}</ContentPanel>
    </PageSection>
    <Dialog open={examinerDialog !== null} onOpenChange={(open) => { if (!open) setExaminerDialog(null); }}><DialogContent><form onSubmit={(event) => void saveExaminerForm(event)}><DialogHeader><DialogTitle>{examinerDialog === "new" ? "Prüfer:in hinzufügen" : "Prüfer:in bearbeiten"}</DialogTitle></DialogHeader><div className="mt-5 space-y-4"><Field label="Name"><Input required autoFocus maxLength={255} value={examinerName} onChange={(event) => setExaminerName(event.target.value)}/></Field><Field label="Prüfernummer"><Input maxLength={255} value={examinerLicense} onChange={(event) => setExaminerLicense(event.target.value)}/></Field></div><DialogFooter className="mt-6"><Button type="button" variant="outline" onClick={() => setExaminerDialog(null)}>Abbrechen</Button><Button disabled={saving}>Speichern</Button></DialogFooter></form></DialogContent></Dialog>
    <AlertDialog open={examinerDeleteTarget !== null} onOpenChange={(open) => { if (!open) setExaminerDeleteTarget(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Prüfer:in löschen?</AlertDialogTitle><AlertDialogDescription>{examinerDeleteTarget?.name} wird dauerhaft aus dieser Organisation entfernt.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Abbrechen</AlertDialogCancel><AlertDialogAction onClick={() => { const target = examinerDeleteTarget; setExaminerDeleteTarget(null); if (target) void deleteExaminer({ examinerId: target._id }).then(() => toast.success("Prüfer:in gelöscht.")).catch(() => toast.error("Prüfer:in konnte nicht gelöscht werden.")); }}>Löschen</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}

function AthleteList({ organization }: { organization: Doc<"organizations"> }) {
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 180);
  const searchTerm = debouncedSearch.trim();
  const {
    results: athletes,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.athletes.list,
    {
      organizationId: organization._id,
      includeArchived: showArchived,
      ...(searchTerm ? { search: searchTerm } : {}),
    },
    { initialNumItems: 50 },
  );
  const [editing, setEditing] = useState<Doc<"athletes"> | null | "new">(null);
  const [archiveTarget, setArchiveTarget] = useState<Doc<"athletes"> | null>(
    null,
  );
  const setArchived = useMutation(api.athletes.setArchived);

  async function restoreAthlete(athlete: Doc<"athletes">) {
    try {
      await setArchived({ athleteId: athlete._id, archived: false });
      toast.success("Athlet:in wiederhergestellt.");
    } catch {
      toast.error("Athlet:in konnte nicht wiederhergestellt werden.");
    }
  }

  async function archiveAthlete() {
    if (!archiveTarget) return;
    try {
      await setArchived({ athleteId: archiveTarget._id, archived: true });
      toast.success("Athlet:in archiviert.");
    } catch {
      toast.error("Athlet:in konnte nicht archiviert werden.");
    } finally {
      setArchiveTarget(null);
    }
  }
  return (
    <PageSection
      id="convex-athletes"
      title={showArchived ? "Archivierte Athlet:innen" : "Athlet:innen"}
      actions={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <ExpandableSearch
            id="convex-athlete-search"
            label="Athlet:innen suchen"
            onValueChange={setSearch}
            placeholder="Name suchen"
            value={search}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowArchived(!showArchived)}
          >
            {showArchived ? "Aktive anzeigen" : "Archivierte anzeigen"}
          </Button>
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus aria-hidden="true" /> Hinzufügen
          </Button>
        </div>
      }
    >
      {status === "LoadingFirstPage" ? (
        <div className="space-y-2" aria-busy="true">
          <span className="sr-only" role="status">
            Athlet:innen werden geladen
          </span>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : athletes.length === 0 ? (
        <ContentPanel>
          <p className="font-bold">
            {searchTerm
              ? "Keine Treffer"
              : showArchived
                ? "Keine archivierten Athlet:innen"
                : "Noch keine Athlet:innen"}
          </p>
        </ContentPanel>
      ) : (
        <ContentPanel padded={false}>
          <Table aria-label="Athlet:innen">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">
                  Geburtsdatum
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  Geschlecht
                </TableHead>
                <TableHead>
                  <span className="sr-only">Aktionen</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {athletes.map((athlete) => (
                <TableRow key={athlete._id}>
                  <TableHead scope="row" className="font-bold">
                    {athlete.lastName}, {athlete.firstName}
                    {athlete.archived && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Archiviert
                      </span>
                    )}
                    <span className="mt-1 block text-xs font-normal text-muted-foreground sm:hidden">
                      {athlete.dateOfBirth
                        ? formatDisplayDate(athlete.dateOfBirth)
                        : "Kein Geburtsdatum"}
                    </span>
                  </TableHead>
                  <TableCell className="hidden tabular-nums sm:table-cell">
                    {athlete.dateOfBirth
                      ? formatDisplayDate(athlete.dateOfBirth)
                      : "–"}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {genderLabels[athlete.gender]}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${athlete.firstName} ${athlete.lastName} bearbeiten`}
                        onClick={() => setEditing(athlete)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <RowActionsMenu
                        label={`Aktionen für ${athlete.firstName} ${athlete.lastName}`}
                      >
                        <DropdownMenuItem
                          onSelect={() =>
                            showArchived
                              ? void restoreAthlete(athlete)
                              : setArchiveTarget(athlete)
                          }
                        >
                          {showArchived ? (
                            <RotateCcw aria-hidden="true" />
                          ) : (
                            <Archive aria-hidden="true" />
                          )}
                          {showArchived ? "Wiederherstellen" : "Archivieren"}
                        </DropdownMenuItem>
                      </RowActionsMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ContentPanel>
      )}
      {status === "CanLoadMore" && (
        <div className="mt-4 text-center">
          <Button variant="outline" onClick={() => loadMore(50)}>
            Weitere anzeigen
          </Button>
        </div>
      )}
      <AthleteDialog
        key={
          editing === null ? "closed" : editing === "new" ? "new" : editing._id
        }
        organizationId={organization._id}
        athlete={editing}
        onClose={() => setEditing(null)}
      />
      <AlertDialog
        open={archiveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Athlet:in archivieren?</AlertDialogTitle>
            <AlertDialogDescription>
              {archiveTarget &&
                `${archiveTarget.firstName} ${archiveTarget.lastName} wird aus der aktiven Liste ausgeblendet und kann jederzeit wiederhergestellt werden.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction onClick={() => void archiveAthlete()}>
              Archivieren
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageSection>
  );
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timeout);
  }, [delay, value]);
  return debouncedValue;
}

const genderLabels: Record<Doc<"athletes">["gender"], string> = {
  MALE: "Männlich",
  FEMALE: "Weiblich",
  OTHER: "Divers",
  UNKNOWN: "Keine Angabe",
};

function formatDisplayDate(value: string) {
  return new Intl.DateTimeFormat("de-DE").format(new Date(`${value}T00:00:00`));
}

function AthleteDialog({
  organizationId,
  athlete,
  onClose,
}: {
  organizationId: Id<"organizations">;
  athlete: Doc<"athletes"> | null | "new";
  onClose: () => void;
}) {
  const create = useMutation(api.athletes.create);
  const update = useMutation(api.athletes.update);
  const [firstName, setFirstName] = useState(() =>
    athlete && athlete !== "new" ? athlete.firstName : "",
  );
  const [lastName, setLastName] = useState(() =>
    athlete && athlete !== "new" ? athlete.lastName : "",
  );
  const [dateOfBirth, setDateOfBirth] = useState(() =>
    formatDateInput(athlete && athlete !== "new" ? athlete.dateOfBirth : null),
  );
  const [gender, setGender] = useState<Doc<"athletes">["gender"]>(() =>
    athlete && athlete !== "new" ? athlete.gender : "UNKNOWN",
  );
  const [saving, setSaving] = useState(false);
  const [dateError, setDateError] = useState(false);
  const open = athlete !== null;
  const editId = athlete && athlete !== "new" ? athlete._id : null;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const cleanFirstName = firstName.trim();
      const cleanLastName = lastName.trim();
      if (!cleanFirstName || !cleanLastName) {
        toast.error("Vorname und Nachname sind erforderlich.");
        return;
      }
      const parsedDate = parseDateInput(dateOfBirth);
      if (dateOfBirth.trim() && !parsedDate) {
        setDateError(true);
        toast.error("Geburtsdatum ungültig.");
        return;
      }
      setDateError(false);
      const input = {
        firstName: cleanFirstName,
        lastName: cleanLastName,
        dateOfBirth: parsedDate,
        gender,
      };
      if (editId) await update({ athleteId: editId, ...input });
      else await create({ organizationId, ...input });
      toast.success(editId ? "Änderungen gespeichert." : "Athlet:in angelegt.");
      onClose();
    } catch {
      toast.error("Athlet:in konnte nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>
              {editId ? "Athlet:in bearbeiten" : "Athlet:in hinzufügen"}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Vorname">
              <Input
                autoFocus
                required
                maxLength={255}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </Field>
            <Field label="Nachname">
              <Input
                required
                maxLength={255}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </Field>
            <label
              className="block space-y-2 text-sm font-bold"
              htmlFor="athlete-date-of-birth"
            >
              Geburtsdatum
              <Input
                id="athlete-date-of-birth"
                aria-invalid={dateError}
                aria-describedby={
                  dateError
                    ? "athlete-date-help athlete-date-error"
                    : "athlete-date-help"
                }
                inputMode="numeric"
                placeholder="TT.MM.JJJJ"
                value={dateOfBirth}
                onChange={(e) => {
                  setDateOfBirth(e.target.value);
                  setDateError(false);
                }}
              />
            </label>
            <fieldset className="space-y-2 sm:col-span-2">
              <legend className="text-sm font-bold">Geschlecht</legend>
              <RadioGroup
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                value={gender}
                onValueChange={(value) =>
                  setGender(value as Doc<"athletes">["gender"])
                }
              >
                {(
                  [
                    ["UNKNOWN", "Keine Angabe"],
                    ["FEMALE", "Weiblich"],
                    ["MALE", "Männlich"],
                    ["OTHER", "Divers"],
                  ] as const
                ).map(([value, label]) => (
                  <label
                    key={value}
                    className="flex min-h-10 items-center gap-2 rounded-md border border-ink/35 px-3 text-xs font-semibold has-[[data-state=checked]]:border-ink has-[[data-state=checked]]:bg-lime/40"
                  >
                    <RadioGroupItem value={value} aria-label={label} />
                    {label}
                  </label>
                ))}
              </RadioGroup>
            </fieldset>
            <div className="sm:col-span-2">
              {dateError && (
                <p
                  id="athlete-date-error"
                  className="text-sm font-semibold text-red-700"
                  role="alert"
                >
                  Geburtsdatum ungültig.
                </p>
              )}
              <p
                id="athlete-date-help"
                className="text-xs font-medium text-ink-soft"
              >
                TT.MM.JJJJ · TT.MM.JJ · TTMMJJJJ · TTMMJJ
              </p>
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Abbrechen
            </Button>
            <Button disabled={saving}>
              {saving ? "Wird gespeichert …" : "Speichern"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block space-y-2 text-sm font-bold ${className}`}>
      {label}
      {children}
    </label>
  );
}
