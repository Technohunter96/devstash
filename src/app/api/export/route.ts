// GET /api/export — JSON download of the user's items, collections and tags

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { getExportData } from "@/lib/db/export";
import { exportFileName } from "@/lib/export";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rateLimit = await checkRateLimit("export", session.user.id);
  if (!rateLimit.success) return rateLimitResponse(rateLimit.retryAfter);

  try {
    const payload = await getExportData(session.user.id);

    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${exportFileName()}"`,
        // The file contains private data — never let a shared cache keep it
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[export] Failed to build export:", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
