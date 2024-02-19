import { prisma } from "@/server/db";
import {
  deleteObject,
  getPresignedGetUrl,
  getPresignedPutUrl,
} from "@/server/s3/s3";
import { ContentType } from "@/utils/contentTypes";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  createTRPCRouter,
  organizationAdminProcedure,
  organizationProcedure,
  publicProcedure,
} from "../trpc";

export const athleteUploadRouter = createTRPCRouter({
  documentUploadForm: publicProcedure
    .input(
      z.object({
        uploadFormSlug: z.string(),
      }),
    )
    .query(async ({ input }) => {
      const uploadForm = await prisma.documentUploadForm.findUnique({
        where: {
          slug: input.uploadFormSlug,
          OR: [{ expiredAt: null }, { expiredAt: { gt: new Date() } }],
        },
      });

      if (!uploadForm) throw new TRPCError({ code: "NOT_FOUND" });

      return {
        slug: uploadForm.slug,
        type: uploadForm.type,
        organizationId: uploadForm.organizationId,
      };
    }),
  athleteDocumentUploadUrl: publicProcedure
    .input(
      z.object({
        organizationId: z.number(),
        uploadFormSlug: z.string(),
        contentType: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      const uploadForm = await prisma.documentUploadForm.findUnique({
        where: {
          organizationId: input.organizationId,
          slug: input.uploadFormSlug,
          OR: [{ expiredAt: null }, { expiredAt: { gt: new Date() } }],
        },
      });
      if (!uploadForm) throw new TRPCError({ code: "BAD_REQUEST" });

      const { key, url } = await getPresignedPutUrl({
        organizationId: input.organizationId,
        folder: `uploads`,
        mime: input.contentType as ContentType,
      });

      return { key, url };
    }),
  storeAthleteDocument: publicProcedure
    .input(
      z.object({
        organizationId: z.number(),
        uploadFormSlug: z.string(),
        uploaderEmail: z
          .string()
          .email("Bitte eine gültige E-Mail Adresse eingeben.")
          .min(1, "Bitte eine gültige E-Mail Adresse eingeben."),
        athleteName: z.string().min(1, "Bitte den Namen angeben."),
        dateOfBirth: z.string().refine(
          (value) => {
            const regExp = /^(\d{4})-(\d{2})-(\d{2})$/;
            return regExp.test(value);
          },
          {
            message:
              "Ungültiges Datumsformat. Datum muss im Format TT.MM.JJJJ sein.",
          },
        ),
        signatureDate: z.date({
          required_error: "Wann wurde das Formular unterschrieben?",
        }),
        key: z.string().min(1),
      }),
    )
    .mutation(async ({ input }) => {
      const uploadForm = await prisma.documentUploadForm.findUnique({
        where: {
          organizationId: input.organizationId,
          slug: input.uploadFormSlug,
          OR: [{ expiredAt: null }, { expiredAt: { gt: new Date() } }],
        },
      });
      if (!uploadForm) throw new TRPCError({ code: "BAD_REQUEST" });

      await prisma.athleteDocumentUpload.create({
        data: {
          organization: { connect: { id: input.organizationId } },
          type: uploadForm.type,
          uploaderEmail: input.uploaderEmail,
          athleteName: input.athleteName,
          dateOfBirth: input.dateOfBirth
            ? new Date(input.dateOfBirth)
            : undefined,
          s3Key: input.key,
          signatureDate: input.signatureDate,
          verified: false,
        },
      });
    }),
  unassignedDocuments: organizationAdminProcedure.query(async ({ ctx }) => {
    const documents = await prisma.athleteDocumentUpload.findMany({
      where: {
        organization: { id: ctx.organizationId },
        assignedAthlete: null,
      },
    });
    return documents;
  }),
  byId: organizationProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const document = await prisma.athleteDocumentUpload.findUniqueOrThrow({
        where: { id: input.id, organization: { id: ctx.organizationId } },
      });

      return {
        ...document,
        presignedGetUrl: await getPresignedGetUrl({ key: document.s3Key }),
      };
    }),
  assignDocument: organizationAdminProcedure
    .input(
      z.object({
        documentId: z.number(),
        athleteId: z.number(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await prisma.athleteDocumentUpload.update({
        where: {
          id: input.documentId,
          organization: { id: ctx.organizationId },
        },
        data: {
          assignedAthlete: {
            connect: {
              id: input.athleteId,
              organization: { id: ctx.organizationId },
            },
          },
          verified: true,
        },
      });
    }),
  deleteDocument: organizationAdminProcedure
    .input(z.object({ documentId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const doc = await prisma.athleteDocumentUpload.findUniqueOrThrow({
        where: {
          id: input.documentId,
          organization: { id: ctx.organizationId },
        },
      });
      await deleteObject({ key: doc?.s3Key });
      await prisma.athleteDocumentUpload.delete({
        where: {
          id: input.documentId,
          organization: { id: ctx.organizationId },
        },
      });
    }),
});
