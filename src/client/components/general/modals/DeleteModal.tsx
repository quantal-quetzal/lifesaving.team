import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../shadcn/AlertDialog";

import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Trash } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../../shadcn/Button";

export type DeleteModalProps = {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
};

const DeleteModal = ({ title, description, onConfirm }: DeleteModalProps) => {
  const modal = useModal();

  const [loading, setLoading] = useState(false);

  return (
    <AlertDialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {/* <AlertDialogContent></AlertDialogContent> */}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <IconButton
            disabled={loading}
            loading={loading}
            title="Confirm"
            icon={Trash}
            variant={"destructive"}
            onClick={async () => {
              try {
                setLoading(true);
                if (onConfirm) await onConfirm();
                modal.hide();
              } finally {
                setLoading(false);
              }
            }}
          >
            Delete
          </IconButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const NiceDeleteModal = NiceModal.create(DeleteModal);
