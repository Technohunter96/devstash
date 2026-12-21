"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CONTENT_TYPES, LANGUAGE_TYPES, CODE_TYPES, MARKDOWN_TYPES, FILE_TYPES } from "@/lib/constants/item-types";
import type { ItemFormValues } from "@/types/item-form";
import FormField, { INPUT_CLASS } from "./FormField";
import CodeEditor from "./CodeEditor";
import MarkdownEditor from "./MarkdownEditor";
import LanguageSelect from "./LanguageSelect";
import FileUpload, { type UploadResult } from "./FileUpload";
import CollectionMultiSelect from "./CollectionMultiSelect";
import SuggestTags from "./SuggestTags";
import SuggestDescription from "./SuggestDescription";
import TagInput from "./TagInput";

interface ItemFormFieldsProps {
  typeName: string;
  values: ItemFormValues;
  // Callers own the state; this merges a partial update into it
  onChange: (patch: Partial<ItemFormValues>) => void;
  file: UploadResult | null;
  onFileChange: (file: UploadResult | null) => void;
  // Marks URL and File as required (New Item dialog)
  markRequired?: boolean;
  // Grow the description textarea with its content instead of a fixed 2 rows
  autoResizeDescription?: boolean;
  // AI Explain / Optimize buttons in the editors (item drawer only)
  explain?: ComponentProps<typeof CodeEditor>["explain"];
  optimize?: ComponentProps<typeof MarkdownEditor>["optimize"];
  // Replaces the upload control, e.g. a read-only preview when uploads are locked for free users
  fileSlot?: ReactNode;
}

// Renders a fragment so the parent's `space-y-*` spacing applies between the fields
export default function ItemFormFields({
  typeName,
  values,
  onChange,
  file,
  onFileChange,
  markRequired = false,
  autoResizeDescription = false,
  explain,
  optimize,
  fileSlot,
}: ItemFormFieldsProps) {
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = descriptionRef.current;
    if (!autoResizeDescription || !el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [values.description, autoResizeDescription]);

  const showContent = CONTENT_TYPES.includes(typeName);
  const showLanguage = LANGUAGE_TYPES.includes(typeName);
  const showUrl = typeName === "Link";
  const isCodeType = CODE_TYPES.includes(typeName);
  const isMarkdownType = MARKDOWN_TYPES.includes(typeName);
  const isFileType = FILE_TYPES.includes(typeName);

  return (
    <>
      <FormField
        label="Description"
        action={
          <SuggestDescription
            title={values.title}
            content={values.content}
            url={values.url}
            fileName={file?.fileName ?? ""}
            language={values.language}
            typeName={typeName}
            tags={values.tags}
            onDescriptionChange={(description) => onChange({ description })}
          />
        }
      >
        <textarea
          ref={descriptionRef}
          className={cn(
            INPUT_CLASS,
            "leading-relaxed resize-none",
            autoResizeDescription && "overflow-hidden min-h-[36px]",
          )}
          placeholder="Optional description"
          rows={autoResizeDescription ? undefined : 2}
          value={values.description}
          onChange={(e) => onChange({ description: e.target.value })}
        />
      </FormField>

      {/* Above content so syntax highlighting follows the selection */}
      {showLanguage && (
        <FormField label="Language">
          <LanguageSelect value={values.language} onChange={(language) => onChange({ language })} />
        </FormField>
      )}

      {showContent && (
        <FormField label="Content">
          {isCodeType && (
            <CodeEditor
              value={values.content}
              language={values.language || undefined}
              onChange={(content) => onChange({ content })}
              explain={explain}
            />
          )}
          {isMarkdownType && (
            <MarkdownEditor
              value={values.content}
              onChange={(content) => onChange({ content })}
              optimize={optimize}
            />
          )}
        </FormField>
      )}

      {showUrl && (
        <FormField label="URL" required={markRequired}>
          <input
            className={INPUT_CLASS}
            placeholder="https://…"
            type="url"
            value={values.url}
            onChange={(e) => onChange({ url: e.target.value })}
          />
        </FormField>
      )}

      {isFileType && (
        <FormField label={typeName === "Image" ? "Image" : "File"} required={markRequired}>
          {fileSlot ?? (
            <FileUpload typeName={typeName as "File" | "Image"} value={file} onChange={onFileChange} />
          )}
        </FormField>
      )}

      <FormField
        label="Tags"
        action={
          <SuggestTags
            title={values.title}
            content={values.content}
            language={values.language}
            typeName={typeName}
            tags={values.tags}
            onTagsChange={(tags) => onChange({ tags })}
          />
        }
      >
        <TagInput value={values.tags} onChange={(tags) => onChange({ tags })} />
      </FormField>

      <FormField label="Collections">
        <CollectionMultiSelect
          selectedIds={values.collectionIds}
          onChange={(collectionIds) => onChange({ collectionIds })}
        />
      </FormField>
    </>
  );
}
