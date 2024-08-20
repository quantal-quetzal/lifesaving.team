"use client";

import { APP_MEET_HOST_EDIT } from "@/app/app/paths";
import { trpc } from "@/utils/api";
import { format } from "date-fns";
import { ExternalLink, MoreVertical } from "lucide-react";
import Link from "next/link";
import { Spinner } from "../general/Spinner";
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

export const HostedMeetsList = () => {
  const { data: hostedMeets, isLoading } =
    trpc.meet.getAllHostedMeets.useQuery();

  const now = new Date();

  return (
    <div className="flex flex-col">
      <H4>Eigene Veranstaltungen</H4>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Datum und Ort</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Veröffentlicht</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && (
            <TableRow className="w-full">
              <TableCell
                id="loading_spinner"
                colSpan={3}
                className="table-cell"
              >
                <div className="w-full flex flex-col gap-2 items-center justify-center">
                  <Spinner className="text-muted-foreground w-6 h-6" />
                  <span className="text-muted-foreground">Wird geladen</span>
                </div>
              </TableCell>
            </TableRow>
          )}
          {hostedMeets && hostedMeets.length === 0 && (
            <TableRow>
              <TableCell colSpan={4}>
                <div className="w-full flex flex-col gap-2 items-center justify-center">
                  <span className="text-muted-foreground">
                    Noch keine Veranstaltungen
                  </span>
                </div>
              </TableCell>
            </TableRow>
          )}
          {hostedMeets?.map((meet) => {
            return (
              <TableRow key={`meet_${meet.id}`}>
                <TableCell>
                  <div className="flex flex-col">
                    <span>
                      {format(meet.wettkampf.startDatum, "dd.MM.yyyy")}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <Link
                      href={`/meet/${meet.slug}`}
                      target="_blank"
                      className="text-blue-500 flex items-center gap-1"
                    >
                      <span>{meet.wettkampf.name}</span>
                      <ExternalLink size="12px" className="inline" />
                    </Link>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p>
                      {meet.publishedAt
                        ? `${meet.publishedAt > now ? "ab" : "seit"} ${format(meet.publishedAt, "dd.MM.yyyy")}`
                        : "nie"}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <Link href={`${APP_MEET_HOST_EDIT}/${meet.id}`}>
                    <IconButton
                      variant={"outline"}
                      size={"xs"}
                      icon={MoreVertical}
                      title="Optionen"
                    />
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};
