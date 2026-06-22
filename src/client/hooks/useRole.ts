import { MembershipRole } from "@/generated/prisma/enums";
import { useSession } from "next-auth/react";

export const useRole = () => {
  const { data: session } = useSession();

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
  };
};
