import NiceModal from "@ebay/nice-modal-react";
import { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../shadcn/DropdownMenu";
import { NiceNewItemCombinationDialog } from "./NewItemCombinationDialog"; // Make sure this path is correct
import { NiceUpdateItemDialog } from "./UpdateItemDialog";

export const ItemDropdownMenu = ({
  children,
  itemId,
}: {
  itemId?: number;
  children: ReactNode;
}) => {
  if (!itemId) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            NiceModal.show(NiceUpdateItemDialog, { itemId });
          }}
        >
          Update Item
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            NiceModal.show(NiceNewItemCombinationDialog, { itemId });
          }}
        >
          Create Item Combination
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
