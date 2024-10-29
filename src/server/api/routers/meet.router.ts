import { isRegistrationOpen } from "@/client/utils/wettkampf";
import {
  parseWettkampfData,
  validateWettkampfData,
  Wettkampf,
  wettkampfSchema,
} from "@/server/competitions/competitionSchema";
import { generateMeldeunterlagenXlsx } from "@/server/competitions/meldeunterlagen";
import { registrierungSchema } from "@/server/competitions/registrationSchema";
import { prisma } from "@/server/db";
import { createTransport } from "@/server/mail/mail";
import { registrationHtml } from "@/server/mail/templates/competitionRegistration";
import { errorHtml } from "@/server/mail/templates/error";
import { HostedMeet } from "@prisma/client";
import { TRPCError } from "@trpc/server";
import * as tz from "date-fns-tz";
import { customAlphabet } from "nanoid";
import slugify from "slugify";
import { z } from "zod";
import {
  createTRPCRouter,
  organizationOwnerProcedure,
  publicProcedure,
} from "../trpc";

const urlify = (text: string) =>
  text
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");

const alphabet =
  "0123456789ABCDFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const nanoid = customAlphabet(alphabet, 10);

export const meetRouter = createTRPCRouter({
  getAllHostedMeets: organizationOwnerProcedure.query(async ({ ctx }) => {
    const hostedMeetsFromDatabase = await prisma.hostedMeet.findMany({
      where: { organizationId: ctx.organizationId },
    });
    const hostedMeets: (HostedMeet & {
      wettkampf: Wettkampf;
    })[] = hostedMeetsFromDatabase.map((m) => ({
      ...m,
      wettkampf: parseWettkampfData(m.json),
    }));

    const sortedHostedMeets = [...hostedMeets].sort(
      (m1, m2) => +m1.wettkampf.startDatum - +m2.wettkampf.startDatum,
    );

    return sortedHostedMeets;
  }),
  getAllPubliclyListedMeets: publicProcedure.query(async ({ ctx }) => {
    const now = new Date();
    const hostedMeetsFromDatabase = await prisma.hostedMeet.findMany({
      where: {
        publiclyListed: true,
        publishedAt: { lte: now },
        startDate: { gte: now },
      },
    });
    const hostedMeets: (HostedMeet & {
      wettkampf: Wettkampf;
    })[] = hostedMeetsFromDatabase.map((m) => ({
      ...m,
      wettkampf: parseWettkampfData(m.json),
    }));

    const sortedHostedMeets = [...hostedMeets].sort(
      (m1, m2) => +m1.wettkampf.startDatum - +m2.wettkampf.startDatum,
    );

    return sortedHostedMeets;
  }),
  getHostedMeetById: organizationOwnerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const hostedMeet = await prisma.hostedMeet.findUniqueOrThrow({
        where: { organizationId: ctx.organizationId, id: input.id },
      });

      return {
        ...hostedMeet,
        wettkampf: parseWettkampfData(hostedMeet.json),
      };
    }),
  createHostedMeet: organizationOwnerProcedure
    .input(
      z.object({
        name: z.string(),
        startDatum: z.date(),
        template: wettkampfSchema.optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const now = new Date();
      const uid = nanoid();
      const json: Wettkampf = {
        ...(input.template ?? {}),
        uid,
        version: "1",
        name: input.name,
        startDatum: input.startDatum,
        meta: {
          schema: "lifesaving-meet",
          schemaVersion: "1",
          authorEmail: ctx.session.user.email ?? "",
          authorName: ctx.session.user.name ?? "",
          software: "lifesaving.team",
          createdAt: now,
          updatedAt: now,
        },
      };

      const created = await prisma.hostedMeet.create({
        data: {
          organization: { connect: { id: ctx.organizationId } },
          uid,
          json,
          startDate: input.startDatum,
          createdAt: now,
          updatedAt: now,
        },
      });
      return created.id;
    }),
  deleteHostedMeet: organizationOwnerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.hostedMeet.delete({
        where: { id: input.id, organizationId: ctx.organizationId },
      });
    }),
  updateHostedMeet: organizationOwnerProcedure
    .input(
      z.object({
        id: z.string(),
        json: wettkampfSchema.partial().optional(),
        startDate: z.date().optional(),
        publishedAt: z.date().nullable().optional(),
        publiclyListed: z.boolean().optional(),
        registrationOpenAt: z.date().nullable().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const original = await prisma.hostedMeet.findUniqueOrThrow({
        where: { organizationId: ctx.organizationId, id: input.id },
      });

      const originalJson = parseWettkampfData(original.json);

      const newJson: Wettkampf = {
        ...originalJson,
        ...(input.json ?? {}),
      };

      if (!validateWettkampfData(newJson))
        throw new Error("Invalid meet data.");

      console.log({
        registrationOpenAt_old: original.registrationOpenAt,
        registrationOpenAt_new: input.registrationOpenAt,
        email: newJson.meldung?.email,
      });

      if (
        !original.registrationOpenAt &&
        !!input.registrationOpenAt &&
        (!newJson.meldung?.email ||
          (Array.isArray(newJson.meldung.email) &&
            !newJson.meldung.email.length))
      ) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Keine Melde-E-Mail-Adresse angegeben.",
        });
      }

      await prisma.hostedMeet.update({
        where: { organizationId: ctx.organizationId, id: input.id },
        data: {
          json: newJson,
          updatedAt: new Date(),
          startDate: input.startDate,
          publiclyListed: input.publiclyListed,
          publishedAt: input.publishedAt,
          registrationOpenAt: input.registrationOpenAt,
        },
      });
    }),
  register: publicProcedure
    .input(
      z.object({
        registrierung: registrierungSchema,
      }),
    )
    .mutation(async ({ input }) => {
      try {
        const meet = await prisma.hostedMeet.findUniqueOrThrow({
          where: { uid: input.registrierung.wettkampfUid },
        });

        const wettkampf = parseWettkampfData(meet.json);

        if (!isRegistrationOpen({ meet, wettkampf })) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Registration closed.",
          });
        }

        const registration = await prisma.hostedMeetRegistration.create({
          data: {
            admission: null,
            email: input.registrierung.email,
            hostedMeetId: meet.id,
            json: input.registrierung,
          },
          select: {
            id: true,
          },
        });

        const timeZone = "Europe/Berlin";
        const now = new Date();
        const zonedDate = tz.toZonedTime(now, timeZone);
        const formattedDate = tz.format(zonedDate, "dd.MM.yyyy, HH:mm 'Uhr'", {
          timeZone,
        });

        const filename = `Meldung-${slugify(input.registrierung.gliederung)}.xlsx`;
        const buffer = generateMeldeunterlagenXlsx({
          wettkampf,
          registrierung: input.registrierung,
        });

        const attachments = [
          {
            filename,
            content: buffer,
            contentType:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
        ];

        const transport = createTransport();
        const html = registrationHtml({
          registrationDateTimeFormatted: formattedDate,
          registrierung: input.registrierung,
          wettkampf,
        });
        await transport.sendMail({
          to: input.registrierung.email,
          cc: wettkampf.meldung?.email,
          from: '"Lifesaving Team App" <app@lifesaving.team>',
          subject: `Eingangsbestätigung Meldung ${input.registrierung.gliederung} zu ${wettkampf.name}`,
          html,
          attachments,
        });

        return { registration };
      } catch (err) {
        try {
          const e = {
            error: err as Error,
            context: "While registering to a meet.",
            additionalData: input.registrierung,
          };

          console.log("sending error report", e);

          const html = errorHtml(e);
          const transport = createTransport();
          await transport.sendMail({
            to: "felix@lifesaving.team",
            from: '"Lifesaving Team App" <app@lifesaving.team>',
            subject: `Fehlerbericht`,
            html,
          });
        } catch (err) {
          // Do nothing when the error happens here.
          console.error("Error while sending error report.", err);
        }

        throw new TRPCError({
          cause: err,
          code: "BAD_REQUEST",
          message: "BÄM!",
        });
      }
    }),
});
