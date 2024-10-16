import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/Dialog";

import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { CheckCircle } from "lucide-react";
import { useState } from "react";
import { Button, IconButton } from "../../ui/Button";

export type ConfirmationModalProps = {
  title: string;
  description: string;
  onConfirm: () => Promise<void>;
  onCancel: () => Promise<void>;
};

const ConfirmationModal = ({
  title,
  description,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) => {
  const modal = useModal();

  const [loading, setLoading] = useState(false);

  return (
    <Dialog
      open={modal.visible}
      onOpenChange={(open) => {
        if (!open) modal.remove();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            title="Abbrechen"
            type="button"
            disabled={loading}
            variant="outline"
            onClick={async () => {
              try {
                modal.reject(false);
              } finally {
                modal.hide();
              }
            }}
          >
            Abbrechen
          </Button>
          <IconButton
            disabled={loading}
            loading={loading}
            title="Ok"
            icon={CheckCircle}
            onClick={async () => {
              try {
                setLoading(true);
                if (onConfirm) await onConfirm();
                modal.resolve(true);
              } finally {
                setLoading(false);
                modal.remove();
              }
            }}
          >
            Ok
          </IconButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const NiceConfirmationModal = NiceModal.create(ConfirmationModal);
