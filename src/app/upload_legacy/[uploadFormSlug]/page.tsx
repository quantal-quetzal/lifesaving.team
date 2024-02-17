import { SpecialPurposeLayout } from "@/client/components/SpecialPurposeLayout";
import { prisma } from "@/server/db";
import { notFound } from "next/navigation";
import { z } from "zod";
import { UploadForm } from "./UploadForm";

const pageParamsSchema = z.object({
  params: z.object({
    uploadFormSlug: z.string(),
  }),
});

const Page = async (pageParams: unknown) => {
  const {
    params: { uploadFormSlug },
  } = pageParamsSchema.parse(pageParams);

  const uploadForm = await prisma.documentUploadForm.findUnique({
    where: {
      slug: uploadFormSlug,
      OR: [{ expiredAt: null }, { expiredAt: { gt: new Date() } }],
    },
  });

  if (!uploadForm) notFound();

  return (
    <SpecialPurposeLayout title="">
      <UploadForm />
    </SpecialPurposeLayout>
  );
};

export default Page;
