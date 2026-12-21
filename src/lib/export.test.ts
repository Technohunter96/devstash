import { describe, it, expect } from "vitest";
import { buildExportPayload, exportFileName, type ExportItemRow, type ExportCollectionRow } from "./export";

const NOW = new Date("2026-12-21T19:40:00.000Z");

const ITEM: ExportItemRow = {
  id: "item-1",
  title: "useDebounce",
  description: "Debounce hook",
  content: "export function useDebounce() {}",
  url: null,
  language: "typescript",
  fileName: null,
  fileSize: null,
  isFavorite: true,
  isPinned: false,
  createdAt: new Date("2026-01-01T10:00:00.000Z"),
  updatedAt: new Date("2026-01-02T10:00:00.000Z"),
  lastUsedAt: new Date("2026-01-03T10:00:00.000Z"),
  itemType: { name: "Snippet" },
  tags: [{ name: "react" }, { name: "hooks" }],
  collections: [{ collectionId: "col-1" }],
};

const COLLECTION: ExportCollectionRow = {
  id: "col-1",
  name: "React Patterns",
  description: null,
  isFavorite: false,
  createdAt: new Date("2026-01-01T09:00:00.000Z"),
  updatedAt: new Date("2026-01-01T09:30:00.000Z"),
};

describe("buildExportPayload", () => {
  it("sets the format version and export timestamp", () => {
    const payload = buildExportPayload([], [], NOW);
    expect(payload).toEqual({ version: 1, exportedAt: "2026-12-21T19:40:00.000Z", items: [], collections: [] });
  });

  it("flattens type, tags and collection links and serializes dates", () => {
    const [item] = buildExportPayload([ITEM], [COLLECTION], NOW).items;
    expect(item).toMatchObject({
      id: "item-1",
      type: "Snippet",
      tags: ["react", "hooks"],
      collectionIds: ["col-1"],
      createdAt: "2026-01-01T10:00:00.000Z",
      updatedAt: "2026-01-02T10:00:00.000Z",
      lastUsedAt: "2026-01-03T10:00:00.000Z",
    });
  });

  it("keeps a missing lastUsedAt as null", () => {
    const [item] = buildExportPayload([{ ...ITEM, lastUsedAt: null }], [], NOW).items;
    expect(item.lastUsedAt).toBeNull();
  });

  it("exports collections with their own fields", () => {
    const { collections } = buildExportPayload([], [COLLECTION], NOW);
    expect(collections).toEqual([
      {
        id: "col-1",
        name: "React Patterns",
        description: null,
        isFavorite: false,
        createdAt: "2026-01-01T09:00:00.000Z",
        updatedAt: "2026-01-01T09:30:00.000Z",
      },
    ]);
  });

  it("exports file metadata but never the file URL or the owner", () => {
    const fileRow = {
      ...ITEM,
      fileName: "report.pdf",
      fileSize: 1024,
      fileUrl: "https://r2.example.com/user-1/report.pdf",
      userId: "user-1",
    } as ExportItemRow;
    const [item] = buildExportPayload([fileRow], [], NOW).items;
    expect(item.fileName).toBe("report.pdf");
    expect(item.fileSize).toBe(1024);
    expect(item).not.toHaveProperty("fileUrl");
    expect(item).not.toHaveProperty("userId");
    expect(JSON.stringify(item)).not.toContain("r2.example.com");
  });
});

describe("exportFileName", () => {
  it("includes the export date", () => {
    expect(exportFileName(NOW)).toBe("devstash-export-2026-12-21.json");
  });
});
