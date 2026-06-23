import { SpecialPurposeLayout } from "@/client/components/SpecialPurposeLayout";
import { Button } from "@/client/components/ui/Button";
import { Checkbox } from "@/client/components/ui/Checkbox";
import { Input } from "@/client/components/ui/Input";
import { Label } from "@/client/components/ui/Label";
import { Textarea } from "@/client/components/ui/Textarea";
import { api } from "@/utils/api";
import { CheckCircle2, Eraser } from "lucide-react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

const displayDate = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat("de-DE", { timeZone: "UTC" }).format(
        new Date(value),
      )
    : "Nicht angegeben";

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className="grid grid-cols-[110px_1fr] gap-2 border-b py-1.5 text-sm last:border-0">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="font-medium break-words">{value || "Nicht angegeben"}</dd>
  </div>
);

const SignatureCanvas = ({ label, onChange }: { label: string; onChange: (value: string | null) => void }) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pad = useRef<import("signature_pad").default | null>(null);
  useEffect(() => {
    let mounted = true;
    import("signature_pad").then(({ default: SignaturePad }) => {
      if (!mounted || !canvas.current) return;
      const resize = () => { const c = canvas.current!; const ratio = Math.max(window.devicePixelRatio || 1, 1); const data = pad.current?.toData(); c.width = c.offsetWidth * ratio; c.height = c.offsetHeight * ratio; c.getContext("2d")!.scale(ratio, ratio); pad.current?.clear(); if (data?.length) pad.current?.fromData(data); };
      pad.current = new SignaturePad(canvas.current, { minWidth: 0.7, maxWidth: 2.2, penColor: "#111827" });
      pad.current.addEventListener("endStroke", () => onChange(pad.current!.isEmpty() ? null : pad.current!.toDataURL("image/png")));
      resize(); window.addEventListener("resize", resize); (pad.current as any)._cleanup = () => window.removeEventListener("resize", resize);
    });
    return () => { mounted = false; (pad.current as any)?._cleanup?.(); pad.current?.off(); };
  }, [onChange]);
  return <div className="w-full text-left"><Label>{label}</Label><canvas ref={canvas} className="mt-1 h-36 w-full touch-none rounded-md border bg-white"/><Button type="button" variant="ghost" size="sm" className="mt-1" onClick={() => { pad.current?.clear(); onChange(null); }}><Eraser className="mr-2 h-4 w-4"/>Neu zeichnen</Button></div>;
};

