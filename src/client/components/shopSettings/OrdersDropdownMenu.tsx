import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../shadcn/DropdownMenu";
import { useToast } from "../shadcn/useToast";
import { NicePrintInvoicesCSVDialog } from "./PrintInvoicesCSVDialog";

export const OrdersDropdownMenu = ({
  children,
  disabled,
  orderIds,
}: {
  orderIds: number[];
  disabled?: boolean;
  children: ReactNode;
}) => {
  const { mutateAsync: printArtikelliste } =
    api.shopSettings.export.artikelliste.useMutation();
  const toaster = useToast();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger disabled={disabled} asChild>
          {children}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            onClick={async () => {
              const url = await printArtikelliste({ orderIds });
              toaster.toast({
                title: "Artikelliste fertig",
                description: (
                  <div>
                    Du kannst die{" "}
                    <a className="underline" href={url}>
                      Artikelliste jetzt hier herunterladen.
                    </a>
                  </div>
                ),
              });
            }}
          >
            Artikelliste drucken
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              NiceModal.show(NicePrintInvoicesCSVDialog, { orderIds });
            }}
          >
            Rechnungsexport
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
