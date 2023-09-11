import { api } from "@/utils/api";
import NiceModal from "@ebay/nice-modal-react";
import { Cog, Maximize, MoreHorizontal, Trash } from "lucide-react";
import { JSXElementConstructor, ReactElement, useState } from "react";
import { ComponentLightbox } from "../general/ComponentLightbox";
import { NiceDeleteModal } from "../general/modals/DeleteModal";
import { Button, IconButton } from "../shadcn/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../shadcn/DropdownMenu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "../shadcn/Sheet";
import { H4 } from "../typography/Typography";
import { EditDiagramForm } from "./EditDiagramForm";

export const DiagramContainer = ({
  chartId,
  title,
  children,
}: {
  chartId: number;
  title: string;
  children: ReactElement<any, string | JSXElementConstructor<any>>;
}) => {
  const utils = api.useContext();
  const { mutateAsync: deleteChart } = api.analytics.deleteChart.useMutation({
    onSettled: () => utils.analytics.charts.invalidate(),
  });

  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <ComponentLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        dimensions={{
          width: 1200,
          height: 800,
        }}
      >
        <div className="bg-primary-foreground text-primary p-8 rounded-lg">
          {children}
        </div>
      </ComponentLightbox>
      <Sheet
        open={editSheetOpen}
        onOpenChange={(open) => setEditSheetOpen(open)}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit the chart</SheetTitle>
            <SheetDescription>
              Update the chart to perfectly meet your needs.
            </SheetDescription>
          </SheetHeader>
          <div className="py-4">
            <EditDiagramForm chartId={chartId} />
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button type="submit" form="EditDiagramForm">
                Update chart
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <div className="flex flex-col gap-1">
        <div className="flex flex-row justify-between w-full">
          <H4>{title}</H4>
          <div className="flex flex-row gap-2">
            <IconButton
              variant={"outline"}
              size={"xs"}
              icon={Maximize}
              title="Maximize"
              onClick={() => setLightboxOpen(true)}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  variant={"outline"}
                  size={"xs"}
                  icon={MoreHorizontal}
                  title="Options"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setEditSheetOpen(true)}>
                  <Cog className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    NiceModal.show(NiceDeleteModal, {
                      title: "Delete",
                      description: "Do you really want to delete the chart?",
                      onConfirm: async () => {
                        await deleteChart({ id: chartId });
                      },
                    });
                  }}
                >
                  <Trash className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {children}
      </div>
    </>
  );
};
