export type MembershipRole = "OWNER" | "ADMIN" | "COACH";

export type Organization = {
  id: string;
  name: string;
  isPersonal: boolean;
};

export type OrganizationAccess = {
  organization: Organization;
  membership: {
    organizationId: string;
    role: MembershipRole;
  };
};
