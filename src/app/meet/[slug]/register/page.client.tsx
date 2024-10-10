"use client";

import { H1, H2 } from "@/client/components/typography/Typography";
import { Button } from "@/client/components/ui/Button";
import { Wettkampf } from "@/server/competitions/competitionSchema";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { ClipboardPenLine } from "lucide-react";
import { RegistrierungsForm } from "./RegistrierungsForm";

export const ClientRegistrierungPage = ({
  wettkampf,
}: {
  wettkampf: Wettkampf;
}) => {
  return (
    <div className="w-full">
      <div className="flex justify-center p-2">
        <div className="max-w-2xl w-full mb-24">
          <H1>{wettkampf.name}</H1>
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
          <RegistrierungsForm wettkampf={wettkampf} />
        </div>
      </div>
      <div className="fixed bottom-0 flex w-full justify-center p-4 bg-white border-t shadow-2xl shadow-slate-600">
        <div className="max-w-2xl w-full">
          <div className="flex gap-2 justify-between items-center">
            <H1 className="!text-sm truncate">{wettkampf.name}</H1>
            <div className="flex gap-2 items-center">
              <Button title="anmelden">
                <span className="hidden sm:contents text-nowrap">
                  <ClipboardPenLine className="h-4 w-4 mr-2" />
                  Anmeldung absenden
                </span>
                <span className="contents sm:hidden text-nowrap">
                  <ClipboardPenLine className="h-4 w-4 mr-2" />
                  Anmeldung absenden
                </span>
              </Button>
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
