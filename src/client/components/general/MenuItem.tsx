import { Trash } from "lucide-react";
import { MouseEventHandler } from "react";
import { DropdownMenuItem } from "../shadcn/DropdownMenu";

export const DropdownMenuDeleteItem = ({
  onClick,
}: {
  onClick?: MouseEventHandler<HTMLDivElement> | undefined;
}) => {
  return (
    <DropdownMenuItem
      onClick={onClick}
      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
    >
      <div className="flex flex-row w-full items-center justify-between">
        Delete
        <Trash className="w-3" />
      </div>
    </DropdownMenuItem>
  );
};
