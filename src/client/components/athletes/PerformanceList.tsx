import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { format } from "date-fns";
import { MoreVertical } from "lucide-react";
import { disciplineTitleString } from "../disciplines/DisciplineList";
import { DropdownMenuDeleteItem } from "../general/MenuItem";
import { DeleteModalProps } from "../general/modals/DeleteModal";
import { IconButton } from "../shadcn/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../shadcn/DropdownMenu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const PerformanceList = ({
  athleteId,
  filter,
}: {
  athleteId?: number;
  filter?: string;
}) => {
  const { data: performances } = api.performance.allForAthlete.useQuery(
    { athleteId: athleteId!! },
    { enabled: !!athleteId }
  );

  const utils = api.useContext();
  const { mutateAsync: deletePerformance } = api.performance.delete.useMutation(
    {
      onSettled: () => {
        utils.performance.allForAthlete.invalidate({ athleteId });
      },
    }
  );

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Time/Score</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {performances
            ?.filter(
              (performance) =>
                !filter ||
                (
                  format(performance.dateTime, "dd.MM.yyyy") +
                  " " +
                  disciplineTitleString({ discipline: performance.discipline })
                ).includes(filter)
            )
            .map((performance) => {
              return (
                <TableRow key={`performance_${performance.id}`}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{format(performance.dateTime, "dd.MM.yyyy")}</span>
                      <span className="text-xs text-muted-foreground">
                        {performance.location
                          ? `in ${performance.location}`
                          : ""}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>
                        {format(
                          new Date(performance.measuredValue * 10),
                          "mm:ss:SS"
                        )}{" "}
                        Min
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {disciplineTitleString({
                          discipline: performance.discipline,
                        })}
                      </span>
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
                        <DropdownMenuDeleteItem
                          onClick={() =>
                            NiceModal.show("delete", {
                              title: "Delete Performance",
                              description:
                                "Are you sure you want to permanently delete this record?",
                              onConfirm: () =>
                                deletePerformance({ id: performance.id }),
                            } satisfies DeleteModalProps)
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
