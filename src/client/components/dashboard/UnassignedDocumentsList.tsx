import { api } from "@/utils/api";
import type { DocumentUploadType } from "@/generated/prisma/enums";
import NiceModal from "@ebay/nice-modal-react";
import { format } from "date-fns";
import { BookOpenCheck } from "lucide-react";
import { IconButton } from "../ui/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";
import { NiceDocumentReviewModal } from "./DocumentReviewModal";

export const typeToString = ({
  type,
  short,
}: {
  type: DocumentUploadType;
  short?: boolean;
}) => {
  if (type === "HEALTH_STATUS_SELF_CERTIFICATION") {
    return short ? "Selbsterkl." : "Selbsterklärung zum Gesundheitszustand";
  } else {
    return "unbekannt";
  }
};

export const UnassignedDocumentsList = () => {
  const { data: documents } = api.athleteUpload.unassignedDocuments.useQuery();

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Dokument Info</TableHead>
            <TableHead className="hidden lg:table-cell">
              Hochgeladen von
            </TableHead>
            <TableHead>Typ</TableHead>
            <TableHead>Aktion</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents?.map((document) => (
            <TableRow key={`document_${document.id}`}>
              <TableCell>
                <div className="flex flex-col">
                  <span>{document.athleteName}</span>
                  <span className="text-xs text-muted-foreground">
                    {"geb.: "}
                    {document.dateOfBirth
                      ? format(new Date(document.dateOfBirth), "dd.MM.yyyy")
                      : "Unbekanntes Datum"}
                  </span>
                </div>
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                <div className="flex flex-col">
                  <span>{document.uploaderEmail}</span>
                  <span className="text-xs text-muted-foreground">
                    {"Unterzeichnet am.: "}
                    {document.signatureDate
                      ? format(new Date(document.signatureDate), "dd.MM.yyyy")
                      : "Unbekanntes Datum"}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                {typeToString({ type: document.type, short: true })}
              </TableCell>
              <TableCell>
                <IconButton
                  icon={BookOpenCheck}
                  title="Öffnen"
                  onClick={() =>
                    NiceModal.show(NiceDocumentReviewModal, {
                      athleteDocumentId: document.id,
                    })
                  }
                >
                  Öffnen
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
};
