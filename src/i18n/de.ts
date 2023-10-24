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
    Shop: {
      title: "Shop",
      items: "Artikel",
      orders: "Bestellungen",
      customers: "Kunden",
    },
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
  ShopPage: {
    Title: "Shop",
    OrdersTitle: "Bestellungen",
    ItemsTitle: "Artikel",
  },
} satisfies typeof tEnApp;
