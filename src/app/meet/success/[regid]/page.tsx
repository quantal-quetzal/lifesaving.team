import { H1, H2 } from "@/client/components/typography/Typography";
import { parseWettkampfData } from "@/server/competitions/competitionSchema";
import { parseRegistrierung } from "@/server/competitions/registrationSchema";
import { prisma } from "@/server/db";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";

const paramsSchema = z.object({
  regid: z.string(),
});

export const generateMetadata: (p: {
  params: unknown;
}) => Promise<Metadata> = async ({ params }) => {
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) return { title: "" };

  const regid = parsedParams.data.regid;

  const reg = await prisma.hostedMeetRegistration.findUnique({
    where: { id: regid },
    include: { meet: true },
  });

  if (!reg) return { title: "" };

  const wettkampf = parseWettkampfData(reg.meet.json);

  const title = `${wettkampf.name} - Erfolgreich Registriert`;
  return {
    title,
    openGraph: {
      title,
      description: "Erfolgreich Registriert",
      images: "https://lifesaving.team/og/meet.png",
      locale: "de_DE",
      type: "website",
    },
  };
};

const Page = async ({ params }: { params: unknown }) => {
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) return { title: "" };

  const regid = parsedParams.data.regid;

  const reg = await prisma.hostedMeetRegistration.findUnique({
    where: { id: regid },
    include: { meet: true },
  });

  if (!reg) notFound();

  const registrierung = parseRegistrierung(reg.json);

  const wettkampf = parseWettkampfData(reg.meet.json);

  return (
    <>
      <div className="w-full">
        <div className="flex justify-center p-2">
          <div className="max-w-4xl w-full mb-32 md:mb-40">
            <H1 className="mb-4">{wettkampf.name}</H1>
            <H2 className="!font-normal mb-4">
              Vielen Dank für deine Anmeldung.
            </H2>
            <div className="flex flex-col gap-4">
              <p>{`Eine Eingangsbestätigung wurde an die von dir angegebene Adresse (${registrierung.email}) versandt.`}</p>
              <p className="text-pretty">
                Solltest du keine Bestätigung bekommen oder noch Anmerkungen
                oder Fragen zum Wettkampf haben, wende dich an&nbsp;
                <a
                  className="underline"
                  href={`mailto:${wettkampf.meldung?.email}`}
                >
                  {wettkampf.meldung?.email}
                </a>
                .
              </p>
              <p>Du kannst diesen Tab jetzt schließen.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Page;
