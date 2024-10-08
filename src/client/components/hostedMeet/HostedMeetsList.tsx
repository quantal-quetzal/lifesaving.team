"use client";

import { trpc } from "@/utils/api";
import { format } from "date-fns";
import {
  DoorClosed,
  DoorOpen,
  ExternalLink,
  Eye,
  EyeOff,
  MoreVertical,
} from "lucide-react";
import Link from "next/link";
import slugify from "slugify";
import { Spinner } from "../general/Spinner";
import { Badge } from "../ui/Badge";
import { IconButton } from "../ui/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";
import { HostedMeetDropdownMenu } from "./HostedMeetDropdownMenu";

export const HostedMeetsList = () => {
  const { data: hostedMeets, isLoading } =
    trpc.meet.getAllHostedMeets.useQuery();

  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name und Datum</TableHead>
          <TableHead></TableHead>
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
                <div className="flex flex-wrap gap-1">
                  {/* <p>
                    {meet.publishedAt
                      ? `${meet.publishedAt > now ? "ab" : "seit"} ${format(meet.publishedAt, "dd.MM.yyyy")}`
                      : "nein"}
                  </p> */}
                  {meet.publishedAt ? (
                    <div className="flex flex-wrap gap-1">
                      <Badge variant={"outline"}>
                        <Eye className="mr-2 h-4 w-4" />{" "}
                        {`${meet.publishedAt > now ? "ab" : "seit"} ${format(meet.publishedAt, "dd.MM.yy")}`}
                      </Badge>
                    </div>
                  ) : (
                    <Badge variant={"outline"}>
                      <EyeOff className="mr-2 h-4 w-4" /> nein
                    </Badge>
                  )}
                  {!meet.wettkampf.meldung?.meldeschluss && (
                    <Badge variant={"outline"}>
                      <DoorClosed className="mr-2 h-4 w-4" /> kein Meldeschluss
                      gesetzt
                    </Badge>
                  )}
                  {!!meet.wettkampf.meldung?.meldeschluss &&
                    today > meet.wettkampf.meldung.meldeschluss && (
                      <Badge variant={"outline"}>
                        <DoorClosed className="mr-2 h-4 w-4" /> Meldeschluss
                        erreicht
                      </Badge>
                    )}
                  {!!meet.wettkampf.meldung?.meldeschluss &&
                    today <= meet.wettkampf.meldung.meldeschluss &&
                    meet.registrationOpenAt &&
                    meet.registrationOpenAt <= now && (
                      <Badge variant={"outline"}>
                        <DoorOpen className="mr-2 h-4 w-4" /> Meldung möglich
                      </Badge>
                    )}{" "}
                  {!!meet.wettkampf.meldung?.meldeschluss &&
                    today <= meet.wettkampf.meldung.meldeschluss &&
                    (!meet.registrationOpenAt ||
                      meet.registrationOpenAt > now) && (
                      <Badge variant={"outline"}>
                        <DoorClosed className="mr-2 h-4 w-4" /> Meldung
                        geschlossen
                      </Badge>
                    )}
                </div>
              </TableCell>
              <TableCell>
                <HostedMeetDropdownMenu hostedMeet={meet}>
                  <IconButton
                    variant={"outline"}
                    size={"xs"}
                    icon={MoreVertical}
                    title="Optionen"
                  />
                </HostedMeetDropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
