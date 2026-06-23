import { cn } from "@/client/utils/cn";
import { RouterOutputs, api } from "@/utils/api";
import { format } from "date-fns";
import {
  BookUser,
  Cake,
  Camera,
  HeartPulse,
  LogIn,
  MoreVertical,
  ShieldCheck,
  UserRoundPen,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AthleteDropdownMenu } from "../athletes/AthleteDropdownMenu";
import { genderString } from "../athletes/AthletesList";
import { Lightbox } from "../general/Lightbox";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/Avatar";
import { IconButton } from "../ui/Button";
import { Checkbox } from "../ui/Checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";

export const SquadAthletesList = ({
  squadId,
  selected,
  onSelectedChange,
}: {
  squadId: string;
  selected: string[];
  onSelectedChange: (athleteIds: string[]) => void;
}) => {
  const { data: squad } = api.competition.getCompetitionSquadById.useQuery({
    id: squadId,
  });

  const [athletesSorted, setAthletesSorted] = useState<
    RouterOutputs["competition"]["getCompetitionSquadById"]["athletes"]
  >([]);
  useEffect(() => {
    if (squad) {
      const sortedAthletes = [...squad.athletes].sort((a, b) =>
        a.name.localeCompare(b.name),
      );
      setAthletesSorted(sortedAthletes);
    }
  }, [squad]);
  useEffect(() => {
    if (!squad) return;

    const availableAthleteIds = new Set(
      squad.athletes.map((athlete) => athlete.id),
    );
    const availableSelection = selected.filter((athleteId) =>
      availableAthleteIds.has(athleteId),
    );
    if (availableSelection.length !== selected.length) {
      onSelectedChange(availableSelection);
    }
  }, [onSelectedChange, selected, squad]);

  const allSelected =
    !!squad?.athletes.length &&
    squad.athletes.every((athlete) => selected.includes(athlete.id));
  const setAllSelected = () => {
    if (allSelected) onSelectedChange([]);
    else onSelectedChange(squad?.athletes?.map((athlete) => athlete.id) ?? []);
  };

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>();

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
            <TableHead>
              <div className="flex justify-center items-center h-full">
                <Checkbox
                  onClick={(e) => {
                    e.stopPropagation();
                    setAllSelected();
                  }}
                  checked={allSelected}
                  className=""
                />
              </div>
            </TableHead>
            <TableHead className="hidden md:table-cell">Foto</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="hidden md:table-cell">Geburtsdatum</TableHead>
            <TableHead>Unterlagen</TableHead>
            <TableHead>Unterschriften</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {athletesSorted.map((athlete) => {
            return (
              <TableRow key={`athlete_${athlete.id}`}>
                <TableCell className="w-[20px] ">
                  <div className="flex justify-center items-center h-full">
                    <Checkbox
                      checked={selected.includes(athlete.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          onSelectedChange([...selected, athlete.id]);
                        } else {
                          onSelectedChange(
                            [...selected].filter((s) => s !== athlete.id),
                          );
                        }
                      }}
                      className=""
                    />
                  </div>
                </TableCell>
                <TableCell className="md:py-2 hidden md:table-cell">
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
                      href={`/athlete/${athlete.id}`}
                    >
                      {athlete.name}
                    </Link>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {genderString(athlete.gender)}{" "}
                  {athlete.dateOfBirth
                    ? format(new Date(athlete.dateOfBirth), "dd.MM.yyyy")
                    : ""}
                </TableCell>
                <TableCell>
                  <div className="text-muted-foreground flex flex-row">
                    <span title="Eintrittsdatum gesetzt">
                      <LogIn
                        className={cn(
                          "w-5 h-5",
                          !!athlete.orgEntryDate && "text-green-500",
                        )}
                      />
                    </span>
                    <span title="Adresse vollständig">
                      <BookUser
                        className={cn(
                          "w-5 h-5",
                          !!athlete.address?.addressLine1 &&
                            !!athlete.address?.zipCode &&
                            !!athlete.address?.city &&
                            "text-green-500",
                        )}
                      />
                    </span>
                    <span title="Geburtsdatum gesetzt">
                      <Cake
                        className={cn(
                          "w-5 h-5",
                          !!athlete.dateOfBirth && "text-green-500",
                        )}
                      />
                    </span>
                    <span title="Foto vorhanden">
                      <Camera
                        className={cn(
                          "w-5 h-5",
                          !!athlete.passportPhotoKey && "text-green-500",
                        )}
                      />
                    </span>
                    <span title="Benötigtes Abzeichen vorhanden">
                      <ShieldCheck
                        className={cn(
                          "w-5 h-5",
                          !!athlete.validRequiredCertificate &&
                            "text-green-500",
                        )}
                      />
                    </span>
                    <span title="Gültige Selbsterklärung">
                      <HeartPulse
                        className={cn(
                          "w-5 h-5",
                          !!athlete.validHealthCertificate && "text-green-500",
                        )}
                      />
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-muted-foreground flex flex-row gap-1">
                    <span title="Unterschrift Athlet:in">
                      <UserRoundPen
                        className={cn(
                          "h-5 w-5",
                          athlete.athleteSigned && "text-green-500",
                        )}
                      />
                    </span>
                    <span
                      title={
                        athlete.requiresGuardian
                          ? "Unterschrift Elternteil"
                          : "Unterschrift Elternteil nicht erforderlich"
                      }
                    >
                      <UsersRound
                        className={cn(
                          "h-5 w-5",
                          athlete.guardianSigned && "text-green-500",
                          !athlete.requiresGuardian && "opacity-30",
                        )}
                      />
                    </span>
                  </div>
                </TableCell>
                <TableCell className="md:py-2">
                  <AthleteDropdownMenu athleteId={athlete.id} squadId={squadId}>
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
