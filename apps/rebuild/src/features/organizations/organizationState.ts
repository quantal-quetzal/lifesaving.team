import {
  landesverbaende,
  type Landesverband,
  type OrganizationAccess,
} from "./model";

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
  landesverband: Landesverband,
  rawBezirk: string,
  rawGliederung: string,
  id: string,
): OrganizationAccess[] | null {
  const name = rawName.trim();
  const bezirk = rawBezirk.trim();
  const gliederung = rawGliederung.trim();
  if (
    !name ||
    name.length > 255 ||
    !bezirk ||
    bezirk.length > 255 ||
    !gliederung ||
    gliederung.length > 255 ||
    !landesverbaende.includes(landesverband) ||
    !id
  )
    return null;
  if (organizations.some(({ organization }) => organization.id === id))
    return null;

  return [
    ...organizations,
    {
      organization: {
        id,
        name,
        isPersonal: false,
        landesverband,
        bezirk,
        gliederung,
      },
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
