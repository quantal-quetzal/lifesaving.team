import { authOptions } from "@/server/auth";
import { MembershipRole } from "@prisma/client";
import { getServerSession } from "next-auth";

export const getServerRole = async () => {
  const session = await getServerSession(authOptions);

  const ownerRoles: MembershipRole[] = [MembershipRole.OWNER];

  const adminRoles: MembershipRole[] = [
    MembershipRole.OWNER,
    MembershipRole.ADMIN,
  ];

  return {
    isOwner:
      session?.user.membership?.role &&
      ownerRoles.includes(session.user.membership.role),
    isAdmin:
      session?.user.membership?.role &&
      adminRoles.includes(session.user.membership.role),
    organizationId: session?.user.membership?.organizationId,
  };
};
