import type { OrganizationAccess } from "./model";

export function getActiveOrganization(
  organizations: OrganizationAccess[],
  activeOrganizationId: string | null,
): OrganizationAccess | null {
  return (
    organizations.find(
      ({ organization }) => organization.id === activeOrganizationId,
    ) ?? null
  );
}

export function createDemoOrganization(
  organizations: OrganizationAccess[],
  rawName: string,
  id: string,
): OrganizationAccess[] | null {
  const name = rawName.trim();
  if (!name || name.length > 255 || !id) return null;
  if (organizations.some(({ organization }) => organization.id === id))
    return null;

  return [
    ...organizations,
    {
      organization: { id, name, isPersonal: false },
      membership: { organizationId: id, role: "OWNER" },
    },
  ];
}

export function resolveOrganizationSelection(
  organizations: OrganizationAccess[],
  requestedId: string,
  currentId: string | null,
): string | null {
  return organizations.some(
    ({ organization }) => organization.id === requestedId,
  )
    ? requestedId
    : currentId;
}
