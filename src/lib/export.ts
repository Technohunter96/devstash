// Pure shaping of DB rows into the export file — no prisma/auth imports so it is testable directly.
// It builds each object field by field on purpose: anything not listed here (fileUrl, userId, …)
// can never leak into the download, even if a query starts selecting more columns.
import type { ExportPayload } from "@/types/export";

export interface ExportItemRow {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string | null;
  language: string | null;
  fileName: string | null;
  fileSize: number | null;
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastUsedAt: Date | null;
  itemType: { name: string };
  tags: { name: string }[];
  collections: { collectionId: string }[];
}

export interface ExportCollectionRow {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function buildExportPayload(
  items: ExportItemRow[],
  collections: ExportCollectionRow[],
  now: Date = new Date()
): ExportPayload {
  return {
    version: 1,
    exportedAt: now.toISOString(),
    items: items.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      type: item.itemType.name,
      content: item.content,
      url: item.url,
      language: item.language,
      fileName: item.fileName,
      fileSize: item.fileSize,
      isFavorite: item.isFavorite,
      isPinned: item.isPinned,
      tags: item.tags.map((tag) => tag.name),
      collectionIds: item.collections.map((c) => c.collectionId),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
      lastUsedAt: item.lastUsedAt ? item.lastUsedAt.toISOString() : null,
    })),
    collections: collections.map((collection) => ({
      id: collection.id,
      name: collection.name,
      description: collection.description,
      isFavorite: collection.isFavorite,
      createdAt: collection.createdAt.toISOString(),
      updatedAt: collection.updatedAt.toISOString(),
    })),
  };
}

export function exportFileName(now: Date = new Date()): string {
  return `devstash-export-${now.toISOString().slice(0, 10)}.json`;
}
