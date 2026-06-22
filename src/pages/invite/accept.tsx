import { H6 } from "@/client/components/typography/Typography";
import { prisma } from "@/server/db";
import { MembershipRole } from "@/generated/prisma/enums";
import { GetServerSideProps } from "next";
import { getSession } from "next-auth/react";
import { destroyCookie, parseCookies } from "nookies";

export default function AcceptInvitePage() {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-muted">
      <H6>You are being redirected...</H6>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);
  const cookies = parseCookies(context);

  // If the user is authenticated and there's an invite token
  if (session && cookies.invite) {
    const inviteToken = cookies.invite;

    // Delete expired invitations first
    await prisma.invitation.deleteMany({
      where: { expiredAt: { lt: new Date() } },
    });

    // Find an invitation by its token
    const invitation = await prisma.invitation.findUnique({
      where: { token: inviteToken },
    });

    if (invitation) {
      const existingMembership = await prisma.membership.findFirst({
        where: {
          organizationId: invitation.organizationId,
          userId: session.user.id,
        },
      });

      if (!existingMembership) {
        await prisma.membership.create({
          data: {
            user: { connect: { id: session.user.id } },
            organization: { connect: { id: invitation.organizationId } },
            role: MembershipRole.COACH,
          },
        });
      }

      await prisma.user.update({
        where: { id: session.user.id },
        data: { activeOrganizationId: invitation.organizationId },
      });
    } else {
      return { notFound: true };
    }

    // Clear the invite cookie
    destroyCookie(context, "invite");

    // Redirect the user to their dashboard
    return {
      redirect: {
        destination: "/dashboard",
        permanent: false,
      },
    };
  } else {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }
};
