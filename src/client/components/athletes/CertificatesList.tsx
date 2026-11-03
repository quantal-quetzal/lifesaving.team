import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { format } from "date-fns";
import { MoreVertical } from "lucide-react";
import { DropdownMenuDeleteItem } from "../general/MenuItem";
import { NiceDeleteModal } from "../general/modals/DeleteModal";
import { H4 } from "../typography/Typography";
import { IconButton } from "../ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";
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

export const CertificatesList = ({ athleteId }: { athleteId?: string }) => {
  const { data: certificates } = api.certificate.allForAthlete.useQuery(
    { athleteId: athleteId! },
    { enabled: !!athleteId },
  );
  const utils = api.useUtils();
  const { mutateAsync: deleteCertificate } =
    api.certificate.delete.useMutation({
      onSettled: () =>
        utils.certificate.allForAthlete.invalidate({ athleteId: athleteId! }),
    });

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
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <IconButton
                        variant={"outline"}
                        size={"xs"}
                        icon={MoreVertical}
                        title="Optionen"
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuDeleteItem
                        onClick={() =>
                          NiceModal.show(NiceDeleteModal, {
                            title: "Abzeichen löschen",
                            description: `Soll das Abzeichen "${displayType(cert.type)}" vom ${format(cert.date, "dd.MM.yyyy")} wirklich gelöscht werden?`,
                            onConfirm: () =>
                              deleteCertificate({ id: cert.id }),
                          })
                        }
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
