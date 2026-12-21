// Field values shared by the New Item dialog and the item drawer edit mode
export interface ItemFormValues {
  title: string;
  description: string;
  content: string;
  url: string;
  language: string;
  tags: string; // comma-separated
  collectionIds: string[];
}
