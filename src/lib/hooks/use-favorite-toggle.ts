"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type ToggleFavoriteResult =
  | { success: true; isFavorite: boolean }
  | { success: false; error: string };

// Shared favorite toggle for item and collection cards: local state seeded from the server prop,
// then router.refresh() so listings (e.g. /favorites, the sidebar) pick up the new value
export function useFavoriteToggle(
  toggleAction: (id: string) => Promise<ToggleFavoriteResult>,
  id: string,
  initialIsFavorite: boolean,
) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isToggling, setIsToggling] = useState(false);

  const toggle = async () => {
    setIsToggling(true);
    try {
      const result = await toggleAction(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setIsFavorite(result.isFavorite);
      router.refresh();
    } catch {
      toast.error("Failed to update favorite");
    } finally {
      setIsToggling(false);
    }
  };

  return { isFavorite, isToggling, toggle };
}
