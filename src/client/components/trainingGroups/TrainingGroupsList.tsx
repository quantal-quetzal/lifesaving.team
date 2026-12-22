import { api } from "@/utils/api";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

export const TrainingGroupsList = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const organizationId = session?.user.membership?.organizationId ?? "";

  const { data: trainingGroups } =
    api.trainingGroup.allTrainingGroups.useQuery({ organizationId }, { enabled: !!organizationId });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Beschreibung</TableHead>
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
