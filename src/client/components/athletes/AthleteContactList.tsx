import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { Mail, MoreVertical, Phone } from "lucide-react";
import { DropdownMenuDeleteItem } from "../general/MenuItem";
import { NiceDeleteModal } from "../general/modals/DeleteModal";
import { IconButton } from "../ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { NiceUpdateContactDialog } from "./UpdateContactDialog";

export const AthleteContactList = ({ athleteId }: { athleteId?: bigint }) => {
  const utils = api.useContext();
  const { data: contacts } = api.athlete.getContactsByAthleteId.useQuery(
    { athleteId: athleteId!! },
    { enabled: !!athleteId },
  );
  const { mutateAsync: deleteAthleteContact } =
    api.athlete.deleteAthleteContact.useMutation({
      onSettled: () =>
        utils.athlete.getContactsByAthleteId.invalidate({ athleteId }),
    });

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Kontakte</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contacts?.map((contact) => {
            return (
              <TableRow key={`contact_${contact.id}`}>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <span className="font-bold">{contact.name}</span>
                    <ul className="flex flex-col gap-1 text-xs text-muted-foreground">
                      {contact.phones.map((phone) => (
                        <a className="underline" href={`tel:${phone.number}`}>
                          <li className="flex flex-row gap-1">
                            <Phone className="w-4 h-4" />
                            {phone.number}
                          </li>
                        </a>
                      ))}
                      {contact.emails.map((email) => (
                        <a className="underline" href={`mailto:${email.email}`}>
                          <li className="flex flex-row gap-1">
                            <Mail className="w-4 h-4" />
                            {email.email}
                          </li>
                        </a>
                      ))}
                    </ul>
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <IconButton
                        title="Options"
                        icon={MoreVertical}
                        variant={"outline"}
                        size={"xs"}
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() =>
                          NiceModal.show(NiceUpdateContactDialog, {
                            contactId: contact.id,
                            athleteId,
                          })
                        }
                      >
                        Ändern
                      </DropdownMenuItem>
                      <DropdownMenuDeleteItem
                        onClick={() =>
                          NiceModal.show(NiceDeleteModal, {
                            title: "Kontakt löschen",
                            description: `Bist du sicher, dass du den Kontakt "${contact.name}" löschen möchtest?`,
                            onConfirm: () =>
                              deleteAthleteContact({
                                athleteContactId: contact.id,
                              }),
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
