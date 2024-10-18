"use client";

import { H6 } from "@/client/components/typography/Typography";
import { Input } from "@/client/components/ui/Input";
import { requiredVolunteersCount } from "@/client/utils/wettkampf";
import {
  volunteerAnzahlSchema,
  Wettkampf,
} from "@/server/competitions/competitionSchema";
import { useState } from "react";
import { z } from "zod";

export const VolunteerExampleCalculator = ({
  volunteers,
  teilnehmer,
}: {
  volunteers: Wettkampf["volunteers"];
  teilnehmer: "Starter" | "Staffeln";
}) => {
  const [exampleCalculatorValue, setExampleCalculatorValue] = useState(8);

  return (
    <div className="my-2">
      <H6>Beispiel-Rechner</H6>
      <div className="flex gap-2 items-baseline">
        <span className="text-sm">{`Anzahl ${teilnehmer}`}</span>
        <Input
          className="inline w-20 text-center h-6"
          value={exampleCalculatorValue}
          onChange={(e) => {
            const output = parseInt(e.target.value, 10);
            const num = isNaN(output) ? 0 : output;
            setExampleCalculatorValue(num);
          }}
          min={0}
          type="number"
        />
      </div>
      <div className="block text-sm my-2">
        {requiredVolunteersCount({
          volunteers,
          anzahlTeilnehmer: exampleCalculatorValue,
        }).map((v) => (
          <p>
            {v.requiredVolunteersCount}&times;{" "}
            {mapVolunteerQualification[v.qualification]}
          </p>
        ))}
      </div>
    </div>
  );
};

const mapVolunteerQualification: Record<
  z.infer<typeof volunteerAnzahlSchema>["qualifikation"],
  string
> = {
  helfer: "Helfer",
  kampfrichter_beliebig: "Kampfrichter beliebig",
  kampfrichter_f1: "Kampfrichter F1",
  kampfrichter_e1: "Kampfrichter E1",
  kampfrichter_d1: "Kampfrichter D1",
  kampfrichter_e3: "Kampfrichter E3",
  kampfrichter_d3: "Kampfrichter D3",
};
