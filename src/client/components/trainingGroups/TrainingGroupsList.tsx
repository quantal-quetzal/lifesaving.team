import { api } from "@/utils/api";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const TrainingGroupsList = () => {
  const router = useRouter();

  const { data: trainingGroups } =
    api.trainingGroup.allTrainingGroups.useQuery();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Description</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainingGroups?.map((series) => {
          return (
            <TableRow
              key={`group_${series.id}`}
              onClick={() => router.push(`/trainingGroup/${series.id}`)}
            >
              <TableCell>
                <Link
                  href={`/trainingGroup/${series.id}`}
                  className="text-blue-500"
                >
                  {series.name}
                </Link>
              </TableCell>
              <TableCell>{series.description}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
