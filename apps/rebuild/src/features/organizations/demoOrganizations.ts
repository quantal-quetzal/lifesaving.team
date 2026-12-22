export type DemoOrganization = {
  id: string;
  name: string;
  kind: string;
  role: "OWNER" | "ADMIN" | "COACH";
};

export const demoOrganizations: DemoOrganization[] = [
  {
    id: "beispielverein-kueste",
    name: "Beispielverein Küste",
    kind: "Ortsgruppe",
    role: "ADMIN",
  },
  {
    id: "beckenrand-demo-team",
    name: "Beckenrand Demo-Team",
    kind: "Rettungssport",
    role: "COACH",
  },
];
