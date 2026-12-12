import { z } from "zod";

// Optional text field: trimmed, empty/missing values are stored as null
export const nullableTrimmed = z
  .string()
  .trim()
  .nullable()
  .optional()
  .transform((v) => v?.trim() || null);
