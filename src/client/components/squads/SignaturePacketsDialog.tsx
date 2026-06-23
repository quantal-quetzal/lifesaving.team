import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Check, Clipboard, ExternalLink, RefreshCw, Send, Share2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "@/utils/api";
import { IconButton } from "../ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { useToast } from "../ui/useToast";
import { useSession } from "next-auth/react";

const labels: Record<string, string> = { AWAITING_SIGNATURES: "Wartet auf Unterschriften", READY_FOR_REVIEW: "Zu prüfen", APPROVED: "Freigegeben", REJECTED: "Abgelehnt", REVOKED: "Ersetzt", EXPIRED: "Abgelaufen" };
const shareUrl = (token: string) => `${window.location.origin}/sign/${token}`;

const SignaturePacketsDialog = ({ squadId, athleteIds = [], publishImmediately = false }: { squadId: string; athleteIds?: string[]; publishImmediately?: boolean }) => {
  const modal = useModal();
  const { toast } = useToast();
  const { data: session } = useSession();
  const canReview = session?.user.membership?.role === "ADMIN" || session?.user.membership?.role === "OWNER";
  const utils = api.useUtils();
  const [links, setLinks] = useState<{ athleteName: string; token: string }[]>([]);
  const [reviewId, setReviewId] = useState<string>();
  const [reason, setReason] = useState("");
  const { data: packets } = api.signature.listForSquad.useQuery({ squadId });
  const latest = useMemo(() => packets
    ?.filter(packet => !athleteIds.length || athleteIds.includes(packet.athleteId))
    .filter((p, i, all) => all.findIndex(x => x.athleteId === p.athleteId) === i) ?? [], [athleteIds, packets]);
  const publish = api.signature.publish.useMutation({ onSuccess: async result => { setLinks(result); await utils.signature.listForSquad.invalidate({ squadId }); } });
  const regenerate = api.signature.regenerateLink.useMutation({ onSuccess: async result => { setLinks([{ athleteName: result.athleteName, token: result.token }]); toast({ title: "Neuer Link erstellt" }); await utils.signature.listForSquad.invalidate({ squadId }); } });
  const review = api.signature.review.useMutation({ onSuccess: async () => { setReviewId(undefined); setReason(""); await utils.signature.listForSquad.invalidate({ squadId }); } });
  const { data: details } = api.signature.reviewDetails.useQuery({ packetId: reviewId! }, { enabled: !!reviewId });
  const copy = async (link: string) => { await navigator.clipboard.writeText(link); toast({ title: "Link kopiert" }); };
  const share = async (name: string, link: string) => navigator.share ? navigator.share({ title: `Dokumente für ${name}`, text: `${name} kann die vorbereiteten Dokumente hier unterschreiben:`, url: link }) : copy(link);

  return <Dialog open={modal.visible} onOpenChange={open => !open && modal.remove()}>
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>Startberechtigungen digital unterschreiben</DialogTitle><DialogDescription>Dokumente vorbereiten, Links privat teilen und unterschriebene PDFs prüfen.</DialogDescription></DialogHeader>
      {publishImmediately && !links.length && <div className="rounded-md border p-4"><p className="mb-3">Für {athleteIds.length} ausgewählte Personen werden unveränderliche Dokumentpakete erstellt. Die Links sind 14 Tage gültig.</p><IconButton icon={Send} title="Veröffentlichen" loading={publish.isLoading} onClick={() => publish.mutate({ squadId, athleteIds })}>Veröffentlichen</IconButton></div>}
      {!!links.length && <div className="space-y-3 rounded-md border p-4"><h3 className="font-semibold">Links jetzt teilen</h3><p className="text-sm text-muted-foreground">Aus Sicherheitsgründen werden die Links nicht im Klartext gespeichert. Später kann jederzeit ein neuer erzeugt werden.</p>{links.map(item => { const url = shareUrl(item.token); return <div key={item.token} className="grid gap-2 md:grid-cols-[160px_1fr_auto_auto] items-center"><span>{item.athleteName}</span><Input readOnly value={url}/><IconButton icon={Clipboard} title="Kopieren" variant="outline" onClick={() => copy(url)}/><IconButton icon={Share2} title="Teilen" variant="outline" onClick={() => share(item.athleteName, url)}/></div>})}</div>}
      <div className="space-y-2"><h3 className="font-semibold">Aktueller Stand</h3>{latest.map(packet => <div key={packet.id} className="flex flex-wrap items-center gap-2 rounded-md border p-3"><span className="min-w-48 font-medium">{packet.athlete.name}</span><span className="flex-1 text-sm">{labels[packet.status] ?? packet.status}</span>{packet.status === "AWAITING_SIGNATURES" && <IconButton icon={RefreshCw} title="Neuen Link erstellen" variant="outline" onClick={() => regenerate.mutate({ packetId: packet.id })}>Link neu erstellen</IconButton>}{packet.status === "READY_FOR_REVIEW" && canReview && <IconButton icon={ExternalLink} title="Prüfen" onClick={() => setReviewId(packet.id)}>Prüfen</IconButton>}</div>)}</div>
      {details && <div className="space-y-3 rounded-md border p-4"><h3 className="font-semibold">{details.athlete.name} prüfen</h3><div className="grid md:grid-cols-2 gap-3">{details.documents.map(doc => <a key={doc.id} href={doc.url} target="_blank" rel="noreferrer" className="rounded border p-3 text-blue-600 underline"><ExternalLink className="inline h-4 w-4 mr-2"/>{doc.type === "START_AUTHORIZATION" ? "Startberechtigung" : "Gesundheitserklärung"}</a>)}</div><p className="text-sm">Unterschrieben von {details.signatures.map(s => s.signerName).join(" und ")}.{details.healthHasRestrictions ? ` Gesundheitliche Einschränkungen: ${details.healthRestrictions}` : " Keine gesundheitlichen Einschränkungen angegeben."}</p><Textarea placeholder="Grund bei Ablehnung" value={reason} onChange={e => setReason(e.target.value)}/><div className="flex gap-2"><IconButton icon={Check} title="Freigeben" onClick={() => review.mutate({ packetId: details.id, approve: true })}>Freigeben</IconButton><IconButton icon={X} title="Ablehnen" variant="outline" disabled={!reason.trim()} onClick={() => review.mutate({ packetId: details.id, approve: false, reason })}>Ablehnen</IconButton></div></div>}
      <DialogFooter><IconButton icon={X} title="Schließen" variant="outline" onClick={() => modal.remove()}>Schließen</IconButton></DialogFooter>
    </DialogContent>
  </Dialog>;
};

export const NiceSignaturePacketsDialog = NiceModal.create(SignaturePacketsDialog);
