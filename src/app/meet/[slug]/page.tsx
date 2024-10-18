import { H1, H2, H4, H6 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import { Separator } from "@/client/components/ui/Separator";
import { getServerRole } from "@/client/utils/getServerRole";
import {
  isRegistrationOpen,
  requiredVolunteersCountText,
} from "@/client/utils/wettkampf";
import {
  parseWettkampfData,
  volunteerAnzahlSchema,
  wertungsklasseSchema,
} from "@/server/competitions/competitionSchema";
import { prisma } from "@/server/db";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { DoorOpen, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { VolunteerExampleCalculator } from "./VolunteerExampleCalculator";

const paramsSchema = z.object({
  slug: z.string(),
});

export const generateMetadata: (p: {
  params: unknown;
}) => Promise<Metadata> = async ({ params }) => {
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) return { title: "" };

  const uid = parsedParams.data.slug.split("-")[0];

  const meet = await prisma.hostedMeet.findUnique({
    where: { uid },
  });

  if (!meet) return { title: "" };

  const now = new Date();
  const { organizationId: orgMember } = await getServerRole();
  if (meet.startDate <= now || !meet.publishedAt || meet.publishedAt >= now) {
    if (!orgMember) return { title: "" };
  }

  const wettkampf = parseWettkampfData(meet.json);

  const title = `${wettkampf.name}`;
  return {
    title,
    openGraph: {
      title,
      description: "Registriere dich jetzt online für diese Veranstaltung.",
      images: "https://lifesaving.team/og/meet.png",
      locale: "de_DE",
      type: "website",
    },
  };
};

const Page = async ({ params }: { params: unknown }) => {
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) notFound();

  const uid = parsedParams.data.slug.split("-")[0];

  const meet = await prisma.hostedMeet.findUnique({
    where: { uid },
  });
  if (!meet) notFound();

  const now = new Date();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { organizationId: orgMember } = await getServerRole();
  let onlyVisibleForOrgMembers = false;
  if (meet.startDate <= now || !meet.publishedAt || meet.publishedAt >= now) {
    if (!orgMember) notFound();
    else onlyVisibleForOrgMembers = true;
  }

  const wettkampf = parseWettkampfData(meet.json);

  const fullAddress = [
    wettkampf.veranstaltungsort?.name,
    wettkampf.veranstaltungsort?.adressZeile1,
    wettkampf.veranstaltungsort?.adressZeile2,
    [wettkampf.veranstaltungsort?.plz, wettkampf.veranstaltungsort?.ort]
      .filter(Boolean)
      .join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${fullAddress}`;

  const jahrgaenge = (v: z.infer<typeof wertungsklasseSchema>) => {
    let jahrgaenge;
    if (v.juengsterGeburtsjahrgang && v.aeltesterGeburtsjahrgang) {
      jahrgaenge = `${v.juengsterGeburtsjahrgang} bis ${v.aeltesterGeburtsjahrgang}`;
    } else if (v.juengsterGeburtsjahrgang) {
      jahrgaenge = `ab ${v.juengsterGeburtsjahrgang}`;
    } else if (v.aeltesterGeburtsjahrgang) {
      jahrgaenge = `bis ${v.aeltesterGeburtsjahrgang}`;
    }
    return jahrgaenge;
  };

  const anzahlStarts = (v: z.infer<typeof wertungsklasseSchema>) => {
    let starts;
    if (v.anzahlStarts?.min && v.anzahlStarts?.max) {
      if (v.anzahlStarts.min === v.anzahlStarts.max) {
        starts = `${v.anzahlStarts.min} Starts`; // min and max are equal
      } else if (v.anzahlStarts.min === 1) {
        starts = `höchstens ${v.anzahlStarts.max} Starts`;
      } else {
        starts = `${v.anzahlStarts.min} bis ${v.anzahlStarts.max} Starts`;
      }
    } else if (v.anzahlStarts?.min) {
      starts = `mindestens ${v.anzahlStarts.min} Starts`;
    } else if (v.anzahlStarts?.max) {
      starts = `höchstens ${v.anzahlStarts.max} Starts`;
    }
    return starts;
  };

  const formUndAnzahlGewerteteStarts = (
    v: z.infer<typeof wertungsklasseSchema>,
  ) => {
    let result;
    if (v.form === "Mehrkampf") {
      if (v.anzahlGewerteteStartsImMehrkampf) {
        result = `Mehrkampf mit ${v.anzahlGewerteteStartsImMehrkampf} gewerteten Starts`;
      } else {
        result = "Mehrkampf ohne festgelegte Anzahl gewerteter Starts";
      }
    } else if (v.form === "Disziplinenwertung") {
      result = "Disziplinenwertung";
    } else {
      result = "andere Form";
    }

    return result;
  };

  return (
    <div className="w-full">
      {onlyVisibleForOrgMembers && (
        <div className="flex justify-center bg-yellow-200 p-2">
          <div className="max-w-3xl w-full">
            <p>Der Wettkampf ist nicht öffentlich sichtbar und aufrufbar.</p>
          </div>
        </div>
      )}

      <div className="flex w-full justify-center p-4">
        <div className="max-w-3xl w-full mb-40">
          <H1 className="mb-4">{wettkampf.name}</H1>
          <H2 className="!font-normal mb-4">
            {format(wettkampf.startDatum, "eeee, dd.MM.yyyy", { locale: de })}{" "}
            in{" "}
            {[
              wettkampf.veranstaltungsort?.plz,
              wettkampf.veranstaltungsort?.ort,
            ]
              .filter(Boolean)
              .join(" ")}
          </H2>
          <div className="flex flex-col gap-8">
            <p className="whitespace-pre-wrap leading-relaxed my-4">
              {wettkampf.info}
            </p>

            <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
              {!isEmptyObject(wettkampf.veranstalter) && (
                <div className="">
                  <H4>Veranstalter</H4>
                  <p className="whitespace-pre-wrap">
                    {[
                      wettkampf.veranstalter.name,
                      wettkampf.veranstalter.ansprechpartner?.name,
                      wettkampf.veranstalter.ansprechpartner?.email,
                      wettkampf.veranstalter.ansprechpartner?.tel,
                    ]
                      .filter(Boolean)
                      .join("\n")}
                  </p>
                </div>
              )}
              {!isEmptyObject(wettkampf.ausrichter) && (
                <div className="">
                  <H4>Ausrichter</H4>
                  <p className="whitespace-pre-wrap">
                    {[
                      wettkampf.ausrichter.name,
                      wettkampf.ausrichter.ansprechpartner?.name,
                      wettkampf.ausrichter.ansprechpartner?.email,
                      wettkampf.ausrichter.ansprechpartner?.tel,
                    ]
                      .filter(Boolean)
                      .join("\n")}
                  </p>
                </div>
              )}
              {!isEmptyObject(wettkampf.veranstaltungsort) && (
                <div className="">
                  <H4>Veranstaltungsort</H4>
                  <p className="whitespace-pre-wrap">
                    {[
                      wettkampf.veranstaltungsort.name,
                      wettkampf.veranstaltungsort.adressZeile1,
                      wettkampf.veranstaltungsort.adressZeile2,
                      wettkampf.veranstaltungsort.plz +
                        " " +
                        wettkampf.veranstaltungsort.ort,
                    ]
                      .filter(Boolean)
                      .join("\n")}
                  </p>
                  <a
                    href={googleMapsLink}
                    target="_blank"
                    className="align-middle text-blue-500"
                  >
                    <Button
                      variant={"outline"}
                      size={"xs"}
                      className="flex gap-1 mt-1"
                    >
                      Google Maps <ExternalLink className="w-3 h-3 inline" />
                    </Button>
                  </a>
                </div>
              )}
              <div className="">
                <H4>Info</H4>
                <p className="whitespace-pre-wrap">
                  {[
                    wettkampf.meldung?.meldeschluss &&
                      "Meldeschluss: " +
                        format(
                          wettkampf.meldung?.meldeschluss,
                          "eee, dd.MM.yyyy",
                          {
                            locale: de,
                          },
                        ),
                    "Datum: " +
                      format(wettkampf.startDatum, "eee, dd.MM.yyyy", {
                        locale: de,
                      }),
                    !!wettkampf.endeDatum &&
                      wettkampf.startDatum.toISOString().slice(0, 10) !==
                        wettkampf.endeDatum.toISOString().slice(0, 10) &&
                      "bis " +
                        format(wettkampf.endeDatum, "eee, dd.MM.yyyy", {
                          locale: de,
                        }),
                    wettkampf.typ &&
                      "Einzel- oder Staffelwettkampf: " + wettkampf.typ,
                    wettkampf.bahnlaenge &&
                      "Bahnenlänge: " + wettkampf.bahnlaenge,
                    wettkampf.zeitmessung &&
                      "Zeitmessung: " + wettkampf.zeitmessung,
                  ]
                    .filter(Boolean)
                    .join("\n")}
                </p>
              </div>
            </div>
            <Separator />
            {!isEmptyObject(wettkampf.abschnitte) && (
              <div>
                <H4>
                  {(!wettkampf.abschnitte.abschnitte ||
                    wettkampf.abschnitte.abschnitte?.length) === 1
                    ? "Zeitplan"
                    : "Abschnitte"}
                </H4>
                {wettkampf.abschnitte.info && (
                  <p>{wettkampf.abschnitte.info}</p>
                )}
                {wettkampf.abschnitte.abschnitte?.map((abschnitt, i) => (
                  <div key={`abschnitt-${i}`} className="grid grid-cols-2 mt-4">
                    <span className="col-span-1 font-semibold">Einlass:</span>
                    <span className="col-span-1 text-end md:text-start">
                      {formatTime(abschnitt.einlass)}
                    </span>
                    <span className="col-span-1 font-semibold">
                      Kampfrichterbesprechung:
                    </span>
                    <span className="col-span-1 text-end md:text-start">
                      {formatTime(abschnitt.kampfrichterbesprechung)}
                    </span>
                    <span className="col-span-1 font-semibold">
                      Teammanagerbesprechung:
                    </span>
                    <span className="col-span-1 text-end md:text-start">
                      {formatTime(abschnitt.teammanagerbesprechung)}
                    </span>
                    <span className="col-span-1 font-semibold">
                      Erster Start:
                    </span>
                    <span className="col-span-1 text-end md:text-start">
                      {formatTime(abschnitt.beginn)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Separator />
            {!isEmptyObject(wettkampf.teilnahmegebuehr) && (
              <div>
                <H4>Gebühren</H4>
                <div className="space-y-2">
                  {wettkampf.teilnahmegebuehr.info && (
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {wettkampf.teilnahmegebuehr.info}
                    </p>
                  )}
                  <div>
                    <span className="font-semibold">Gebühren: </span>
                    {`${wettkampf.teilnahmegebuehr.gebuehr.toLocaleString("de-DE", { minimumFractionDigits: 2 })} € `}
                    {wettkampf.teilnahmegebuehr.typ === "gebuehrProTeilnehmer"
                      ? "pro Teilnehmer"
                      : "pro Start"}
                  </div>
                  {!!wettkampf.teilnahmegebuehr.grundgebuehr && (
                    <div>
                      <span className="font-semibold">Grundgebühr: </span>
                      {wettkampf.teilnahmegebuehr.grundgebuehr
                        ? `${wettkampf.teilnahmegebuehr.grundgebuehr.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`
                        : "keine"}
                    </div>
                  )}
                  {!!wettkampf.teilnahmegebuehr.maxTeilnahmegebuehr && (
                    <div>
                      <span className="font-semibold">
                        Maximale Teilnahmegebühr:{" "}
                      </span>
                      {`${wettkampf.teilnahmegebuehr.maxTeilnahmegebuehr.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`}
                    </div>
                  )}
                </div>
              </div>
            )}

            <Separator />
            {!isEmptyObject(wettkampf.volunteers) && (
              <div>
                <H4>Helfer/Kampfrichter</H4>
                <div className="space-y-2">
                  {wettkampf.volunteers.info && (
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {wettkampf.volunteers.info}
                    </p>
                  )}
                  {requiredVolunteersCountText({
                    volunteers: wettkampf.volunteers,
                    teilnehmer:
                      wettkampf.typ === "Einzel" ? "Starter" : "Staffeln",
                  }).map((r) => (
                    <p>
                      <span className="font-semibold">
                        {mapVolunteerQualification[r.qualification]}
                        {": "}
                      </span>
                      {r.text}
                    </p>
                  ))}
                  <div className="pt-8">
                    <VolunteerExampleCalculator
                      volunteers={wettkampf.volunteers}
                      teilnehmer={
                        wettkampf.typ === "Einzel" ? "Starter" : "Staffeln"
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            <Separator />
            {!isEmptyObject(wettkampf.wertungsklassen) && (
              <div>
                <H4>Altersklassen</H4>
                {wettkampf.wertungsklassen.info && (
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {wettkampf.wertungsklassen.info}
                  </p>
                )}
                <div className="mt-4">
                  {wettkampf.wertungsklassen.wertungsklassen
                    ?.sort((a, b) =>
                      a.name.localeCompare(b.name, undefined, {
                        numeric: true,
                      }),
                    )
                    ?.map((klasse) => (
                      <div
                        className="flex flex-col mt-2"
                        key={`${klasse.name}_${klasse.geschlechtergetrennt}`}
                      >
                        <div>
                          <H6 className="inline">
                            {klasse.name} {klasse.geschlechtergetrennt}
                          </H6>
                          <p className="inline"> ({jahrgaenge(klasse)})</p>
                        </div>
                        <span className="text-sm">
                          {[
                            formUndAnzahlGewerteteStarts(klasse),
                            anzahlStarts(klasse),
                          ]
                            .filter(Boolean)
                            .join("; ")}
                        </span>
                        <ul>
                          {klasse.disziplinen.map((d) => {
                            const disziplin = wettkampf.disziplinen?.find(
                              (e) => e.id === d.disziplinId,
                            );
                            if (!disziplin) return null;
                            return (
                              <li
                                key={d.disziplinId}
                                className="list-disc ml-6 pl-2"
                              >
                                <span>{disziplin.name}</span>
                                <br />
                                {!!disziplin.beschreibung && (
                                  <span className="text-muted-foreground text-sm">
                                    {disziplin.beschreibung}
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="fixed bottom-0 flex w-full justify-center p-4 bg-white border-t shadow-2xl shadow-slate-600">
        <div className="max-w-3xl w-full">
          <div className="">
            {isRegistrationOpen({ meet, wettkampf }) && (
              <div className="flex flex-col gap-2">
                <div className="flex gap-2 justify-between items-center">
                  <H1 className="!text-sm truncate">{wettkampf.name}</H1>
                  <div className="flex gap-2 items-center">
                    <Link href={`./${parsedParams.data.slug}/register`}>
                      <Button title="anmelden">
                        <span className="hidden sm:contents text-nowrap">
                          <DoorOpen className="h-4 w-4 mr-2" />
                          Jetzt anmelden
                        </span>
                        <span className="contents sm:hidden text-nowrap">
                          <DoorOpen className="h-4 w-4 mr-2" />
                          Anmelden
                        </span>
                      </Button>
                    </Link>
                    {/* <MeetDropdown>
                      <Button
                        title="mehr"
                        variant={"outline"}
                        className="px-2.5"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </MeetDropdown> */}
                  </div>
                </div>
                <span className="w-full text-right text-sm">
                  {`Meldung möglich bis ${format(wettkampf.meldung?.meldeschluss!, "eee, dd.MM.yyyy", { locale: de })}`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function isEmptyObject(obj: any): obj is null | undefined {
  if (obj == null) return true; // Handles null and undefined
  if (typeof obj !== "object") return !obj; // For non-objects, return true if falsy
  if (Array.isArray(obj)) return obj.length === 0; // Check if array is empty

  return Object.values(obj).every((value) => isEmptyObject(value)); // Recursively check nested objects
}

const formatTime = (value: number | null | undefined): string => {
  if (!value) return "";

  // Extract hours and minutes using integer division and modulus
  const hours = Math.floor(value / 100); // Integer division for hours (e.g., 930 -> 9)
  const minutes = value % 100; // Modulus for minutes (e.g., 930 -> 30)

  // Format as 'hh:mm', ensuring two digits for both hours and minutes
  return `${hours}:${minutes.toString().padStart(2, "0")} Uhr`;
};

const mapVolunteerQualification: Record<
  z.infer<typeof volunteerAnzahlSchema>["qualifikation"],
  string
> = {
  helfer: "Helfer",
  kampfrichter_beliebig: "Kampfrichter beliebig",
  kampfrichter_f1: "Kampfrichter F1",
  kampfrichter_e1: "Kampfrichter E1",
  kampfrichter_d1: "Kampfrichter D1",
  kampfrichter_e3: "Kampfrichter E3",
  kampfrichter_d3: "Kampfrichter D3",
};

export default Page;
