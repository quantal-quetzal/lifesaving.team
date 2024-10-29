"use client";

import { MEET_SUCCESS } from "@/app/app/paths";
import { H1, H2 } from "@/client/components/typography/Typography";
import { IconButton } from "@/client/components/ui/Button";
import { Wettkampf } from "@/server/competitions/competitionSchema";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { ClipboardPenLine } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RegistrierungsForm } from "./RegistrierungsForm";

export const ClientRegistrierungPage = ({
  wettkampf,
}: {
  wettkampf: Wettkampf;
}) => {
  const router = useRouter();
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="w-full">
      <div className="flex justify-center p-2">
        <div className="max-w-4xl w-full mb-32 md:mb-40">
          <H1 className="mb-4">{wettkampf.name}</H1>
          <H2 className="!font-normal mb-4">
            {format(wettkampf.startDatum, "eeee, dd.MM.yyyy", { locale: de })}{" "}
            in{" "}
            {[
              wettkampf.veranstaltungsort?.plz,
              wettkampf.veranstaltungsort?.ort,
            ]
              .filter(Boolean)
              .join(" ")}
          </H2>
          <RegistrierungsForm
            wettkampf={wettkampf}
            beforeSubmit={() => setDisabled(true)}
            afterSuccessfulSubmit={(regId) => {
              router.push(`${MEET_SUCCESS}/${regId}`);
            }}
            afterSubmit={() => setDisabled(false)}
          />
        </div>
      </div>
      <div className="fixed bottom-0 flex w-full justify-center p-4 bg-white border-t shadow-2xl shadow-slate-600">
        <div className="max-w-4xl w-full">
          <div className="flex gap-2 justify-between items-center">
            <H1 className="!text-sm truncate">{wettkampf.name}</H1>
            <div className="flex gap-2 items-center">
              <IconButton
                disabled={disabled}
                loading={disabled}
                type="submit"
                title="anmelden"
                form="RegistrierungForm"
                icon={ClipboardPenLine}
              >
                Anmeldung absenden
              </IconButton>
              {/* <Button title="mehr" variant={"outline"} className="px-2.5">
                <MoreVertical className="h-4 w-4" />
              </Button> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
