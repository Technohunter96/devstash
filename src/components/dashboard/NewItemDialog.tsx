"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, File } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn, extractActionError } from "@/lib/utils";
import { FILE_TYPES } from "@/lib/constants/item-types";
import { ICON_MAP, ITEM_TYPE_COLORS } from "@/lib/constants/icon-map";
import { createItem } from "@/actions/items";
import { useIsPro } from "./ProProvider";
import ItemFormFields from "./ItemFormFields";
import FormField, { INPUT_CLASS } from "./FormField";
import type { UploadResult } from "./FileUpload";
import { parseTagString } from "@/lib/ai/tags";
import type { ItemFormValues } from "@/types/item-form";

// All creatable item types — File/Image are greyed out for non-Pro users
const CREATABLE_TYPES = [
  { name: "Snippet" as const, icon: "Code", color: ITEM_TYPE_COLORS.Snippet },
  { name: "Prompt" as const, icon: "Bot", color: ITEM_TYPE_COLORS.Prompt },
  { name: "Command" as const, icon: "Terminal", color: ITEM_TYPE_COLORS.Command },
  { name: "Note" as const, icon: "NotebookText", color: ITEM_TYPE_COLORS.Note },
  { name: "Link" as const, icon: "Link", color: ITEM_TYPE_COLORS.Link },
  { name: "File" as const, icon: "File", color: ITEM_TYPE_COLORS.File },
  { name: "Image" as const, icon: "Image", color: ITEM_TYPE_COLORS.Image },
] as const;

export type TypeName = (typeof CREATABLE_TYPES)[number]["name"];

interface FormState extends ItemFormValues {
  typeName: TypeName;
}

const DEFAULT_STATE: FormState = {
  typeName: "Snippet",
  title: "",
  description: "",
  content: "",
  url: "",
  language: "",
  tags: "",
  collectionIds: [],
};

// ─── Shared dialog content (controlled) ──────────────────────────────────────

interface NewItemDialogContentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTypeName?: TypeName;
}

export function NewItemDialogContent({
  open,
  onOpenChange,
  defaultTypeName,
}: NewItemDialogContentProps) {
  const router = useRouter();
  const isPro = useIsPro();
  const [form, setForm] = useState<FormState>(() => ({
    ...DEFAULT_STATE,
    typeName: defaultTypeName ?? DEFAULT_STATE.typeName,
  }));
  const [isSaving, setIsSaving] = useState(false);
  // Tracks uploaded file metadata for File/Image types
  const [uploadedFile, setUploadedFile] = useState<UploadResult | null>(null);

  const selectedType = CREATABLE_TYPES.find((t) => t.name === form.typeName)!;
  const showUrl = form.typeName === "Link";
  const isFileType = FILE_TYPES.includes(form.typeName);
  // File/Image require an uploaded file; Link requires a URL; others just need a title
  const canSave =
    form.title.trim().length > 0 &&
    (!showUrl || form.url.trim().length > 0) &&
    (!isFileType || uploadedFile !== null);

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setForm({ ...DEFAULT_STATE, typeName: defaultTypeName ?? DEFAULT_STATE.typeName });
      setUploadedFile(null);
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      const tags = parseTagString(form.tags);

      const result = await createItem({
        typeName: form.typeName,
        title: form.title,
        description: form.description || null,
        content: form.content || null,
        url: form.url || null,
        language: form.language || null,
        tags,
        collectionIds: form.collectionIds,
        // Attach R2 file metadata for File/Image types
        fileUrl: uploadedFile?.fileUrl ?? null,
        fileName: uploadedFile?.fileName ?? null,
        fileSize: uploadedFile?.fileSize ?? null,
      });

      if (!result.success) {
        toast.error(extractActionError(result.error));
        return;
      }

      toast.success("Item created");
      handleOpenChange(false);
      router.refresh();
    } catch {
      toast.error("Failed to create item");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] grid-rows-[auto_1fr_auto] overflow-hidden transition-all duration-200">
        <DialogHeader>
          <DialogTitle>New Item</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto pr-1 -mr-1 min-h-0">
          {/* Type selector */}
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
            {CREATABLE_TYPES.map((type) => {
              const Icon = ICON_MAP[type.icon] ?? File;
              const isSelected = form.typeName === type.name;
              const isLocked = isPro === false && FILE_TYPES.includes(type.name);
              return (
                <button
                  key={type.name}
                  type="button"
                  disabled={isLocked}
                  title={isLocked ? "Pro feature" : undefined}
                  onClick={() => setForm((s) => ({ ...s, typeName: type.name }))}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-md border p-2.5 text-xs font-medium transition-colors cursor-pointer",
                    isLocked && "opacity-40 cursor-not-allowed",
                    isSelected
                      ? "border-transparent"
                      : "border-border text-muted-foreground hover:bg-muted/50",
                  )}
                  style={
                    isSelected
                      ? {
                          backgroundColor: type.color + "20",
                          color: type.color,
                          borderColor: type.color + "40",
                        }
                      : undefined
                  }
                >
                  <Icon
                    className="w-4 h-4"
                    style={isSelected ? { color: type.color } : undefined}
                  />
                  {type.name}
                </button>
              );
            })}
          </div>

          <FormField label="Title" required>
            <input
              className={INPUT_CLASS}
              placeholder={`${selectedType.name} title`}
              value={form.title}
              onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
              autoFocus
            />
          </FormField>

          <ItemFormFields
            typeName={form.typeName}
            values={form}
            onChange={(patch) => setForm((s) => ({ ...s, ...patch }))}
            file={uploadedFile}
            onFileChange={setUploadedFile}
            markRequired
          />
        </div>

        {/* Actions — outside the scroll area so they stay visible */}
        <div className="flex justify-end gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenChange(false)}
            disabled={isSaving}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={isSaving || !canSave}
            className="cursor-pointer"
          >
            <Plus />
            {isSaving ? "Creating…" : "Create"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── TopBar "New Item" button (self-contained) ────────────────────────────────

export default function NewItemDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)} className="cursor-pointer">
        <Plus className="size-4" />
        <span className="hidden sm:inline">New Item</span>
      </Button>
      <NewItemDialogContent open={open} onOpenChange={setOpen} />
    </>
  );
}
