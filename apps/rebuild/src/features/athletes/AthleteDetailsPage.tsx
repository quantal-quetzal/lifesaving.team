import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Athlete } from "./model";

type AthleteDetailsPageProps = {
  athlete: Athlete;
  onBack: () => void;
};

const genderLabels: Record<Athlete["gender"], string> = {
  FEMALE: "Weiblich",
  MALE: "Männlich",
  OTHER: "Divers",
  UNKNOWN: "Keine Angabe",
};

export function AthleteDetailsPage({
  athlete,
  onBack,
}: AthleteDetailsPageProps) {
  return (
    <section className="mx-auto w-full max-w-5xl self-stretch">
      <Button className="mb-6" onClick={onBack} size="sm" variant="ghost">
        <ArrowLeft aria-hidden="true" />
        Athlet:innen
      </Button>
      <h1 className="border-b-2 border-ink pb-5 text-3xl font-black tracking-[-0.06em]">
        {athlete.name}
      </h1>
      <dl className="mt-6 grid max-w-2xl gap-5 rounded-lg border-2 border-ink bg-white p-5 sm:grid-cols-2 sm:p-7">
        <div className="grid content-start gap-1">
          <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
            Geburtsdatum
          </dt>
          <dd className="font-semibold tabular-nums">
            {athlete.dateOfBirth
              ? new Intl.DateTimeFormat("de-DE").format(
                  new Date(`${athlete.dateOfBirth}T00:00:00`),
                )
              : "–"}
          </dd>
        </div>
        <div className="grid content-start gap-1">
          <dt className="text-xs font-bold uppercase tracking-wide text-ink-soft">
            Geschlecht
          </dt>
          <dd className="font-semibold">{genderLabels[athlete.gender]}</dd>
        </div>
      </dl>
    </section>
  );
}
