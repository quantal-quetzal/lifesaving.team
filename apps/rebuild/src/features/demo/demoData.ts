import type {
  Athlete,
  AthleteCertificate,
  CertificateExaminer,
} from "@/features/athletes/model";
import type {
  CompetitionSquad,
  SquadMembership,
} from "@/features/squads/model";
import type { OrganizationAccess } from "@/features/organizations/model";

export const DEMO_ORGANIZATION_ID = "demo-organization";

export const DEMO_ORGANIZATIONS: OrganizationAccess[] = [
  {
    organization: {
      id: DEMO_ORGANIZATION_ID,
      name: "DLRG Musterstadt",
      isPersonal: false,
      landesverband: "Schleswig-Holstein",
      bezirk: "Küstenbezirk",
      gliederung: "Ortsgruppe Musterstadt",
    },
    membership: {
      organizationId: DEMO_ORGANIZATION_ID,
      role: "OWNER",
    },
  },
];

export const DEMO_ATHLETES: Athlete[] = [
  {
    id: "demo-athlete-alex",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Alex Beispiel",
    dateOfBirth: "2008-02-29",
    gender: "MALE",
    address: {
      addressLine1: "Hafenstraße 12",
      addressLine2: "",
      zipCode: "24103",
      city: "Musterstadt",
      country: "Deutschland",
    },
    organizationEntryDate: "2018-05-01",
    passportPhotoUrl: "/demo/athlete-photo.jpg",
    passportPhotoMimeType: "image/jpeg",
    archived: false,
  },
  {
    id: "demo-athlete-mia",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Mia Muster",
    dateOfBirth: "2011-05-30",
    gender: "FEMALE",
    address: {
      addressLine1: "Seestraße 4",
      addressLine2: "",
      zipCode: "24105",
      city: "Musterstadt",
      country: "Deutschland",
    },
    organizationEntryDate: "2020-09-01",
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
  {
    id: "demo-athlete-noah",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Noah Test",
    dateOfBirth: "2016-08-14",
    gender: "MALE",
    address: {
      addressLine1: "Deichweg 7",
      addressLine2: "",
      zipCode: "24106",
      city: "Musterstadt",
      country: "Deutschland",
    },
    organizationEntryDate: "2023-03-15",
    passportPhotoUrl: null,
    passportPhotoMimeType: null,
    archived: false,
  },
];

export const DEMO_EXAMINERS: CertificateExaminer[] = [
  {
    id: "demo-examiner-kim",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Kim Beispiel",
    licenseNumber: "DLRG-TEST-01",
  },
  {
    id: "demo-examiner-sam",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Sam Muster",
    licenseNumber: "DLRG-TEST-02",
  },
];

export const DEMO_CERTIFICATES: AthleteCertificate[] = [
  {
    id: "demo-certificate-alex",
    organizationId: DEMO_ORGANIZATION_ID,
    athleteId: "demo-athlete-alex",
    type: "DRSA Silber",
    date: "2026-03-10",
    examLocation: "Hallenbad Musterstadt",
    examinerId: "demo-examiner-kim",
  },
  {
    id: "demo-certificate-mia",
    organizationId: DEMO_ORGANIZATION_ID,
    athleteId: "demo-athlete-mia",
    type: "DRSA Bronze",
    date: "2025-09-18",
    examLocation: "Hallenbad Musterstadt",
    examinerId: "demo-examiner-sam",
  },
  {
    id: "demo-certificate-noah",
    organizationId: DEMO_ORGANIZATION_ID,
    athleteId: "demo-athlete-noah",
    type: "DSA Gold",
    date: "2026-02-12",
    examLocation: "Hallenbad Musterstadt",
    examinerId: "demo-examiner-kim",
  },
];

export const DEMO_SQUADS: CompetitionSquad[] = [
  {
    id: "demo-squad-landesmeisterschaft",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Landesmeisterschaften",
    year: 2026,
  },
  {
    id: "demo-squad-jugendwettkampf",
    organizationId: DEMO_ORGANIZATION_ID,
    name: "Jugendwettkampf",
    year: 2026,
  },
];

export const DEMO_SQUAD_MEMBERSHIPS: SquadMembership[] = [
  {
    organizationId: DEMO_ORGANIZATION_ID,
    squadId: "demo-squad-landesmeisterschaft",
    athleteId: "demo-athlete-alex",
  },
  {
    organizationId: DEMO_ORGANIZATION_ID,
    squadId: "demo-squad-landesmeisterschaft",
    athleteId: "demo-athlete-mia",
  },
  {
    organizationId: DEMO_ORGANIZATION_ID,
    squadId: "demo-squad-jugendwettkampf",
    athleteId: "demo-athlete-mia",
  },
  {
    organizationId: DEMO_ORGANIZATION_ID,
    squadId: "demo-squad-jugendwettkampf",
    athleteId: "demo-athlete-noah",
  },
];
