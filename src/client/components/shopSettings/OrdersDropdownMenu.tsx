import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu";
import { useToast } from "../ui/useToast";
import { NicePrintInvoicesCSVDialog } from "./PrintInvoicesCSVDialog";

export const OrdersDropdownMenu = ({
  children,
  disabled,
  orderIds,
}: {
  orderIds: bigint[];
  disabled?: boolean;
  children: ReactNode;
}) => {
  const { mutateAsync: printArtikelliste } =
    api.shopSettings.export.artikelliste.useMutation();
  const { mutateAsync: printDeliveryNotes } =
    api.shopSettings.export.deliveryNotes.useMutation();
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
          <DropdownMenuItem
            onClick={async () => {
              const url = await printDeliveryNotes({ orderIds });
              toaster.toast({
                title: "Lieferscheine fertig",
                description: (
                  <div>
                    Du kannst die{" "}
                    <a className="underline" href={url}>
                      Lieferscheine jetzt hier herunterladen.
                    </a>
                  </div>
                ),
              });
            }}
          >
            Lieferscheine drucken
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
