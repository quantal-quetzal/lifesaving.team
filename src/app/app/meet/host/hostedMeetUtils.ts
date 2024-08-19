import { getServerRole } from "@/client/utils/getServerRole";
import {
  parseWettkampfData,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import { prisma } from "@/server/db";
import { HostedMeet } from "@prisma/client";

export type ParsedHostedMeet = {
  id: string;
  wettkampf: Wettkampf;
};

const parseAndMapMeet = (m: HostedMeet): ParsedHostedMeet => ({
  id: m.id,
  wettkampf: parseWettkampfData(m.json),
});

export const getSafeHostedMeets = async () => {
  const { isOwner, organizationId } = await getServerRole();
  if (!isOwner) return null;

  const hostedMeetsFromDatabase = await prisma.hostedMeet.findMany({
    where: { organizationId },
  });
  const hostedMeets = hostedMeetsFromDatabase.map(parseAndMapMeet);
  return hostedMeets;
};

export const getSafeHostedMeetById = async (hostedMeetId: string) => {
  const { isOwner, organizationId } = await getServerRole();
  if (!isOwner) return null;

  const hostedMeetFromDatabase = await prisma.hostedMeet.findUnique({
    where: { organizationId, id: hostedMeetId },
  });
  if (!hostedMeetFromDatabase) return null;

  const hostedMeet = parseAndMapMeet(hostedMeetFromDatabase);
  return hostedMeet;
};
