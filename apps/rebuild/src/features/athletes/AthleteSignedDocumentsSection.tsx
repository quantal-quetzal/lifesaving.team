import { useEffect, useState } from "react";
import { useAuthToken } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPlainDate } from "./dateInput";
import { fetchSignedDocumentBlob } from "@/features/signatures/signedDocumentClient";
import type { SignedDocumentType } from "@/features/signatures/signedDocumentClient";

type Props = { athleteId: string };

const labels: Record<SignedDocumentType, string> = {
  START_AUTHORIZATION: "Startberechtigung",
  HEALTH_SELF_DECLARATION: "Gesundheitsdeklaration",
};

export function AthleteSignedDocumentsSection({ athleteId }: Props) {
  const authToken = useAuthToken();
  const documents = useQuery(api.signatures.listApprovedForAthlete, {
    athleteId: athleteId as Id<"athletes">,
  });
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    url: string;
    label: string;
    fileName: string;
    squadName: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  async function downloadDocument(
    document: NonNullable<typeof documents>[number],
  ) {
    if (!authToken || pendingId) return;
    setPendingId(document.id);
    try {
      const blob = await fetchSignedDocumentBlob(
        authToken,
        document.packetId,
        document.type,
      );
      setPreview({
        url: URL.createObjectURL(blob),
        label: labels[document.type],
        fileName: `${labels[document.type]}-${document.squadYear ?? "Dokument"}.pdf`,
        squadName: document.squadName,
      });
    } catch {
      toast.error("Dokument konnte nicht geladen werden");
    } finally {
      setPendingId(null);
    }
  }

  if (!documents?.length) return null;

  return (
    <>
    <PageSection
      className="max-w-4xl"
      id="athlete-signed-documents"
      title="Freigegebene Dokumente"
    >
      <ContentPanel padded={false}>
          <Table aria-label="Freigegebene Dokumente">
            <TableHeader>
              <TableRow>
                <TableHead>Dokument</TableHead>
                <TableHead>Unterschrieben</TableHead>
                <TableHead>Gültig bis</TableHead>
                <TableHead>
                  <span className="sr-only">Aktionen</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((document) => (
                <TableRow key={document.id}>
                  <TableCell>
                    <span className="font-bold">{labels[document.type]}</span>
                    <span className="mt-0.5 block text-xs text-ink-soft">
                      {document.squadName}
                      {document.squadYear ? ` · ${document.squadYear}` : ""}
                    </span>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {formatTimestamp(document.signedAt)}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {document.validUntil ? formatPlainDate(document.validUntil) : "–"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      aria-label={`${labels[document.type]} ansehen`}
                      disabled={!authToken || pendingId !== null}
                      onClick={() => void downloadDocument(document)}
                      size="sm"
                      variant="outline"
                    >
                      <ExternalLink aria-hidden="true" />
                      {pendingId === document.id ? "Lädt …" : "Ansehen"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </ContentPanel>
    </PageSection>
    <Dialog
      onOpenChange={(open) => {
        if (!open) setPreview(null);
      }}
      open={Boolean(preview)}
    >
      <DialogContent className="flex h-[min(90vh,60rem)] max-w-5xl flex-col">
        <DialogHeader>
          <DialogTitle>{preview?.label ?? "Dokument"}</DialogTitle>
          <DialogDescription>{preview?.squadName}</DialogDescription>
        </DialogHeader>
        {preview && (
          <iframe
            className="min-h-0 flex-1 rounded border border-ink/20 bg-white"
            src={preview.url}
            title={preview.label}
          />
        )}
        <DialogFooter>
          {preview && (
            <Button
              onClick={() => {
                const anchor = window.document.createElement("a");
                anchor.href = preview.url;
                anchor.download = preview.fileName;
                anchor.click();
              }}
            >
              <Download aria-hidden="true" />
              Herunterladen
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}

function formatTimestamp(timestamp: number): string {
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(
    new Date(timestamp),
  );
}
