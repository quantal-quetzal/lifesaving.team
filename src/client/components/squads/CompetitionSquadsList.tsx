import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { MoreVertical } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import { DropdownMenuDeleteItem } from "../general/MenuItem";
import { NiceDeleteModal } from "../general/modals/DeleteModal";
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

export const CompetitionSquadsList = () => {
  const router = useRouter();

  const utils = api.useContext();
  const { data: squads } = api.competition.getAllCompetitionSquads.useQuery();
  const { mutateAsync: deleteCompetitionSquad } =
    api.competition.deleteCompetitionSquad.useMutation({
      onSettled: () => utils.competition.getAllCompetitionSquads.invalidate(),
    });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {squads?.map((squad) => {
          return (
            <TableRow key={`squad_${squad.id}`}>
              <TableCell>
                <Link href={`/squad/${squad.id}`} className="text-blue-500">
                  {squad.name}
                </Link>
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
                    <DropdownMenuDeleteItem
                      onClick={() =>
                        NiceModal.show(NiceDeleteModal, {
                          title: "Kaderliste löschen",
                          description: `Bist du sicher, dass die Kaderliste "${squad.name}" löschen möchtest?`,
                          onConfirm: () =>
                            deleteCompetitionSquad({
                              id: squad.id,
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
  );
};
