import { getServerRole } from "@/client/utils/getServerRole";
import { parseWettkampfData } from "@/server/competitions/competitionSchema";
import { prisma } from "@/server/db";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ClientRegistrierungPage } from "./page.client";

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

  const title = `${wettkampf.name} - Registrierung`;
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

  return (
    <>
      <div className="w-full">
        {onlyVisibleForOrgMembers && (
          <div className="flex justify-center bg-yellow-200 p-2">
            <div className="max-w-4xl w-full">
              <p>Der Wettkampf ist nicht öffentlich sichtbar und aufrufbar.</p>
            </div>
          </div>
        )}
      </div>
      <ClientRegistrierungPage wettkampf={wettkampf} />
    </>
  );
};

export default Page;
