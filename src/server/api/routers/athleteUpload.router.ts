import { prisma } from "@/server/db";
import { getPresignedPutUrl } from "@/server/s3/s3";
import { ContentType } from "@/utils/contentTypes";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  createTRPCRouter,
  organizationAdminProcedure,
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
});
