import {
  SignedDocumentDialog,
  type SignedPreview,
} from "@/features/signatures/SignedDocumentDialog";
import { useState } from "react";
import { useAuthToken } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { ContentPanel, PageSection } from "@/components/layout/page-layout";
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
  const [preview, setPreview] = useState<SignedPreview | null>(null);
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
        blob,
        type: document.type,
        context: document.squadName,
        year: document.squadYear ?? undefined,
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
                  <TableCell
                    data-label="Unterschrieben"
                    className="tabular-nums"
                  >
                    {formatTimestamp(document.signedAt)}
                  </TableCell>
                  <TableCell data-label="Gültig bis" className="tabular-nums">
                    {document.validUntil
                      ? formatPlainDate(document.validUntil)
                      : "–"}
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
      {preview && (
        <SignedDocumentDialog
          preview={preview}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}

function formatTimestamp(timestamp: number): string {
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(
    new Date(timestamp),
  );
}
