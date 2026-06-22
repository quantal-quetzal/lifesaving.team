import { api } from "@/utils/api";
import { Gender } from "@/generated/prisma/enums";
import { format } from "date-fns";
import { Archive, MoreVertical } from "lucide-react";
import Link from "next/link";
import { parseAsBoolean, useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { Lightbox } from "../general/Lightbox";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/Avatar";
import { Button, IconButton } from "../ui/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";
import { AthleteDropdownMenu } from "./AthleteDropdownMenu";

export const genderString = (gender: Gender) => {
  switch (gender) {
    case "FEMALE":
      return "♀";
    case "MALE":
      return "♂";
    case "OTHER":
      return "⚥";
    default:
      return "";
  }
};

const MAX_DISPLAY_COUNT = 10;

export const AthletesList = ({
  showArchived,
  filter,
}: {
  showArchived: boolean;
  filter?: string;
}) => {
  const { data: athletes } = api.athlete.allAthletes.useQuery(
    {
      includeArchived: showArchived,
    },
    { staleTime: Infinity },
  );

  const [forceShowAll, setForceShowAll] = useQueryState(
    "forceShowAll",
    parseAsBoolean,
  );

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>();

  useEffect(() => {
    setForceShowAll(false);
  }, [filter]);

  const filteredAthletes =
    athletes?.filter((a) => {
      const concat = [
        a.name,
        a.dateOfBirth ? format(new Date(a.dateOfBirth), "dd.MM.yyyy") : "",
      ]
        .filter(Boolean)
        .join("");
      return (
        !filter?.trim() || concat.toLowerCase().includes(filter.toLowerCase())
      );
    }) ?? [];
  const filteredAndSlicedAthletes = forceShowAll
    ? filteredAthletes
    : filteredAthletes.slice(0, MAX_DISPLAY_COUNT);

  return (
    <>
      <Lightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={lightboxUrl ?? ""}
        alt=""
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Foto</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Geburtsdatum</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredAthletes.length > filteredAndSlicedAthletes.length && (
            <TableRow>
              <TableCell
                colSpan={42}
                className="text-center align-middle text-muted-foreground md:p-2"
              >
                {filteredAndSlicedAthletes.length} von {filteredAthletes.length}{" "}
                Athleten {!!filter?.length ? "im Filter " : ""}werden angezeigt.{" "}
                <Button variant={"link"} onClick={() => setForceShowAll(true)}>
                  Alle anzeigen
                </Button>
              </TableCell>
            </TableRow>
          )}
          {filteredAndSlicedAthletes.map((athlete) => {
            return (
              <TableRow key={`athlete_${athlete.id}`}>
                <TableCell className="md:py-2">
                  <Avatar>
                    <AvatarImage
                      className="w-full h-full object-cover"
                      src={athlete?.passportPhotoGetUrl ?? undefined}
                      alt={`${athlete.name}'s profile picture`}
                      onClick={() => {
                        setLightboxUrl(athlete?.passportPhotoGetUrl);
                        setLightboxOpen(true);
                      }}
                    />
                    <AvatarFallback>
                      {(athlete.name ?? "")
                        .split(" ")
                        .slice(0, 2)
                        .filter(Boolean)
                        .map((part) => part.trim()[0])}
                    </AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell>
                  <div className="flex flex-row gap-2 items-center">
                    <Link
                      className="text-blue-500"
                      href={`athlete/${athlete.id}`}
                    >
                      {athlete.name}
                    </Link>
                    {athlete.archived && (
                      <span title="archived">
                        <Archive className="text-muted-foreground w-4" />
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {genderString(athlete.gender)}{" "}
                  {athlete.dateOfBirth
                    ? format(new Date(athlete.dateOfBirth), "dd.MM.yyyy")
                    : ""}
                </TableCell>
                <TableCell className="md:py-2">
                  <AthleteDropdownMenu athleteId={athlete.id}>
                    <IconButton
                      icon={MoreVertical}
                      title="Options"
                      variant={"outline"}
                      size={"xs"}
                    ></IconButton>
                  </AthleteDropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </>
  );
};
