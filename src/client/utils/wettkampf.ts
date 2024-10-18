import {
  volunteerAnzahlSchema,
  type Wettkampf,
} from "@/server/competitions/competitionSchema";
import { type HostedMeet } from "@prisma/client";
import { z } from "zod";

export const requiredVolunteersCount = ({
  volunteers,
  anzahlTeilnehmer,
}: {
  volunteers: Wettkampf["volunteers"];
  anzahlTeilnehmer: number;
}) => {
  const response: {
    qualification: z.infer<typeof volunteerAnzahlSchema>["qualifikation"];
    requiredVolunteersCount: number;
  }[] = [];

  for (const req of volunteers?.anzahl ?? []) {
    const calc =
      req.grundanzahl_pauschal +
      (!!req.zusaetzlichJeAnzahlTeilnehmer
        ? Math.ceil(anzahlTeilnehmer / req.zusaetzlichJeAnzahlTeilnehmer)
        : 0);
    response.push({
      qualification: req.qualifikation,
      requiredVolunteersCount: Math.max(
        calc,
        req.min ?? Number.MIN_SAFE_INTEGER,
      ),
    });
  }

  return response;
};

export const requiredVolunteersCountText = ({
  volunteers,
  teilnehmer,
}: {
  volunteers: Wettkampf["volunteers"];
  teilnehmer: "Starter" | "Staffeln";
}) => {
  const response: {
    qualification: z.infer<typeof volunteerAnzahlSchema>["qualifikation"];
    text: string;
  }[] = [];

  for (const req of volunteers?.anzahl ?? []) {
    let finalText = "";

    if (req.grundanzahl_pauschal) {
      finalText = `pauschal ${req.grundanzahl_pauschal}x`;
    }

    if (req.zusaetzlichJeAnzahlTeilnehmer) {
      finalText += `${finalText ? ", dazu " : ""}1x je ${req.zusaetzlichJeAnzahlTeilnehmer} angefangene ${teilnehmer}`;
    }

    if (req.min !== null && req.min !== undefined) {
      finalText += `${finalText ? ", aber mindestens " : "mindestens "} ${req.min}x`;
    }

    // Falls alle Werte fehlen, setzen wir eine Default-Antwort
    if (!finalText) {
      finalText = `keine`;
    }

    response.push({
      qualification: req.qualifikation,
      text: finalText,
    });
  }

  return response;
};

export const isRegistrationOpen = ({
  now,
  meet,
  wettkampf,
}: {
  now?: Date;
  meet: HostedMeet;
  wettkampf: Wettkampf;
}) => {
  const _now = now ?? new Date();
  const today = new Date(_now);
  today.setHours(0, 0, 0, 0);

  return (
    !!meet.registrationOpenAt &&
    meet.registrationOpenAt < _now &&
    !!wettkampf.meldung?.meldeschluss &&
    today <= wettkampf.meldung.meldeschluss
  );
};
