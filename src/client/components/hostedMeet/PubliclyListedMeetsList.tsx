"use client";

import { trpc } from "@/utils/api";
import { format } from "date-fns";
import { ExternalLink, MoreVertical } from "lucide-react";
import Link from "next/link";
import slugify from "slugify";
import { Spinner } from "../general/Spinner";
import { IconButton } from "../ui/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

export const PubliclyListedMeetsList = () => {
  const { data: publiclyListedMeets, isLoading } =
    trpc.meet.getAllPubliclyListedMeets.useQuery();

  const now = new Date();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name und Datum</TableHead>
          <TableHead>Meldefrist</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading && (
          <TableRow className="w-full">
            <TableCell id="loading_spinner" colSpan={3} className="table-cell">
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <Spinner className="text-muted-foreground w-6 h-6" />
                <span className="text-muted-foreground">Wird geladen</span>
              </div>
            </TableCell>
          </TableRow>
        )}
        {publiclyListedMeets && publiclyListedMeets.length === 0 && (
          <TableRow>
            <TableCell colSpan={3}>
              <div className="w-full flex flex-col gap-2 items-center justify-center">
                <span className="text-muted-foreground">
                  Aktuell keine öffentlichen gelisteten Veranstaltungen.
                </span>
              </div>
            </TableCell>
          </TableRow>
        )}
        {publiclyListedMeets?.map((meet) => {
          const slug = slugify(`${meet.uid}-${meet.wettkampf.name}`);
          return (
            <TableRow key={`meet_${meet.id}`}>
              <TableCell>
                <div className="flex flex-col">
                  <Link
                    href={`/meet/${slug}`}
                    target="_blank"
                    className="text-blue-500 flex items-center gap-1"
                  >
                    <span>{meet.wettkampf.name}</span>
                    <ExternalLink className="mr-2 h-3 w-3 shrink-0" />
                  </Link>
                  <span className="text-muted-foreground">
                    {format(meet.wettkampf.startDatum, "dd.MM.yyyy")}
                    {meet.wettkampf.veranstaltungsort?.ort &&
                      ` in ${meet.wettkampf.veranstaltungsort?.ort}`}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <div>
                  {meet.wettkampf.meldung?.meldeschluss && (
                    <p>
                      {format(
                        meet.wettkampf.meldung?.meldeschluss,
                        "dd.MM.yyyy",
                      )}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <IconButton
                  variant={"outline"}
                  size={"xs"}
                  icon={MoreVertical}
                  title="Optionen"
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
