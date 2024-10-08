import { StandardContentLayout } from "@/client/components/Layout";
import { notFound } from "next/navigation";
import { z } from "zod";
import { HostedMeetStepper } from "../../../../../../client/components/hostedMeet/HostedMeetStepper";
import { getSafeHostedMeetById } from "../../hostedMeetUtils";

const paramsSchema = z.object({
  hostedMeetId: z.string(),
});

const Page = async ({ params }: { params: unknown }) => {
  const parsedParams = paramsSchema.safeParse(params);
  if (!parsedParams.success) notFound();

  const hostedMeet = await getSafeHostedMeetById(
    parsedParams.data.hostedMeetId,
  );
  if (!hostedMeet) notFound();

  return (
    <StandardContentLayout title={`${hostedMeet.wettkampf.name}`}>
      <p>
        Gib hier Schritt für Schritt die Informationen zu der von dir geplanten
        Veranstaltung an.
      </p>
      <div className="flex w-full flex-col gap-4">
        <HostedMeetStepper meetId={hostedMeet.id} />
      </div>
    </StandardContentLayout>
  );
};

export default Page;
