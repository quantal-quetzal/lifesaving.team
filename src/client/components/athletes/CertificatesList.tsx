import { api } from "@/utils/api";
import { format } from "date-fns";
import { MoreVertical } from "lucide-react";
import { H4 } from "../typography/Typography";
import { IconButton } from "../ui/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

const displayType = (type: string) => {
  return type;
};

export const CertificatesList = ({ athleteId }: { athleteId?: bigint }) => {
  const { data: certificates } = api.certificate.allForAthlete.useQuery(
    { athleteId: athleteId! },
    { enabled: !!athleteId },
  );

  return (
    <div className="flex flex-col">
      <H4>Abzeichen</H4>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Datum und Ort</TableHead>
            <TableHead>Abzeichen</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!!certificates && certificates.length === 0 && (
            <TableRow>
              <TableCell colSpan={3}>
                <div className="w-full flex flex-col gap-2 items-center justify-center">
                  <span className="text-muted-foreground">
                    Noch keine Abzeichen
                  </span>
                </div>
              </TableCell>
            </TableRow>
          )}
          {certificates?.map((cert) => {
            return (
              <TableRow key={`cert_${cert.id}`}>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{format(cert.date, "dd.MM.yyyy")}</span>
                    <span className="text-xs text-muted-foreground">
                      in {cert.examLocation}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{displayType(cert.type)}</span>
                    <span className="text-xs text-muted-foreground">
                      {cert.examiner?.examinerName}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <IconButton
                    variant={"outline"}
                    size={"xs"}
                    icon={MoreVertical}
                    title="Optionen"
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
