import { Trash } from "lucide-react";
import { MouseEventHandler } from "react";
import { DropdownMenuItem } from "../ui/DropdownMenu";

export const DropdownMenuDeleteItem = ({
  onClick,
}: {
  onClick?: MouseEventHandler<HTMLDivElement> | undefined;
}) => {
  return (
    <DropdownMenuItem onClick={onClick} className="!text-destructive">
      <div className="flex flex-row w-full items-center justify-between">
        Löschen
        <Trash className="w-3" />
      </div>
    </DropdownMenuItem>
  );
};
