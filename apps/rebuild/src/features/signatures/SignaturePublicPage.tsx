import { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";
import { useAction, useQuery } from "convex/react";
import { CheckCircle2, Eraser, ExternalLink } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { isValidCopyEmail } from "./signatureState";

type Snapshot = {
  athlete: {
    name: string;
    dateOfBirth: string | null;
    organizationEntryDate: string | null;
    address: {
      addressLine1: string;
      addressLine2: string;
      zipCode: string;
      city: string;
      country: string;
    } | null;
  };
  organization: {
    name: string;
    landesverband: string;
    bezirk: string;
    gliederung: string;
  };
  squad: { name: string; year: number };
  certificates: { type: string; date: string; examLocation: string }[];
};

function SignatureField({
  label,
  onChange,
}: {
  label: string;
  onChange: (value: string | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<SignaturePad | undefined>(undefined);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pad = new SignaturePad(canvas, {
      minWidth: 0.7,
      maxWidth: 2.2,
      penColor: "#111827",
    });
    const handleStroke = () =>
      onChangeRef.current(pad.isEmpty() ? null : pad.toDataURL("image/png"));
    pad.addEventListener("endStroke", handleStroke);
    const resize = () => {
      const data = pad.toData();
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      canvas.width = canvas.offsetWidth * ratio;
      canvas.height = canvas.offsetHeight * ratio;
      canvas.getContext("2d")?.scale(ratio, ratio);
      pad.clear();
      if (data.length) pad.fromData(data);
    };
    resize();
    window.addEventListener("resize", resize);
    padRef.current = pad;
    return () => {
      window.removeEventListener("resize", resize);
      pad.removeEventListener("endStroke", handleStroke);
      pad.off();
      padRef.current = undefined;
    };
  }, []);
  return (
    <div>
      <label className="text-sm font-bold">{label}</label>
      <canvas
        ref={canvasRef}
        aria-label={label}
        className="mt-1 h-32 w-full touch-none rounded-md border-2 border-ink bg-white"
      />
      <Button
        className="mt-1"
        onClick={() => {
          padRef.current?.clear();
          onChange(null);
        }}
        size="sm"
        type="button"
        variant="ghost"
      >
        <Eraser aria-hidden="true" /> Neu zeichnen
      </Button>
    </div>
  );
}

function displayDate(value: string | null) {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  return match
    ? Number(match[3]) + "." + Number(match[2]) + "." + match[1]
    : "Nicht angegeben";
}

export function SignaturePublicPage({ token }: { token: string }) {
  const packet = useQuery(api.signatures.publicPacket, { token });
  const complete = useAction(api.signatureActions.complete);
  const [athleteName, setAthleteName] = useState<string | undefined>();
  const [guardianName, setGuardianName] = useState("");
  const [athleteSignature, setAthleteSignature] = useState<string | null>(null);
  const [guardianSignature, setGuardianSignature] = useState<string | null>(
    null,
  );
  const [healthHasRestrictions, setHealthHasRestrictions] = useState(false);
  const [healthRestrictions, setHealthRestrictions] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [pending, setPending] = useState(false);
  const [copyEmail, setCopyEmail] = useState("");
  const [done, setDone] = useState<{
    emailRequested: boolean;
    emailSent: boolean;
  } | null>(null);
  const [error, setError] = useState("");
  const snapshot = packet?.snapshot as Snapshot | undefined;
  const copyEmailInvalid = Boolean(copyEmail.trim()) && !isValidCopyEmail(copyEmail);
  const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL;
  const draftUrl = (document: "start" | "health") =>
    siteUrl +
    "/signature-draft?token=" +
    encodeURIComponent(token) +
    "&document=" +
    document;

  async function submit() {
    if (!athleteSignature) return;
    setPending(true);
    setError("");
    try {
      const result = await complete({
        token,
        athleteName: athleteName ?? snapshot?.athlete.name ?? "",
        athleteSignature,
        guardianName: packet?.requiresGuardian ? guardianName : undefined,
        guardianSignature: packet?.requiresGuardian
          ? (guardianSignature ?? undefined)
          : undefined,
        healthHasRestrictions,
        healthRestrictions: healthHasRestrictions
          ? healthRestrictions
          : undefined,
        copyEmail: copyEmail.trim() || undefined,
        confirmed,
      });
      setDone({
        emailRequested: result.emailRequested,
        emailSent: result.emailSent,
      });
    } catch {
      setError(
        "Die Unterschrift konnte nicht gespeichert werden. Prüfe den Link und versuche es erneut.",
      );
    } finally {
      setPending(false);
    }
  }

  if (packet === undefined)
    return (
      <main className="mx-auto max-w-3xl p-6 sm:p-10" aria-busy="true">
        Dokumente werden geladen …
      </main>
    );
  if (!packet || !snapshot)
    return (
      <main className="mx-auto max-w-xl p-6 sm:py-20">
        <h1 className="text-2xl font-black">Link nicht verfügbar</h1>
        <p className="mt-2">
          Der Link ist ungültig, abgelaufen oder wurde bereits verwendet.
        </p>
      </main>
    );
  if (done)
    return (
      <main className="mx-auto max-w-xl p-6 sm:py-20">
        <CheckCircle2 className="size-12 text-emerald-700" />
        <h1 className="mt-4 text-2xl font-black">Unterschrift eingereicht</h1>
        <p className="mt-2">
          Die Dokumente wurden zur Prüfung an {snapshot.organization.name}{" "}
          übermittelt.
        </p>
        {done.emailRequested && (
          <p className="mt-3 text-sm text-ink-soft">
            {done.emailSent
              ? "Die Dokumentkopie wurde per E-Mail versendet."
              : "Die Unterschrift wurde gespeichert. Die E-Mail-Kopie konnte nicht versendet werden."}
          </p>
        )}
      </main>
    );

  const address = snapshot.athlete.address;
  const certificate = [...snapshot.certificates].sort((a, b) =>
    b.date.localeCompare(a.date),
  )[0];
  const summary: [string, string][] = [
    ["Landesverband", snapshot.organization.landesverband],
    ["Bezirk", snapshot.organization.bezirk],
    ["Gliederung", snapshot.organization.gliederung],
    ["Wettkampfjahr", String(snapshot.squad.year)],
    ["Name", snapshot.athlete.name],
    ["Geburtsdatum", displayDate(snapshot.athlete.dateOfBirth)],
    [
      "Straße",
      [address?.addressLine1, address?.addressLine2]
        .filter(Boolean)
        .join(", ") || "Nicht angegeben",
    ],
    [
      "Ort",
      [address?.zipCode, address?.city, address?.country]
        .filter(Boolean)
        .join(" ") || "Nicht angegeben",
    ],
    ["Eintritt", displayDate(snapshot.athlete.organizationEntryDate)],
    [
      "Abzeichen",
      certificate
        ? certificate.type + " · " + displayDate(certificate.date)
        : "Nicht angegeben",
    ],
  ];
  const displayedAthleteName = athleteName ?? snapshot.athlete.name;
  const ready =
    displayedAthleteName.trim().length > 1 &&
    Boolean(athleteSignature) &&
    (!packet.requiresGuardian ||
      (guardianName.trim().length > 1 && Boolean(guardianSignature))) &&
    (!healthHasRestrictions || Boolean(healthRestrictions.trim())) &&
    isValidCopyEmail(copyEmail) &&
    confirmed;
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-5 text-ink sm:p-10">
      <header className="border-b-2 border-ink pb-4">
        <p className="text-sm font-bold text-ink-soft">
          {snapshot.organization.name} · {snapshot.squad.name}{" "}
          {snapshot.squad.year}
        </p>
        <h1 className="mt-1 text-3xl font-black">
          Startberechtigung unterschreiben
        </h1>
      </header>
      <section className="space-y-4 rounded-lg border-2 border-ink bg-white p-4 sm:p-6">
        <h2 className="text-xl font-bold">Dokumente prüfen</h2>
        <p className="text-sm">
          Bitte prüfe die Angaben. Mit der Unterschrift bestätigst du die
          Startberechtigung und die Selbsterklärung zum Gesundheitszustand.
        </p>
        <div className="rounded-md border border-amber-400 bg-amber-50 p-3 text-sm">
          Die Startberechtigung gilt für das gesamte Wettkampfjahr{" "}
          <strong>{snapshot.squad.year}</strong> für{" "}
          <strong>{snapshot.organization.gliederung}</strong>.
        </div>
        <dl className="grid gap-x-6 sm:grid-cols-2">
          {summary.map(([label, value]) => (
            <div className="border-b py-2" key={label}>
              <dt className="text-xs font-bold uppercase text-ink-soft">
                {label}
              </dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3">
          <a
            className="inline-flex items-center gap-2 text-sm font-bold underline"
            href={draftUrl("start")}
            rel="noreferrer"
            target="_blank"
          >
            Startberechtigung ansehen{" "}
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
          <a
            className="inline-flex items-center gap-2 text-sm font-bold underline"
            href={draftUrl("health")}
            rel="noreferrer"
            target="_blank"
          >
            Gesundheitserklärung ansehen{" "}
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        </div>
      </section>
      <section className="space-y-4 rounded-lg border-2 border-ink bg-white p-4 sm:p-6">
        <h2 className="text-xl font-bold">Gesundheitszustand</h2>
        <RadioGroup
          onValueChange={(value) =>
            setHealthHasRestrictions(value === "restricted")
          }
          value={healthHasRestrictions ? "restricted" : "none"}
        >
          <label className="flex items-center gap-3">
            <RadioGroupItem value="none" />
            Keine gesundheitlichen Einschränkungen
          </label>
          <label className="flex items-center gap-3">
            <RadioGroupItem value="restricted" />
            Es bestehen ärztliche Einschränkungen
          </label>
        </RadioGroup>
        {healthHasRestrictions && (
          <label className="block space-y-2 text-sm font-bold">
            Einschränkungen
            <Textarea
              maxLength={1000}
              value={healthRestrictions}
              onChange={(event) => setHealthRestrictions(event.target.value)}
            />
          </label>
        )}
      </section>
      <section className="space-y-4 rounded-lg border-2 border-ink bg-white p-4 sm:p-6">
        <h2 className="text-xl font-bold">Unterschriften</h2>
        <label className="block space-y-2 text-sm font-bold">
          Name Athlet:in
          <Input
            autoComplete="name"
            value={displayedAthleteName}
            onChange={(event) => setAthleteName(event.target.value)}
          />
        </label>
        <SignatureField
          label="Unterschrift Athlet:in"
          onChange={setAthleteSignature}
        />
        {packet.requiresGuardian && (
          <>
            <label className="block space-y-2 text-sm font-bold">
              Name Elternteil / Sorgeberechtigte:r
              <Input
                autoComplete="name"
                value={guardianName}
                onChange={(event) => setGuardianName(event.target.value)}
              />
            </label>
            <SignatureField
              label="Unterschrift Elternteil / Sorgeberechtigte:r"
              onChange={setGuardianSignature}
            />
          </>
        )}
        <label className="flex items-start gap-3 rounded-md border p-3 text-sm">
          <Checkbox
            checked={confirmed}
            onCheckedChange={(checked) => setConfirmed(checked === true)}
          />
          <span>
            Ich habe die Angaben und den Hinweis zur ganzjährigen
            Startberechtigung gelesen. Ich bestätige ihre Richtigkeit und bin
            mit der Einfügung meiner Unterschrift in die Dokumente
            einverstanden.
          </span>
        </label>
        <label className="block space-y-2 text-sm font-bold" htmlFor="copy-email">
          E-Mail-Kopie (optional)
          <Input
            aria-describedby={
              copyEmailInvalid ? "copy-email-error" : undefined
            }
            aria-invalid={copyEmailInvalid}
            autoComplete="email"
            id="copy-email"
            maxLength={254}
            onChange={(event) => setCopyEmail(event.target.value)}
            type="email"
            value={copyEmail}
          />
        </label>
        {copyEmailInvalid && (
          <p
            className="text-sm font-semibold text-destructive"
            id="copy-email-error"
            role="alert"
          >
            Bitte eine gültige E-Mail-Adresse eingeben.
          </p>
        )}
        {error && (
          <p className="text-sm font-semibold text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          className="w-full"
          disabled={!ready || pending}
          onClick={() => void submit()}
          size="lg"
        >
          {pending ? "Wird eingereicht …" : "Verbindlich unterschreiben"}
        </Button>
      </section>
    </main>
  );
}
