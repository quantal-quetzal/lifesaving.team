import { prisma } from "@/server/db";
import { MembershipRole } from "@/generated/prisma/enums";
import crypto from "crypto";
import { z } from "zod";
import {
  authenticatedProcedure,
  createTRPCRouter,
  organizationAdminProcedure,
  organizationProcedure,
} from "../trpc";

export const organizationRouter = createTRPCRouter({
  setActive: authenticatedProcedure
    .input(z.object({ organizationId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const membership = await prisma.membership.findFirstOrThrow({
        where: {
          userId: ctx.session.user.id,
          organizationId: input.organizationId,
        },
      });
      await prisma.user.update({
        where: { id: membership.userId },
        data: { activeOrganizationId: membership.organizationId },
      });
    }),
  create: authenticatedProcedure
    .input(z.object({ name: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return await prisma.organization.create({
        select: { id: true },
        data: {
          name: input.name,
          isPersonal: false,
          members: {
            create: {
              userId: ctx.session.user.id,
              role: MembershipRole.OWNER,
            },
          },
          dlrgGliederung: {
            create: {
              landesverband: "",
              bezirk: "",
              name: input.name,
            },
          },
        },
      });
    }),
  update: organizationAdminProcedure
    .input(
      z.object({
        dlrgGliederung: z
          .object({
            landesverband: z.string().optional(),
            bezirk: z.string().optional(),
            name: z.string().optional(),
          })
          .optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.organization.update({
        where: { id: ctx.organizationId },
        data: {
          dlrgGliederung: { update: input.dlrgGliederung },
        },
      });
    }),
  getById: authenticatedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      return await prisma.organization.findFirstOrThrow({
        select: {
          id: true,
          name: true,
          isPersonal: true,
          dlrgGliederung: {
            select: {
              id: true,
              landesverband: true,
              bezirk: true,
              name: true,
            },
          },
          members: {
            select: {
              id: true,
              role: true,
              user: {
                select: {
                  id: true,
                  email: true,
                  name: true,
                  image: true,
                },
              },
            },
          },
        },
        where: {
          id: input.id,
          members: {
            some: { userId: ctx.session.user.id },
          },
        },
      });
    }),
  allOrganizations: authenticatedProcedure.query(async ({ ctx }) => {
    return await prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        isPersonal: true,
      },
      where: { members: { some: { userId: ctx.session.user.id } } },
    });
  }),
  getInvitations: organizationAdminProcedure.query(async ({ ctx }) => {
    await prisma.invitation.deleteMany({
      where: { expiredAt: { lt: new Date() } },
    });

    return await prisma.invitation.findMany({
      where: { organizationId: ctx.organizationId },
      select: {
        id: true,
        token: true,
        expiredAt: true,
        createdAt: true,
        createdBy: {
          select: { id: true, email: true, name: true, image: true },
        },
      },
    });
  }),
  deleteInvitation: organizationAdminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.invitation.deleteMany({
        where: { id: input.id, organizationId: ctx.organizationId },
      });
    }),
  createInvitation: organizationProcedure
    .input(z.object({ expiresAt: z.date().optional() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.organization.findFirstOrThrow({
        where: { id: ctx.organizationId, isPersonal: false },
      });

      const defaultExpiresAt = new Date();
      defaultExpiresAt.setDate(defaultExpiresAt.getDate() + 7); // Add 7 days.

      const token = generateSecureRandomString(24);

      await prisma.invitation.create({
        data: {
          token,
          expiredAt: input.expiresAt ? input.expiresAt : defaultExpiresAt,
          createdBy: { connect: { id: ctx.session.user.id } },
          organization: { connect: { id: ctx.organizationId } },
        },
      });

      return token;
    }),
  changeRole: organizationAdminProcedure
    .input(
      z.object({ userId: z.string(), newRole: z.nativeEnum(MembershipRole) }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.membership.update({
        where: {
          organizationId_userId: {
            userId: input.userId,
            organizationId: ctx.organizationId,
          },
        },
        data: {
          role: input.newRole,
        },
      });
    }),
});

const generateSecureRandomString = (size: number): string => {
  // Use randomBytes to generate a random byte array of half the given size, rounding down.
  const buffer = crypto.randomBytes(Math.floor(size / 2));
  // Convert the buffer to a hex string and return it.
  return buffer.toString("hex");
};
