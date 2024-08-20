import { H1 } from "@/client/components/typography/Typography";
import { getServerRole } from "@/client/utils/getServerRole";
import { parseWettkampfData } from "@/server/competitions/competitionSchema";
import { prisma } from "@/server/db";
import type { Metadata } from "next";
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

  const meet = await prisma.hostedMeet.findUnique({
    where: { slug: parsedParams.data.slug },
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

  const meet = await prisma.hostedMeet.findUnique({
    where: { slug: parsedParams.data.slug },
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
          <H1>{wettkampf.name}</H1>
        </div>
      </div>
    </div>
  );
};

export default Page;
