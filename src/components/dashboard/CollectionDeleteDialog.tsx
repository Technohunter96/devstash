"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteCollection } from "@/actions/collections";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";

interface CollectionDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection: { id: string; name: string };
  /** Called after a successful delete so the parent can redirect or update state */
  onDeleted?: () => void;
}

export default function CollectionDeleteDialog({
  open,
  onOpenChange,
  collection,
  onDeleted,
}: CollectionDeleteDialogProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const result = await deleteCollection(collection.id);
      if (!result.success) {
        toast.error(result.error ?? "Failed to delete collection");
        return;
      }
      toast.success("Collection deleted");
      onOpenChange(false);
      if (onDeleted) {
        onDeleted();
      } else {
        router.refresh();
      }
    } catch {
      toast.error("Failed to delete collection");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ConfirmDeleteDialog
      open={open}
      onOpenChange={onOpenChange}
      title={<>Delete &ldquo;{collection.name}&rdquo;?</>}
      description={
        <>
          This will permanently delete the collection. Items inside it will <strong>not</strong> be
          deleted — they will just no longer belong to this collection.
        </>
      }
      descriptionClassName="text-muted-foreground"
      isDeleting={deleting}
      onConfirm={handleDelete}
    />
  );
}
