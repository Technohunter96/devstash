import { prisma } from "@/lib/prisma";
import { buildExportPayload } from "@/lib/export";
import type { ExportPayload } from "@/types/export";

// Everything is scoped by userId; nothing user-supplied reaches the where clauses
export async function getExportData(userId: string): Promise<ExportPayload> {
  const [items, collections] = await Promise.all([
    prisma.item.findMany({
      where: { userId },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        title: true,
        description: true,
        content: true,
        url: true,
        language: true,
        fileName: true,
        fileSize: true,
        isFavorite: true,
        isPinned: true,
        createdAt: true,
        updatedAt: true,
        lastUsedAt: true,
        itemType: { select: { name: true } },
        tags: { select: { name: true } },
        collections: { select: { collectionId: true } },
      },
    }),
    prisma.collection.findMany({
      where: { userId },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: {
        id: true,
        name: true,
        description: true,
        isFavorite: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  return buildExportPayload(items, collections);
}
