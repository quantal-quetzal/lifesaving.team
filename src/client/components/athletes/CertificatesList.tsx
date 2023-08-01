import { api } from "@/utils/api";
import { format } from "date-fns";
import { MoreVertical } from "lucide-react";
import { IconButton } from "../shadcn/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

const displayType = (type: string) => {
  return type;
};

export const CertificatesList = ({ athleteId }: { athleteId?: number }) => {
  const { data: certificates } = api.certificate.allForAthlete.useQuery(
    { athleteId: athleteId! },
    { enabled: !!athleteId }
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date and Location</TableHead>
          <TableHead>Certificate</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!!certificates && certificates.length === 0 && (
          <TableRow>
            <TableCell colSpan={3}>
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <span className="text-muted-foreground">
                  No certificates, yet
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
                  title="Options"
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
