import { Award, Cake } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Athlete, AthleteCertificate } from "@/features/athletes/model";
import { formatPlainDate, getCurrentLocalDate } from "@/features/athletes/dateInput";
import type { CompetitionSquad, SquadMembership } from "@/features/squads/model";
import { getBadgeRenewals, getUpcomingBirthdays } from "./overviewState";

type OverviewPageProps = {
  organizationId: string;
  athletes: Athlete[];
  certificates: AthleteCertificate[];
  squads: CompetitionSquad[];
  memberships: SquadMembership[];
  onOpenAthlete: (athleteId: string) => void;
};

export function OverviewPage({
  organizationId,
  athletes,
  certificates,
  squads,
  memberships,
  onOpenAthlete,
}: OverviewPageProps) {
  const today = getCurrentLocalDate();
  const birthdays = getUpcomingBirthdays(athletes, organizationId, today);
  const renewals = getBadgeRenewals(
    athletes,
    certificates,
    squads,
    memberships,
    organizationId,
    today,
  );

  return (
    <div className="w-full max-w-6xl space-y-8">
      <h1 className="border-b-2 border-ink pb-4 text-3xl font-black tracking-[-0.05em]">
        Übersicht
      </h1>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <OverviewCard title="Geburtstage" icon={<Cake aria-hidden="true" />}>
          {birthdays.length ? (
            <ul className="divide-y divide-ink/15">
              {birthdays.map(({ athlete, occurrence, age }) => (
                <li key={athlete.id}>
                  <Button
                    className="h-auto min-h-14 w-full justify-between rounded-none px-3 py-2 text-left hover:bg-lime/30"
                    onClick={() => onOpenAthlete(athlete.id)}
                    variant="ghost"
                  >
                    <span className="min-w-0 truncate font-bold">{athlete.name}</span>
                    <span className="shrink-0 text-sm text-ink-soft">
                      {formatPlainDate(occurrence)} · {age}
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-4 text-sm text-ink-soft">Keine anstehenden Geburtstage</p>
          )}
        </OverviewCard>

        <OverviewCard title="Abzeichen erneuern" icon={<Award aria-hidden="true" />}>
          {renewals.length ? (
            <ul className="divide-y divide-ink/15">
              {renewals.map(({ athlete, year, missingBirthDate }) => (
                <li key={athlete.id}>
                  <Button
                    className="h-auto min-h-14 w-full justify-between rounded-none px-3 py-2 text-left hover:bg-lime/30"
                    onClick={() => onOpenAthlete(athlete.id)}
                    variant="ghost"
                  >
                    <span className="min-w-0 truncate font-bold">{athlete.name}</span>
                    <span className="shrink-0 text-sm text-ink-soft">
                      {missingBirthDate ? "Geburtsdatum fehlt" : `für ${year}`}
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-4 text-sm text-ink-soft">Keine offenen Abzeichen</p>
          )}
        </OverviewCard>
      </div>
    </div>
  );
}

function OverviewCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border-2 border-ink bg-white">
      <h2 className="flex min-h-12 items-center gap-2 border-b-2 border-ink bg-lime/35 px-3 font-extrabold">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}