export default function SignPage() {
  const router = useRouter(); const token = typeof router.query.token === "string" ? router.query.token : "";
  const { data, error, isLoading } = api.signature.publicPacket.useQuery({ token }, { enabled: !!token, retry: false });
  const sign = api.signature.sign.useMutation();
  const [restricted, setRestricted] = useState(false); const [restrictions, setRestrictions] = useState("");
  const [athleteName, setAthleteName] = useState(""); const [guardianName, setGuardianName] = useState("");
  const [copyEmail, setCopyEmail] = useState("");
  const [athleteSignature, setAthleteSignature] = useState<string | null>(null); const [guardianSignature, setGuardianSignature] = useState<string | null>(null); const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState<{ emailRequested: boolean; emailSent: boolean } | null>(null);
  useEffect(() => { if (data && !athleteName) setAthleteName(data.athleteName); }, [data, athleteName]);
  if (done) return <SpecialPurposeLayout title="Vielen Dank"><CheckCircle2 className="h-16 w-16 text-green-600"/><p>Die Dokumente wurden unveränderlich erstellt und zur Prüfung übermittelt. Dieses Fenster kann geschlossen werden.</p>{done.emailRequested && <p className={done.emailSent ? "text-sm text-green-700" : "text-sm text-amber-700"}>{done.emailSent ? "Eine Kopie der unterschriebenen Dokumente wurde per E-Mail versendet." : "Die Dokumente wurden erstellt, aber die E-Mail-Kopie konnte leider nicht versendet werden."}</p>}</SpecialPurposeLayout>;
  if (isLoading || !router.isReady) return <SpecialPurposeLayout title="Dokumente werden geladen …"/>;
  if (error || !data) return <SpecialPurposeLayout title="Link nicht verfügbar" subtitle={error?.message ?? "Der Link ist ungültig oder abgelaufen."}/>;
  const ready = athleteName.trim().length > 1 && !!athleteSignature && (!data.requiresGuardian || (guardianName.trim().length > 1 && !!guardianSignature)) && (!restricted || !!restrictions.trim()) && confirmed;
  const summary = data.summary;
  return <SpecialPurposeLayout title={`Dokumente für ${data.athleteName}`} subtitle={`${data.organizationName} · ${data.squadName} ${data.year}`}>
    <div className="w-full space-y-5 text-left">
      <p className="text-sm">Bitte alle Angaben sorgfältig prüfen. Mit den Unterschriften werden die Startberechtigung und die Selbsterklärung zum Gesundheitszustand gemeinsam bestätigt.</p>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="font-semibold">1. Startberechtigung – das wird unterschrieben</h2>
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          Die Startberechtigung gilt für das gesamte Wettkampfjahr <strong>{data.year}</strong> für die DLRG-Gliederung <strong>{summary?.gliederung ?? data.organizationName}</strong>. Bei offiziellen DLRG-Meisterschaften kann {data.athleteName} in diesem Wettkampfjahr nicht für eine andere DLRG-Gliederung starten.
        </div>
        {summary && <div className="flex items-start gap-3">
          <dl className="min-w-0 flex-1">
            <SummaryRow label="Landesverband" value={summary.landesverband}/>
            <SummaryRow label="Bezirk" value={summary.bezirk}/>
            <SummaryRow label="Gliederung" value={summary.gliederung}/>
            <SummaryRow label="Wettkampfjahr" value={String(data.year)}/>
            <SummaryRow label="Name" value={summary.athleteName}/>
            <SummaryRow label="Geburtsdatum" value={displayDate(summary.dateOfBirth)}/>
            <SummaryRow label="Straße" value={[summary.address?.addressLine1, summary.address?.addressLine2].filter(Boolean).join(", ")}/>
            <SummaryRow label="Ort" value={[summary.address?.zipCode, summary.address?.city, summary.address?.country].filter(Boolean).join(" ")}/>
            <SummaryRow label="Eintritt" value={displayDate(summary.orgEntryDate)}/>
            <SummaryRow label="Abzeichen" value={summary.certificate?.main.type ?? "Nicht angegeben"}/>
            {summary.certificate?.main.date && <SummaryRow label="Abgelegt am" value={displayDate(summary.certificate.main.date)}/>}
            {summary.certificate?.kombi?.date && <SummaryRow label="Kombinierte Übung" value={displayDate(summary.certificate.kombi.date)}/>}
          </dl>
          {summary.photoUrl && <img src={summary.photoUrl} alt={`Passfoto von ${summary.athleteName}`} className="h-28 w-20 shrink-0 rounded border object-cover"/>}
        </div>}
      </section>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="font-semibold">2. Selbsterklärung zum Gesundheitszustand</h2>
        <p className="text-sm">Die Erklärung gilt für die Teilnahme an rettungssportlichen Veranstaltungen. Bitte den aktuell zutreffenden Gesundheitszustand auswählen.</p>
        <div className="space-y-2"><label className="flex gap-2 text-sm"><input type="radio" checked={!restricted} onChange={() => setRestricted(false)}/> Keine gesundheitlichen Einschränkungen</label><label className="flex gap-2 text-sm"><input type="radio" checked={restricted} onChange={() => setRestricted(true)}/> Es bestehen ärztliche Einschränkungen</label>{restricted && <Textarea value={restrictions} onChange={e => setRestrictions(e.target.value)} placeholder="Einschränkungen beschreiben"/>}</div>
      </section>

      <div><Label htmlFor="athlete-name">Name Athlet:in</Label><Input id="athlete-name" value={athleteName} onChange={e => setAthleteName(e.target.value)}/></div>
      <SignatureCanvas label="Unterschrift Athlet:in" onChange={setAthleteSignature}/>
      {data.requiresGuardian && <><div><Label htmlFor="guardian-name">Name eines Elternteils / Sorgeberechtigten</Label><Input id="guardian-name" value={guardianName} onChange={e => setGuardianName(e.target.value)}/></div><SignatureCanvas label="Unterschrift Elternteil / Sorgeberechtigte:r" onChange={setGuardianSignature}/></>}
      <div className="rounded-lg border p-3">
        <Label htmlFor="copy-email">Kopie per E-Mail erhalten (optional)</Label>
        <Input id="copy-email" type="email" value={copyEmail} onChange={e => setCopyEmail(e.target.value)} placeholder="name@example.org" className="mt-1"/>
        <p className="mt-1 text-xs text-muted-foreground">Wenn gewünscht, werden die fertig unterschriebenen PDFs nach dem Absenden an diese Adresse geschickt.</p>
      </div>
      <label className="flex items-start gap-3 rounded-lg border p-3 text-sm"><Checkbox checked={confirmed} onCheckedChange={v => setConfirmed(v === true)}/><span>Ich habe die oben aufgeführten Angaben und den Hinweis zur ganzjährigen Startberechtigung gelesen. Ich bestätige ihre Richtigkeit und bin damit einverstanden, dass die gezeichneten Unterschriften auf die Startberechtigung und die Selbsterklärung zum Gesundheitszustand gesetzt werden.</span></label>
      {sign.error && <p className="text-sm text-red-600">{sign.error.message}</p>}
      <Button className="w-full" disabled={!ready || sign.isLoading} onClick={() => sign.mutate({ token, healthHasRestrictions: restricted, healthRestrictions: restricted ? restrictions : undefined, athleteName, athleteSignature: athleteSignature!, guardianName: data.requiresGuardian ? guardianName : undefined, guardianSignature: data.requiresGuardian ? guardianSignature! : undefined, copyEmail: copyEmail.trim() || undefined, confirmed: true }, { onSuccess: (result) => setDone({ emailRequested: result.emailRequested, emailSent: result.emailSent }) })}>{sign.isLoading ? "Dokumente werden erstellt …" : "Verbindlich unterschreiben"}</Button>
    </div>
  </SpecialPurposeLayout>;
}
