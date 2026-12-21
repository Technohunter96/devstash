// Shape of the downloaded JSON file; bump `version` on any breaking change to it
export interface ExportedItem {
  id: string;
  title: string;
  description: string | null;
  type: string;
  content: string | null;
  url: string | null;
  language: string | null;
  fileName: string | null;
  fileSize: number | null;
  isFavorite: boolean;
  isPinned: boolean;
  tags: string[];
  collectionIds: string[];
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
}

export interface ExportedCollection {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  items: ExportedItem[];
  collections: ExportedCollection[];
}
