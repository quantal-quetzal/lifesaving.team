export type MembershipRole = "OWNER" | "ADMIN" | "COACH";
import type { Landesverband } from "@/domain/organizations";
export { landesverbaende } from "@/domain/organizations";
export type { Landesverband } from "@/domain/organizations";

export type Organization = {
  id: string;
  name: string;
  isPersonal: boolean;
  landesverband: Landesverband;
  bezirk: string;
  gliederung: string;
};

export type OrganizationAccess = {
  organization: Organization;
  membership: {
    organizationId: string;
    role: MembershipRole;
  };
};
