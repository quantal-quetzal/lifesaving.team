import { prisma } from "@/server/db";
import { getPresignedGetUrl, getPresignedPutUrl } from "@/server/s3/s3";
import { ContentType } from "@/utils/contentTypes";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "../trpc";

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
              "Ungültiges Datumsformat. Datum muss im ISO 8601 Format (TT.MM.JJJJ) sein.",
          },
        ),
        signatureDate: z.date({
          required_error: "Wann wurde das Formular unterschrieben?",
        }),
        key: z.string().min(1),
      }),
    )
    .mutation(async ({ input }) => {
      console.log({
        input,
        getUrl: await getPresignedGetUrl({ key: input.key }),
      });
    }),
});
