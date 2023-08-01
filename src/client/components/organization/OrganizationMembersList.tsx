import { useRole } from "@/client/hooks/useRole";
import { api } from "@/utils/api";
import { MembershipRole } from "@prisma/client";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/Avatar";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../shadcn/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const OrganizationMembersList = ({
  organizationId,
}: {
  organizationId?: number;
}) => {
  const roles = useRole();

  const { data: organization } = api.organization.getById.useQuery(
    { id: organizationId! },
    { enabled: !!organizationId }
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Image</TableHead>
          <TableHead>Name</TableHead>
          <TableHead className="hidden md:table-cell">E-Mail</TableHead>
          <TableHead>Role</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {organization?.members.map((member) => {
          return (
            <TableRow key={`member_${member.id}`}>
              <TableCell className="md:py-2">
                <Avatar>
                  {!!member.user.image && (
                    <AvatarImage
                      src={member.user.image}
                      alt={`${member.user.name}'s profile picture`}
                    />
                  )}
                  <AvatarFallback>
                    {(member.user.name ?? member.user.email ?? "")
                      .split(" ")
                      .slice(0, 2)
                      .filter(Boolean)
                      .map((part) => part.trim()[0])}
                  </AvatarFallback>
                </Avatar>
              </TableCell>
              <TableCell>{member.user.name}</TableCell>
              <TableCell className="hidden md:table-cell">
                {member.user.email}
              </TableCell>
              <TableCell className="md:py-2">
                {/* TODO: Actually change user's role onValueChange */}
                <Select
                  disabled={
                    member.role === MembershipRole.OWNER || !roles.isAdmin
                  }
                  value={member.role}
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Roles</SelectLabel>
                      <SelectItem disabled value={MembershipRole.OWNER}>
                        {MembershipRole.OWNER}
                      </SelectItem>
                      <SelectItem value={MembershipRole.ADMIN}>
                        {MembershipRole.ADMIN}
                      </SelectItem>
                      <SelectItem value={MembershipRole.COACH}>
                        {MembershipRole.COACH}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
