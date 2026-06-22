import { env } from "@/env.mjs";
import { prisma } from "@/server/db";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { MembershipRole } from "@/generated/prisma/enums";
import { type GetServerSidePropsContext } from "next";
import {
  Session,
  getServerSession,
  type DefaultSession,
  type NextAuthOptions,
} from "next-auth";
import { JWT } from "next-auth/jwt";
import EmailProvider from "next-auth/providers/email";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import nodemailer from "nodemailer";
import { signInHtml } from "./mail/templates/signIn";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */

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

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authOptions: NextAuthOptions = {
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
        membership: activeMembership!,
      };

      const newToken: TokenWithUser = { ...token, user };
      return newToken;
    },
    session: async ({ token, session }) => {
      const { user } = token as TokenWithUser;

      const newSession: Session = {
        expires: session.expires,
        user,
      };
      return newSession;
    },
  },
  events: {
    createUser: async ({ user }) => {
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
  adapter: PrismaAdapter(prisma),
  providers: [
    // FIXME: GitHub returns a field on Account called refresh_token_expires_in which is a number. See their docs. Remember to add this field to your database schema, in case if you are using an Adapter.
    GithubProvider({
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    }),
    GoogleProvider({
      clientId: env.GOOGLE_CLIENT_ID, // Replace these with your actual Google Client ID and Secret
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    }),
    EmailProvider({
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
        const transporter = nodemailer.createTransport(provider.server);
        const html = signInHtml({ link: url });
        await transporter.sendMail({
          to: identifier,
          from: provider.from,
          subject: "Sign in to Lifesaving Team",
          html,
        });
      },
    }),
    /**
     * ...add more providers here.
     *
     * Most other providers require a bit more work than the Discord provider. For example, the
     * GitHub provider requires you to add the `refresh_token_expires_in` field to the Account
     * model. Refer to the NextAuth.js docs for the provider you want to use. Example:
     *
     * @see https://next-auth.js.org/providers/github
     */
  ],
  pages: {
    signIn: "/auth/signIn",
    signOut: "/auth/signIn?logout=1",
    verifyRequest: "/auth/verifyRequest",
    error: "/auth/error",
  },
};

/**
 * Wrapper for `getServerSession` so that you don't need to import the `authOptions` in every file.
 *
 * @see https://next-auth.js.org/configuration/nextjs
 */
export const getServerAuthSession = (ctx: {
  req: GetServerSidePropsContext["req"];
  res: GetServerSidePropsContext["res"];
}) => {
  return getServerSession(ctx.req, ctx.res, authOptions);
};
