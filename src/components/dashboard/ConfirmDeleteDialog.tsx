"use client";

import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description: React.ReactNode;
  descriptionClassName?: string;
  isDeleting: boolean;
  onConfirm: () => void;
}

// Shared confirmation dialog for destructive deletes — callers own the delete logic and
// close the dialog themselves, this only renders the layout and the in-progress state
export default function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  descriptionClassName,
  isDeleting,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md gap-0 p-0 overflow-hidden">
        <AlertDialogHeader className="px-5 pt-5 pb-4">
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className={cn("text-sm text-orange-400/80", descriptionClassName)}>
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex gap-2 border-t px-5 py-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
            className="cursor-pointer flex-1"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
            className="cursor-pointer flex-1"
          >
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
