import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../ui/AlertDialog";

import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { Trash } from "lucide-react";
import { useState } from "react";
import { IconButton } from "../../ui/Button";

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
          <AlertDialogCancel disabled={loading}>Abbrechen</AlertDialogCancel>
          <IconButton
            disabled={loading}
            loading={loading}
            title="Bestätigen"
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
            Löschen
          </IconButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const NiceDeleteModal = NiceModal.create(DeleteModal);
