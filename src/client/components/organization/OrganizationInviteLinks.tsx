import { useRole } from "@/client/hooks/useRole";
import { env } from "@/env.mjs";
import { api } from "@/utils/api";
import { format } from "date-fns";
import { Copy, Trash } from "lucide-react";
import { IconButton } from "../shadcn/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../shadcn/Table";

export const OrganizationInviteLinks = ({}) => {
  const roles = useRole();

  const utils = api.useContext();
  const { data: invitations } = api.organization.getInvitations.useQuery();
  const { mutateAsync: deleteInvitation } =
    api.organization.deleteInvitation.useMutation({
      onSettled: () => utils.organization.getInvitations.invalidate(),
    });

  if (!roles.isAdmin) return null;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden md:table-cell">Link</TableHead>
          <TableHead>Expires</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invitations?.map((invite) => {
          const link = `${env.NEXT_PUBLIC_VERCEL_URL}/invite/${invite.token}`;
          return (
            <TableRow key={`member_${invite.id}`}>
              <TableCell className="hidden md:table-cell">{link}</TableCell>
              <TableCell>
                {format(invite.expiredAt, "dd.MM.yyyy HH:mm 'Uhr'")}
              </TableCell>
              <TableCell>
                <div className="flex flex-row gap-2">
                  {!!navigator.clipboard.writeText && (
                    <IconButton
                      icon={Copy}
                      variant={"secondary"}
                      title="Copy"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(link);
                        } catch (e) {
                          // Tough luck
                        }
                      }}
                    />
                  )}
                  <IconButton
                    icon={Trash}
                    variant={"destructive"}
                    onClick={async () =>
                      await deleteInvitation({ id: invite.id })
                    }
                    title="Delete"
                  />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
