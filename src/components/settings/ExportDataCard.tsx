"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const FALLBACK_FILE_NAME = "devstash-export.json";

// Reads the server-chosen name so the date in it matches the export time
function fileNameFrom(res: Response): string {
  const match = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "");
  return match?.[1] ?? FALLBACK_FILE_NAME;
}

export default function ExportDataCard() {
  const [loading, setLoading] = useState(false);

  // fetch instead of a plain link, so a 429/500 becomes a toast instead of navigating to raw JSON
  async function handleExport() {
    setLoading(true);
    try {
      const res = await fetch("/api/export");
      if (!res.ok) {
        const body: { error?: string } = await res.json().catch(() => ({}));
        toast.error(body.error ?? "Export failed. Please try again.");
        return;
      }

      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = fileNameFrom(res);
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Export downloaded");
    } catch {
      toast.error("Export failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <h2 className="text-base font-semibold">Export data</h2>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm font-medium">Download your data</p>
          <p className="text-sm text-muted-foreground">
            A JSON file with all your items, collections and tags. Uploaded files are not included.
          </p>
        </div>
        <Button
          variant="outline"
          className="cursor-pointer gap-2 shrink-0"
          disabled={loading}
          onClick={handleExport}
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          {loading ? "Exporting..." : "Export JSON"}
        </Button>
      </div>
    </Card>
  );
}
