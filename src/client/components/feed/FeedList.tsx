import { api } from "@/utils/api";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { Spinner } from "../general/Spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const FeedList = () => {
  const router = useRouter();

  const baseDate = new Date();
  const dateString = baseDate.toISOString().slice(0, 10);
  const todayTwelve = new Date(`${dateString}T12:00:00Z`);

  const { data: competitions, isLoading } =
    api.competition.competitionFeed.useQuery(
      { after: todayTwelve },
      {
        cacheTime: Infinity,
        staleTime: Infinity,
      }
    );

  useEffect(() => {
    console.log({ isLoading });
  }, [isLoading]);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="hidden sm:table-cell">
            Published/Updated
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading && (
          <TableRow className="w-full">
            <TableCell id="loading_spinner" colSpan={3} className="table-cell">
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <Spinner className="text-muted-foreground w-6 h-6" />
                <span className="text-muted-foreground">
                  Loading competitions from{" "}
                  <a
                    className="text-blue-500"
                    href="https://www.rettungssport.com"
                  >
                    rettungssport.com
                  </a>
                </span>
              </div>
            </TableCell>
          </TableRow>
        )}
        {competitions?.map((competition) => {
          return (
            <TableRow
              key={`competition_${competition.id}`}
              onClick={() => router.push(`/competition/feed/${competition.id}`)}
              className="cursor-pointer"
            >
              <TableCell>
                <Link
                  className="text-blue-500"
                  href={`/competition/feed/${competition.id}`}
                >
                  {competition.title}
                </Link>
              </TableCell>
              <TableCell>
                {competition.eventDate
                  ? format(new Date(competition.eventDate), "eee, dd.MM.yyyy")
                  : ""}
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                {competition.pubDate
                  ? format(
                      new Date(competition.pubDate),
                      "eee, dd.MM.yyyy HH:mm"
                    ) + " Uhr"
                  : ""}{" "}
                <br />
                <span className="text-muted-foreground">
                  by {competition.creator}
                </span>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
