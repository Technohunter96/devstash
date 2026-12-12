"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star, Pin, Copy, Check, File } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, timeAgo } from "@/lib/utils";
import { ICON_MAP } from "@/lib/constants/icon-map";
import { useItemDrawer } from "./ItemDrawerProvider";
import { useCopyToClipboard } from "@/lib/hooks/use-copy-to-clipboard";
import { toggleItemFavorite } from "@/actions/items";

interface Item {
  id: string;
  title: string;
  description?: string | null;
  contentType: "TEXT" | "URL" | "FILE";
  content?: string | null;
  url?: string | null;
  language?: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  lastUsedAt: Date | null;
  itemType: {
    name: string;
    icon: string;
    color: string;
  };
  tags?: { id: string; name: string }[];
}

// Tags stay on a single row, and that row (plus the description line) is always reserved,
// so cards with and without tags/description share one height
const MAX_VISIBLE_TAGS = 3;

export default function ItemCard({ item }: { item: Item }) {
  const router = useRouter();
  const { copied, copy } = useCopyToClipboard();
  const { open } = useItemDrawer();
  const [isFavorite, setIsFavorite] = useState(item.isFavorite);
  const Icon = ICON_MAP[item.itemType.icon] ?? File;
  const copyableContent = item.content ?? item.url;

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (copyableContent) copy(copyableContent);
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const result = await toggleItemFavorite(item.id);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setIsFavorite(result.isFavorite);
    router.refresh();
  };

  return (
    <Card
      className="group relative cursor-pointer hover:border-muted-foreground/50 transition-colors border-l-[3px]"
      style={{ borderLeftColor: item.itemType.color }}
      onClick={() => open(item.id)}
    >
      <CardContent className="flex items-start gap-3 px-4 py-3">
        <div className="flex flex-col items-center gap-1 shrink-0 w-12">
          <div className="rounded-md p-1.5" style={{ backgroundColor: item.itemType.color + "20" }}>
            <Icon className="w-4 h-4" style={{ color: item.itemType.color }} />
          </div>
          <span
            className="text-[9px] font-medium leading-none"
            style={{ color: item.itemType.color }}
          >
            {item.itemType.name}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            {item.isPinned && <Pin className="w-3 h-3 text-muted-foreground shrink-0" />}
            <span className="font-medium text-base truncate">{item.title}</span>
            {item.lastUsedAt && (
              <span className="text-[10px] text-muted-foreground ml-auto shrink-0">
                {timeAgo(item.lastUsedAt)}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 min-h-4">{item.description}</p>
          <div className="flex flex-nowrap gap-1.5 mt-2.5 h-5 overflow-hidden">
            {item.tags?.slice(0, MAX_VISIBLE_TAGS).map((tag) => (
              // Text sits in its own span: `truncate` on the flex badge itself can't ellipsize,
              // and the badge's justify-center would clip the start of an overflowing label
              <Badge key={tag.id} variant="secondary" className="shrink-0 max-w-28">
                <span className="truncate">{tag.name}</span>
              </Badge>
            ))}
            {item.tags && item.tags.length > MAX_VISIBLE_TAGS && (
              <Badge variant="secondary" className="shrink-0">
                +{item.tags.length - MAX_VISIBLE_TAGS}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={isFavorite ? "Unfavorite" : "Favorite"}
        className={cn(
          "absolute top-2 right-2 transition-opacity",
          isFavorite ? "opacity-100" : "opacity-0 group-hover:opacity-100",
        )}
        onClick={handleToggleFavorite}
      >
        <Star className={cn("w-3.5 h-3.5", isFavorite && "fill-yellow-400 text-yellow-400")} />
      </Button>
      {copyableContent && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={copied ? "Copied" : "Copy"}
          className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-green-500" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
          )}
        </Button>
      )}
    </Card>
  );
}
