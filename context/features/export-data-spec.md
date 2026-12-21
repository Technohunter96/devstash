# Data Export (JSON)

## Overview

Every user can download all of their data from Settings (GDPR access/portability, trust, no lock-in) — export is deliberately not a Pro feature. The pricing page, `/upgrade` and `project-overview.md` used to promise "Export (JSON/ZIP)" as a Pro perk while nothing was implemented. This feature is delivered in two phases: **Phase 1 — JSON export** (this spec's scope), **Phase 2 — ZIP with uploaded files** (separate follow-up, only if wanted).

## Phase 1 — JSON export

### Requirements

- `GET /api/export` route handler — a file download needs `Content-Disposition`, which is one of the cases `coding-standards.md` reserves for API routes
- Guards, in this order: `auth()` → 401, rate limit → 429 with `Retry-After` (no plan check — every signed-in user may export)
- Response: `Content-Type: application/json`, `Content-Disposition: attachment; filename="devstash-export-YYYY-MM-DD.json"`
- New `export` rate limit in `src/lib/rate-limit.ts` (suggested: 5 per hour per user ID); fails open like the others
- `getExportData(userId)` in `src/lib/db/export.ts` — ownership-scoped Prisma queries (items with type name + tags + collection IDs, collections); shaping lives in a pure `buildExportPayload()` in `src/lib/export.ts` (no prisma import) so it is unit tested without mocking
- "Export data" card in `/settings` (`src/components/settings/ExportDataCard.tsx`): a Download button for everyone (`fetch` + blob download, loading state, toast on error)
- Unit tests for `buildExportPayload` and the route's guard order (401 / 429 / 200 / 500)

### Export format

```json
{
  "version": 1,
  "exportedAt": "2026-12-21T19:40:00.000Z",
  "items": [
    {
      "id": "…", "title": "…", "description": null,
      "type": "Snippet",
      "content": "…", "url": null, "language": "typescript",
      "fileName": null, "fileSize": null,
      "isFavorite": false, "isPinned": true,
      "tags": ["react", "hooks"],
      "collectionIds": ["…"],
      "createdAt": "…", "updatedAt": "…", "lastUsedAt": "…"
    }
  ],
  "collections": [
    { "id": "…", "name": "…", "description": null, "isFavorite": false, "createdAt": "…", "updatedAt": "…" }
  ]
}
```

- Items link to collections by ID, so the file can be re-imported later without losing the many-to-many relation
- **Never** include: password hash, Stripe IDs, `stripePriceId`, `editorPreferences`, OAuth `Account`/`Session` rows, other users' data
- File/Image items export their metadata (`fileName`, `fileSize`) but **not** `fileUrl` and not the file bytes — those arrive with Phase 2

### Notes

- Everything is scoped by `userId` from the session; the route accepts no user-supplied IDs (no IDOR surface)
- Whole payload is built in memory. Fine for text data (tens of thousands of items); Phase 2 must stream instead
- Vercel limits a non-streaming function response to about 4.5 MB — verify against the current Vercel docs before launch; if a heavy user could exceed it, stream the JSON (`ReadableStream`) instead of returning one string
- Pricing copy: "Export your data" is removed from the Pro feature lists (`PricingSection.tsx`, `UpgradePlans.tsx`) because it is no longer a paid perk; `project-overview.md` lists JSON export for all users and ZIP-with-files as planned
- Manual check: export as a free and as a Pro user (file downloads, opens, contains all item types and tags), logged-out `GET /api/export` → 401, and no secrets in the file

## Phase 2 — ZIP with uploaded files (not in this feature)

Listed here so the cost is known before deciding:

- ZIP archive: `export.json` + `files/<itemId>-<fileName>` for every File/Image item
- Needs a streaming ZIP writer (e.g. `fflate` or `archiver`) — bytes from R2 must be piped straight into the response, never buffered whole (files are up to 10 MB each, a Pro user may have hundreds)
- Store-only (no compression) — images and most uploads are already compressed, so compression just burns CPU
- Needs `maxDuration` set for the route and a sensible cap or progress strategy; a very large library may outlive one function invocation — the robust alternative is a background job that writes the ZIP to R2 and e-mails/returns a signed link, which is a much larger feature
- R2 egress is free; Vercel function duration and data transfer are the real cost drivers
- Missing/failed R2 objects must be skipped and listed in the export (e.g. `export-warnings.txt`) instead of failing the whole archive
