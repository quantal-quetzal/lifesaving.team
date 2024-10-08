import { H1, H2 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/Card";
import { getServerRole } from "@/client/utils/getServerRole";
import { parseWettkampfData } from "@/server/competitions/competitionSchema";
import { prisma } from "@/server/db";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { DoorOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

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
      description: "Registriere dich jetzt online für die Veranstaltung.",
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
  const { organizationId: orgMember } = await getServerRole();
  let onlyVisibleForOrgMembers = false;
  if (meet.startDate <= now || !meet.publishedAt || meet.publishedAt >= now) {
    if (!orgMember) notFound();
    else onlyVisibleForOrgMembers = true;
  }

  const wettkampf = parseWettkampfData(meet.json);

  return (
    <div className="w-full">
      {onlyVisibleForOrgMembers && (
        <div className="flex justify-center bg-yellow-200 p-2">
          <div className="max-w-2xl w-full">
            <p>Der Wettkampf ist nicht öffentlich sichtbar und aufrufbar.</p>
          </div>
        </div>
      )}

      <div className="flex w-full justify-center p-4">
        <div className="max-w-2xl w-full">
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
          <div className="flex flex-col gap-4">
            {
              <div className="w-full -m-4 p-4 pb-10 box-content">
                <Link href={`./${parsedParams.data.slug}/register`}>
                  {" "}
                  <Button>
                    <DoorOpen className="mr-2 h-4 w-4" /> Jetzt zum Wettkampf
                    anmelden.
                  </Button>
                </Link>
              </div>
            }
            <p className="whitespace-pre-wrap leading-relaxed my-4">
              {wettkampf.info}
            </p>
            {!isEmptyObject(wettkampf.ausrichter) && (
              <Card>
                <CardHeader>
                  <CardTitle>Ausrichter</CardTitle>
                </CardHeader>
                <CardContent>
                  {[
                    wettkampf.ausrichter.name,
                    wettkampf.ausrichter.ansprechpartner.name,
                    wettkampf.ausrichter.ansprechpartner.email,
                    wettkampf.ausrichter.ansprechpartner.tel,
                  ]
                    .filter(Boolean)
                    .map((part) => (
                      <p>{part}</p>
                    ))}
                </CardContent>
              </Card>
            )}
            {!isEmptyObject(wettkampf.veranstalter) && (
              <Card>
                <CardHeader>
                  <CardTitle>Veranstalter</CardTitle>
                </CardHeader>
                <CardContent>
                  {[
                    wettkampf.veranstalter.name,
                    wettkampf.veranstalter.ansprechpartner.name,
                    wettkampf.veranstalter.ansprechpartner.email,
                    wettkampf.veranstalter.ansprechpartner.tel,
                  ]
                    .filter(Boolean)
                    .map((part) => (
                      <p>{part}</p>
                    ))}
                </CardContent>
              </Card>
            )}
            {!isEmptyObject(wettkampf.veranstaltungsort) && (
              <Card>
                <CardHeader>
                  <CardTitle>Veranstaltungsort</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{wettkampf.veranstaltungsort.name}</p>
                  <p>{wettkampf.veranstaltungsort.adressZeile1}</p>
                  <p>{wettkampf.veranstaltungsort.adressZeile2}</p>
                  <p>
                    {wettkampf.veranstaltungsort.plz}{" "}
                    {wettkampf.veranstaltungsort.ort}
                  </p>
                </CardContent>
              </Card>
            )}

            {wettkampf.disziplinen && (
              <Card>
                <CardHeader>
                  <CardTitle>Disziplinen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {wettkampf.disziplinen.map((disziplin) => (
                    <div key={disziplin.id} className="space-y-1">
                      <p>{disziplin.name}</p>
                      <p>{disziplin.beschreibung}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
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

export default Page;
