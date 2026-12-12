"use client";

import ConfirmDeleteDialog from "./ConfirmDeleteDialog";

interface ItemDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemTitle: string;
  isDeleting: boolean;
  onConfirm: () => void;
}

export default function ItemDeleteDialog({
  open,
  onOpenChange,
  itemTitle,
  isDeleting,
  onConfirm,
}: ItemDeleteDialogProps) {
  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        <>
          <span className="text-destructive">Delete</span> {itemTitle}?
        </>
      }
      description="It will be permanently deleted and it cannot be undone."
      isDeleting={isDeleting}
      onConfirm={onConfirm}
    />
  );
}
