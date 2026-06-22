import { env } from "@/env.mjs";
import { MembershipRole } from "@/generated/prisma/enums";
import { prisma } from "@/server/db";
import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth, { type DefaultSession, type Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Nodemailer from "next-auth/providers/nodemailer";
import { createTransport } from "nodemailer";
import { signInHtml } from "./server/mail/templates/signIn";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      membership?: {
        role: MembershipRole;
        organizationId: string;
        organization: { id: string; isPersonal: boolean };
      };
    } & DefaultSession["user"];
  }
}

type TokenWithUser = JWT & {
  user: Session["user"];
};

export const { auth, handlers, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  secret: env.NEXTAUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  callbacks: {
    jwt: async ({ token }) => {
      const userId = token.sub;
      const activeMembership = await prisma.membership.findFirst({
        where: {
          user: { id: userId },
          organization: { activeUsers: { some: { id: userId } } },
        },
        include: {
          organization: { select: { id: true, isPersonal: true } },
        },
      });
      const user: Session["user"] = {
        id: userId!,
        email: token.email,
        image: token.picture,
        name: token.name,
        membership: activeMembership ?? undefined,
      };

      return { ...token, user } satisfies TokenWithUser;
    },
    session: async ({ token, session }) => {
      const { user } = token as TokenWithUser;

      return {
        expires: session.expires,
        user,
      } satisfies Session;
    },
  },
  events: {
    createUser: async ({ user }) => {
      if (!user.id) {
        throw new Error("Auth.js created a user without an id");
      }

      const org = await prisma.organization.findFirst({
        where: { members: { some: { userId: user.id } } },
      });
      if (!org) {
        await prisma.organization.create({
          data: {
            name: user.name ?? user.email ?? "Personal Organization",
            isPersonal: true,
            activeUsers: { connect: { id: user.id } },
            members: {
              create: {
                userId: user.id,
                role: MembershipRole.OWNER,
              },
            },
            dlrgGliederung: {
              create: {
                landesverband: "",
                bezirk: "",
                name: "",
              },
            },
          },
        });
      }
    },
  },
  providers: [
    GitHub({
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    }),
    Google({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    }),
    Nodemailer({
      server: {
        host: env.EMAIL_SERVER_HOST,
        port: Number(env.EMAIL_SERVER_PORT),
        secure: false,
        auth: {
          user: env.EMAIL_SERVER_USER,
          pass: env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: '"Livesaving Team App" <app@lifesaving.team>',
      sendVerificationRequest: async ({ identifier, url, provider }) => {
        const transporter = createTransport(provider.server);
        const html = signInHtml({ link: url });
        await transporter.sendMail({
          to: identifier,
          from: provider.from,
          subject: "Sign in to Lifesaving Team",
          html,
        });
      },
    }),
  ],
  pages: {
    signIn: "/auth/signIn",
    signOut: "/auth/signIn?logout=1",
    verifyRequest: "/auth/verifyRequest",
    error: "/auth/error",
  },
});
