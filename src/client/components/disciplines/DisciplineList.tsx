import { MeasuredUnit, Unit } from "@/server/api/routers/discipline.router";
import { RouterOutputs, api } from "@/utils/api";
import { Globe } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const unitMapping: Record<string, string> = {
  METERS: "m",
} satisfies Record<keyof typeof Unit, string>;

export const measuredUnitMapping: Record<string, string> = {
  HUNDREDTH_OF_A_SECOND: "Hundertstel Sekunden",
} satisfies Record<keyof typeof MeasuredUnit, string>;

export const disciplineTitleString = ({
  discipline,
}: {
  discipline: RouterOutputs["discipline"]["all"][number];
}) => {
  const unit = unitMapping[discipline.unit] ?? discipline.unit;
  const what = discipline.what;
  return `${discipline.value}${unit} ${what}`;
};

export const disciplineSubtitleString = ({
  discipline,
}: {
  discipline: RouterOutputs["discipline"]["all"][number];
}) => {
  const measuredUnit =
    measuredUnitMapping[discipline.measuredUnit] ?? discipline.measuredUnit;
  return `gemessen in ${measuredUnit}`;
};

export const DisciplineList = ({}) => {
  const { data: disciplines } = api.discipline.all.useQuery({ own: true });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Discipline</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {disciplines?.map((discipline) => {
          return (
            <TableRow key={`discipline_${discipline.id}`}>
              <TableCell>
                <div className="flex flex-row items-center gap-2">
                  {disciplineTitleString({ discipline })}
                  {discipline.global && <Globe className="w-3" />}
                </div>
                <span className="text-muted-foreground">
                  {disciplineSubtitleString({ discipline })}
                </span>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
