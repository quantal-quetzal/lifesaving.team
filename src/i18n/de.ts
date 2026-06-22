import { tEnApp } from "./en";

export const tDeApp = {
  General: {
    Options: "Optionen",
  },
  Navigation: {
    Dashboard: "Dashboard",
    Athletes: "Athleten",
    TrainingGroups: "Trainingsgruppen",
    Analytics: "Analyse",
    Competitions: "Wettkämpfe",
    Courses: "Fortbildungen",
  },
  AnalyticsPage: {
    Title: "Analyse",
  },
  AthletePage: {
    Title: "Athleten",
    ShowArchived: "Archiv anzeigen",
    Add: "Hinzufügen",
    SearchPlaceholder: "Suche Athleten nach Name oder Geburtsdatum",
  },
  AthleteIdPage: {
    Details: "Details",
    Performance: "Leistung",
  },
  CompetitionFeedPage: {
    Title: "Wettkämpfe",
  },
  CompetitionFeedItemIdPage: {
    Title: "Wettkampf",
  },
} satisfies typeof tEnApp;
