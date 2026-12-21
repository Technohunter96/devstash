# Current Feature

## Status

<!-- Not Started|In Progress|Completed -->

Not Started

## Goals

<!-- What does success look like? -->

## Notes

<!-- Any extra notes -->

## History

<!-- Keep this updated. Earliest to latest -->

### 2026-04-08 — Initial Next.js & Tailwind Setup

- Created Next.js project with Tailwind CSS v4
- Removed default Next.js boilerplate (SVGs, demo page content)
- Added `CLAUDE.md` and `context/` directory with project documentation
- Pushed to GitHub: https://github.com/Technohunter96/devstash.git

### 2026-04-09 — Dashboard UI Phase 1 Completed

- Initialized ShadCN UI with Button and Input components
- Created dashboard route at `/dashboard` with layout
- Dark mode set as default (`dark` class on `html`)
- TopBar with DevStash logo/title, centered search (Ctrl+K shortcut), and New Item button
- Placeholder sidebar and main area

### 2026-04-09 — Dashboard UI Phase 2 Completed

- Collapsible sidebar (icon-only when collapsed on desktop, overlay drawer on mobile)
- Item type links to `/items/TYPE` with color-coded icons, counts, and PRO badge
- Collections section collapsible as a whole, with Favourites and All Collections subsections
- Favourite collections show star icon + item count; All Collections indented with item count
- User avatar area at bottom with name, email, and settings icon
- Mobile hamburger button in TopBar to open sidebar drawer
- New Collection button moved to TopBar (outline style) beside New Item
- Buttons icon-only on mobile (`sm:` breakpoint)
- TopBar background changed to `bg-background` for visual consistency

### 2026-04-09 — Dashboard UI Phase 3 Completed

- 4 stats cards (total items, collections, favourite items/collections) using Card component
- Collections section with item type icons, sorted by updatedAt, View all link
- Pinned Items section
- Recent Items section sorted by lastUsedAt, View all link
- CollectionCard as standalone `"use client"` component with `router.push`
- ItemCard as `"use client"` with hover copy button, prepared for `useItemDrawer` context
- Collections, Items, PinnedItems, StatsCards as server components
- shadcn Card component installed
- Mock data extended with `itemTypes` per collection and `isPinned` on 2 items

### 2026-04-14 — Neon PostgreSQL + Prisma 7 Setup Completed

- Upgraded Node.js to v24.14.1 (Prisma 7 requires 20.19+)
- Installed Prisma 7 with `@prisma/adapter-neon` and `@neondatabase/serverless`
- Schema with all models: User, Item, ItemType, Collection, ItemCollection, Tag, NextAuth models
- All tables and columns use snake_case via `@@map` / `@map`
- `prisma.config.ts` for datasource URL and seed command (Prisma 7 requirement)
- `src/lib/prisma.ts` singleton using `PrismaNeon` driver adapter
- `prisma/seed.ts` for system item types
- 2 migrations: `init` + `snake_case_column_names`
- `src/generated/` added to `.gitignore`

### 2026-04-14 — Seed Data Completed

- Added `password` field to User model with migration
- Demo user: `demo@devstash.io`, bcryptjs 12 rounds
- 7 system item types seeded
- 5 collections with 16 items total:
  - React Patterns: 3 snippets (custom hooks, component patterns, utils)
  - AI Workflows: 3 prompts (code review, docs generation, refactoring)
  - DevOps: 1 snippet, 1 command, 2 links
  - Terminal Commands: 4 commands (git, docker, process, npm)
  - Design Resources: 4 links (Tailwind, shadcn, Radix, Lucide)
- Seed is idempotent — skips existing records

### 2026-04-17 — Dashboard Collections — Real Data Completed

- Created `src/lib/db/collections.ts` with `getRecentCollections(userId, limit)` function
- Collections fetched from Neon DB via Prisma — includes item types and item count per collection
- Dominant color computed from most-used item type in each collection (application layer, no DB change)
- `CollectionCard` updated with `border-l-[3px]` accent using dominant color via inline style
- Dashboard page made `async` — queries demo user by email, passes real collections to components
- Collection stats (`totalCollections`, `favoriteCollections`) now derived from real DB data

### 2026-04-17 — Stats & Sidebar — Real Data Completed

- Created `src/lib/db/sidebar.ts` with `getSidebarItemTypes` and `getSidebarCollections` functions
- `getSidebarItemTypes` fetches system item types from DB with per-user item counts; File/Image sorted to bottom
- `getSidebarCollections` fetches collections ordered by favourite first, then updatedAt; includes dominant color
- Created `src/components/dashboard/DashboardShell.tsx` — client shell with sidebar open/collapsed state
- `layout.tsx` converted to async server component — fetches sidebar data, renders DashboardShell
- `Sidebar.tsx` updated to accept real data as props, removed mock data dependency
- Non-favourite collections show colored circle based on dominant item type instead of folder icon
- "View all collections →" link added below collections list
- Favourites and Recents sections aligned (same left indent, bigger gap between sections)

### 2026-04-17 — Dashboard Items — Real Data Completed

- Created `src/lib/db/items.ts` with `getPinnedItems`, `getRecentItems`, `getItemStats` functions
- Dashboard page updated — all data fetched from Neon DB via `Promise.all`, mock data removed
- Pinned Items section hidden when no pinned items exist
- Stats cards (Total Items, Favourite Items) now use real DB counts
- Items layout changed from 3-column grid to full-width list
- "Items" section renamed to "Recent" with clock icon; "Pinned" section has pin icon
- ItemCard: time ago displayed top-right, favourite star shown next to title when `isFavorite = true`
- Seed updated with `lastUsedAt` values per item (minutes/hours/days ago) and `isFavorite` support

### 2026-04-26 — Add Pro Badge to Sidebar Completed

- Installed ShadCN UI Badge component (`src/components/ui/badge.tsx`)
- Replaced custom PRO `<span>` in `Sidebar.tsx` with `<Badge variant="secondary">`
- Badge displayed immediately after item name (File, Image) with count pushed to the right

### 2026-04-26 — Code Review Quick Wins Completed

- Root `/` redirects to `/dashboard` instead of rendering bare `<h1>`
- `DATABASE_URL` explicit runtime throw in `src/lib/prisma.ts`; removed localhost fallback in `prisma.config.ts`
- `timeAgo` extracted to `src/lib/utils.ts` (removed from `ItemCard.tsx`)
- Shared `ICON_MAP` extracted to `src/lib/icon-map.ts` — removed 3 duplicate definitions across `ItemCard.tsx`, `CollectionCard.tsx`, `Sidebar.tsx`
- `getSidebarItemTypes` N+1 fixed: replaced item-ID `include` with `_count` aggregate
- `getCollectionStats()` added to `collections.ts` — `totalCollections`/`favoriteCollections` now from dedicated DB counts, not limited fetch
- 6 performance indexes added via Prisma migration `20260426121420_add_performance_indexes`: composite indexes on `Item (userId+lastUsedAt, userId+isPinned, userId+isFavorite)`, `Collection (userId+updatedAt, userId+isFavorite+updatedAt)`, `ItemCollection (collectionId)`
- `loading.tsx` skeleton and `error.tsx` boundary added for `/dashboard` route; `skeleton` shadcn component installed
- Sidebar collapse button: `cursor-pointer` + `PanelLeftClose`/`PanelLeftOpen` Lucide icons
- code-scanner agent extended with `### 4. Database Schema` and `### 5. Next.js Route Completeness` audit sections

### 2026-04-30 — Auth Setup — NextAuth + GitHub Provider Completed

- Installed `next-auth@beta` and `@auth/prisma-adapter`
- Created `src/auth.config.ts` — edge-compatible config with GitHub provider only
- Created `src/auth.ts` — PrismaAdapter, JWT session strategy, `user.id` populated via session callback
- Created `src/app/api/auth/[...nextauth]/route.ts` — GET/POST handlers exported from auth.ts
- Created `src/proxy.ts` — named export protecting `/dashboard/:path*` routes, redirects unauthenticated to sign-in
- Created `src/types/next-auth.d.ts` — extends `Session` type with `user.id`

### 2026-05-01 — Auth Credentials — Email/Password Provider Completed

- Updated `src/auth.config.ts` — added Credentials provider with `authorize: () => null` placeholder (edge runtime neumí bcrypt)
- Updated `src/auth.ts` — plný Credentials provider s `bcrypt.compare` validací a DB lookupem uživatele
- Created `src/app/api/auth/register/route.ts` — POST endpoint pro registraci: validace polí, kontrola duplicit, bcrypt hash (12 rounds), vytvoření uživatele

### 2026-05-01 — Auth UI — Sign In, Register & Sign Out Completed

- Created `src/app/sign-in/page.tsx` — server component with `Suspense` wrapper
- Created `src/components/auth/sign-in-form.tsx` — client form with email/password, GitHub OAuth button, error display
- Created `src/app/register/page.tsx` — server component
- Created `src/components/auth/register-form.tsx` — client form with name/email/password/confirm, validation, redirect to sign-in on success
- Created `src/components/ui/user-avatar.tsx` — reusable avatar: GitHub image or initials fallback
- Created `src/components/icons/github-icon.tsx` — standalone GitHub SVG icon component
- Updated `Sidebar.tsx` — real session user in bottom area, avatar with initials/image, dropdown with Profile link and red Sign out button
- Updated `layout.tsx` — fetches user from session via `auth()` instead of hardcoded demo email
- Updated `auth.ts` — added `pages: { signIn: "/sign-in" }`; `auth.config.ts` — removed redundant `pages` (middleware redirects manually)
- Updated `proxy.ts` — redirects unauthenticated users to `/sign-in`
- Updated `next.config.ts` — added `avatars.githubusercontent.com` to `remotePatterns` for `next/image`
- Added `cursor-pointer` to `Button` component globally; same added to custom plain buttons in sidebar
- Updated `coding-standards.md` — pages must be server components, `cursor-pointer` required on all interactive elements

### 2026-05-07 — Email Verification on Register Completed

- Installed Resend SDK; created `src/lib/resend.ts`, `src/lib/tokens.ts`, `src/lib/email.ts` (styled HTML template)
- Updated register route — generates token, sends verification email (graceful fallback on send failure)
- Added `POST /api/auth/resend-verification` — resends email for unverified accounts
- Created `(auth)` route group with shared layout; moved all auth pages into it (sign-in, register, verify-email, verify-email-sent)
- Created `/verify-email` — validates token, sets `emailVerified`, redirects to `/email-verified`
- Created `/email-verified` — success page with Sign in button
- Created `/verify-email-sent` — shows email address, inline "resend email" link (`ResendVerificationButton`)
- Updated `auth.ts` — jwt callback reads `emailVerified` from DB; session exposes it
- Updated `proxy.ts` — edge-compatible using `authConfig`; added `callbackUrl` on redirect
- Updated `dashboard/layout.tsx` — redirects unverified users to `/verify-email-sent?email=...`
- `RESEND_TEST_EMAIL` in `.env` for local dev (Resend sandbox restriction — replace `from` with verified domain before launch)

### 2026-05-07 — Email Verification Toggle Completed

- Created `src/lib/feature-flags.ts` with `isEmailVerificationEnabled()` — reads `EMAIL_VERIFICATION_ENABLED` env var, defaults to `false`
- Register route: when disabled, sets `emailVerified: new Date()` on user create and skips token/email logic
- `dashboard/layout.tsx`: unverified redirect wrapped in `isEmailVerificationEnabled()` check
- Removed `RESEND_TEST_EMAIL` workaround from `src/lib/email.ts` and `.env` — no longer needed
- Added `EMAIL_VERIFICATION_ENABLED=false` to `.env` and `.env.example`

### 2026-05-08 — Forgot Password Completed

- Refactored `src/lib/tokens.ts` — shared `createToken(identifier, ttlMs)` helper; added `createPasswordResetToken` (1h TTL, `password-reset:` identifier prefix) and helper functions `isPasswordResetToken`, `emailFromPasswordResetIdentifier`
- Added `sendPasswordResetEmail` to `src/lib/email.ts` with matching HTML template
- Created `POST /api/auth/forgot-password` — generates token, sends email; always returns 200 (no account enumeration); only processes accounts with `password` set (Credentials only)
- Created `POST /api/auth/reset-password` — validates token prefix + expiry, updates password (bcrypt 12 rounds), deletes token (single-use); returns descriptive 400 on invalid/expired token
- Created `/forgot-password` page + `ForgotPasswordForm` — email input with in-form success state
- Created `/reset-password` page + `ResetPasswordForm` — new password + confirm, validates client-side, redirects to `/sign-in?reset=1` on success
- Updated `sign-in-form.tsx` — `Forgot password?` link right-aligned under password field; success message on `?reset=1`; GitHub button as small icon-only at bottom; `Register` link moved to very bottom

### 2026-05-08 — Profile Page Completed

- Created `/profile` route — `src/app/profile/layout.tsx` (auth + email verification check + DashboardShell) and `src/app/profile/page.tsx` (server component)
- `AccountInfoCard` — avatar, name, account type (Email/GitHub), email + member since with icons, separator, action buttons
- `ChangePasswordDialog` — inline dialog with current/new/confirm fields, eye toggle on all fields, same-password validation (client + server), success toast via Sonner
- `DeleteAccountDialog` — AlertDialog confirmation, redirects to `/sign-in` on success
- `ProfileStats` — two stat cards (Total Items, Collections) with colored icon squares; Items by Type grid showing all 7 system types (including 0-count), sorted by system order
- `POST /api/auth/change-password` — validates current password, same-password check, bcrypt 12 rounds
- `DELETE /api/auth/delete-account` — session-guarded, cascade delete via Prisma
- `src/lib/db/profile.ts` — `getProfileUser` (hasPassword flag), `getProfileStats` (all system types merged with user counts)
- Installed shadcn AlertDialog, Dialog, Label, Sonner; `<Toaster>` added to root layout (`top-right`, `richColors`)
- `sign-in-form.tsx` — toasts for `?reset=1` (password updated) and `?error=InvalidToken` (invalid verification link); strips query params via `router.replace` after firing
- `proxy.ts` — added `/profile` and `/profile/:path*` to middleware matcher

### 2026-05-08 — Rate Limiting for Auth Completed

- Created `src/lib/rate-limit.ts` — lazy Redis singleton, `checkRateLimit(type, identifier)`, `rateLimitResponse()`, `formatRetryTime()` helpers; fail open if Upstash unavailable
- Added `POST /api/auth/login-ratelimit` — IP-only pre-check (5 attempts / 15 min); prevents account lockout attacks from email enumeration
- Protected `register` (3/1h), `forgot-password` (3/1h), `reset-password` (5/15min), `resend-verification` (3/15min by IP+email) — all return 429 with `Retry-After` header and formatted retry time
- `sign-in-form.tsx` calls `/api/auth/login-ratelimit` before `signIn()`; shows descriptive error with retry time on 429
- `forgot-password-form.tsx` and `resend-verification-button.tsx` updated to display API error message instead of hardcoded fallback
- Collapsed sidebar user menu fixed: icon-only dropdown (`User`, `LogOut`) positioned `left-full` outside the 60px sidebar

### 2026-05-09 — Items List View Completed

- Created dynamic route `/items/[type]` (snippets, prompts, commands, notes, links, files, images)
- `src/app/items/[type]/layout.tsx` — auth-guarded layout with DashboardShell (same pattern as profile)
- `src/app/items/[type]/page.tsx` — server component: slug → type name resolution, `notFound()` for unknown slugs, two-column grid on `md+`
- `SLUG_TO_TYPE_NAME` map and `getItemsByType(userId, typeName)` added to `src/lib/db/items.ts`
- `/items/:path*` added to `proxy.ts` middleware matcher
- DevStash logo in TopBar wrapped in `<Link href="/dashboard">` for navigation back
- `description` field added to `DashboardItem` interface, `itemSelect`, and all 16 seed items
- `lastUsedAt @default(now())` added to schema via migration — new items always have a timestamp
- ItemCard redesigned: description below title, type name + icon as fixed-width (`w-12`) left column, badge removed from text area
- Card gap increased: `gap-3` in dashboard lists, `gap-4` on items page grid

### 2026-05-11 — Three-Column Item Grid Completed

- `/items/[type]` page grid updated from `md:grid-cols-2` to `md:grid-cols-2 lg:grid-cols-3`
- Responsive breakpoints: 1 column (mobile) → 2 columns (md, 768px+) → 3 columns (lg, 1024px+)
- Dashboard lists unchanged

### 2026-05-18 — Item Drawer Completed

- Installed shadcn Sheet component (`src/components/ui/sheet.tsx`)
- `getItemById(userId, itemId)` added to `src/lib/db/items.ts` — full item detail with tags and flattened collections (defaultType color)
- `GET /api/items/[id]` route with `auth()` guard and userId scoping (no IDOR)
- `ItemDrawerProvider` + `useItemDrawer()` context in `src/components/dashboard/ItemDrawerProvider.tsx` — manages open state, fetch, race condition guard via `requestIdRef`
- `ItemDrawer` component in `src/components/dashboard/ItemDrawer.tsx` — skeleton/error/body states; action bar (Favorite yellow, Pin blue, Copy functional, Edit, Delete right-aligned); sections: Description, Content (monospace block), URL (styled link card with type color), Tags, Collections
- `DashboardShell` wraps children in `ItemDrawerProvider` — drawer works on both `/dashboard` and `/items/[type]`
- `ItemCard` wired: `onClick={() => open(item.id)}`, copy button retains `e.stopPropagation()`
- Drawer width: `data-[side=right]:w-1/3` to correctly override base Sheet CSS specificity
- 6 unit tests for `getItemById` collection transformation (`src/lib/db/items.test.ts`)

### 2026-06-14 — Item Drawer Edit Mode Completed

- Edit button in action bar switches drawer to inline edit mode (same drawer, no navigation)
- Action bar replaced by Save and Cancel buttons in edit mode
- Editable fields for all types: Title (required), Description, Tags (comma-separated)
- Type-specific fields: Content (Snippet/Prompt/Command/Note), Language (Snippet/Command), URL (Link)
- Non-editable: item type, collections, created/updated dates
- `updateItem(itemId, data)` server action in `src/actions/items.ts` — Zod validation, `auth()` + ownership check, `{ success, data, error }` pattern
- `updateItemById(userId, itemId, data)` in `src/lib/db/items.ts` — tag handling: disconnect all + connect-or-create
- Save returns updated `ItemDetail` — drawer refreshes without a second fetch; `router.refresh()` updates cards in background
- Disable Save when title is empty (client-side guard)
- Cancel discards changes and returns to view mode
- Success and error toasts via Sonner
- 10 unit tests for `updateItem` in `src/actions/items.test.ts`

### 2026-06-14 — Item Delete Functionality Completed

- Delete button in item drawer action bar opens `ItemDeleteDialog` (shadcn AlertDialog)
- Dialog displays item title to prevent accidental deletion
- `deleteItem(itemId)` server action in `src/actions/items.ts` — `auth()` + ownership check, `{ success, error }` pattern
- `deleteItemById(userId, itemId)` in `src/lib/db/items.ts` — atomic `deleteMany` with userId scope (no IDOR, no race condition)
- `ItemDeleteDialog` extracted as standalone component (`src/components/dashboard/ItemDeleteDialog.tsx`) with 5 props
- `handleItemDeleted` in `ItemDrawerProvider` — invalidates in-flight fetch, resets drawer state, calls `router.refresh()`
- Success and error toasts via Sonner; spinner on Delete button during deletion
- 5 unit tests for `deleteItem` in `src/actions/items.test.ts`

### 2026-06-14 — Item Create Completed

- "New Item" button in TopBar opens `NewItemDialog` — self-contained component, owns its own trigger button
- Type selector: 5-column grid (Snippet, Prompt, Command, Note, Link); File/Image excluded (Pro)
- Conditional fields: Content for Snippet/Prompt/Command/Note; Language for Snippet/Command; URL for Link
- All types: Title (required), Description, Tags (comma-separated)
- `createItem(data)` server action in `src/actions/items.ts` — `CreateItemSchema` Zod validation, `auth()` + userId, `{ success, data, error }` pattern
- `createItemInDb(userId, data)` in `src/lib/db/items.ts` — `findFirstOrThrow` for ItemType, `connectOrCreate` tags, returns `ItemDetail` with empty collections
- On success: dialog closes + resets to `DEFAULT_STATE`, `router.refresh()`, success toast
- On error: error toast, dialog stays open
- `canSave` guard: title non-empty AND (not Link OR url non-empty)
- 9 unit tests for `createItem` in `src/actions/items.test.ts`

### 2026-06-15 — Code Editor Completed

- Installed `@monaco-editor/react`; created `src/components/dashboard/CodeEditor.tsx` with Monaco Editor (`vs-dark` theme)
- macOS window dots (red/yellow/green) + language label + copy button in editor header
- Fluid height: auto-adjusts 80–400px via `onDidContentSizeChange`; dark 6px scrollbar, no shadows
- `ItemDrawer.tsx` — Snippet/Command view mode uses `<CodeEditor readOnly>` instead of `<pre>`; edit mode uses `<CodeEditor onChange>` instead of `<textarea>`; Prompt/Note keep `<pre>`/`<textarea>`
- `NewItemDialog.tsx` — refactored: dialog logic extracted into exported `NewItemDialogContent` (controlled via `open`/`onOpenChange`/`defaultTypeName`); Snippet/Command content field uses `CodeEditor`; default export stays as self-contained TopBar button
- Created `src/components/dashboard/AddTypeItemButton.tsx` — client component receiving `typeName` and `color` as plain string props; colored outline button opens `NewItemDialogContent` with type pre-selected
- `/items/[type]/page.tsx` — header row with `AddTypeItemButton` for creatable types (Snippet/Prompt/Command/Note/Link); File/Image pages show no button; type colors defined inline (no client module import)

### 2026-06-21 — Markdown Editor Completed

- Installed `react-markdown` + `remark-gfm` for GitHub Flavored Markdown rendering
- Created `src/components/dashboard/MarkdownEditor.tsx` — macOS header (same style as CodeEditor), Write/Preview tabs, `useEffect` ref-based auto-resize textarea (min 400px, grows unbounded), Preview renders `react-markdown` with `.markdown-preview` CSS class; readonly mode shows Preview tab only
- Added `.markdown-preview` CSS to `globals.css` — styled via `@apply` + CSS vars (theme-aware: `text-foreground`, `bg-muted`, `border-border`); code blocks inside markdown hardcoded dark (`#1e1e1e`) intentionally
- `ItemDrawer.tsx` — Prompt/Note content uses `MarkdownEditor` in both view and edit mode; description textarea gets `ref`-based auto-resize (`[editState.description, isEditMode]` deps — `isEditMode` dep ensures resize fires on edit mode entry); content section rewritten as clean ternary (`isCodeType ? … : isMarkdownType ? … : null`) without dead fallbacks
- `NewItemDialog.tsx` — Prompt/Note content field uses `MarkdownEditor`; dead fallback `<textarea>` removed from content section
- `CodeEditor.tsx` — `minHeight` now depends on `readOnly` prop: 80px (view) / 400px (edit); both cap at 400px via `onDidContentSizeChange`
- `src/lib/icon-map.ts` — added `ITEM_TYPE_COLORS` as single source of truth for all 7 system type colors
- `NewItemDialog`, `items/[type]/page`, `StatsCards`, `ProfileStats` — all hardcoded item type hex colors replaced with `ITEM_TYPE_COLORS` references

### 2026-06-24 — File & Image Upload with Cloudflare R2 Completed

- Installed `@aws-sdk/client-s3`; created `src/lib/r2.ts` — R2 client with `uploadToR2`, `deleteFromR2`, `validateFile`, `generateR2Key`; exports `UPLOAD_CONSTRAINTS` (Image: 5 MB, File: 10 MB) with allowed MIME types and extensions
- Created `POST /api/upload` — auth-guarded multipart upload, server-side validation, returns `{ fileUrl, fileName, fileSize }`
- Created `GET /api/files/[id]` — download proxy, streams file from R2 with `Content-Disposition: attachment` header, auth + userId scoping
- Created `src/components/dashboard/FileUpload.tsx` — drag-and-drop with click-to-browse, XHR upload progress bar, image thumbnail or file info preview, remove button; accepts `typeName` for constraint selection
- `NewItemDialog.tsx` — File/Image added to type selector (7 types, `grid-cols-4 sm:grid-cols-7`); `FileUpload` shown for file types instead of content editor; `canSave` requires uploaded file; `transition-all duration-200` for smooth type switching; scrollable body `max-h-[70vh]`
- `src/actions/items.ts` — File/Image added to `CREATABLE_TYPE_NAMES`; `CreateItemSchema` extended with `fileUrl`, `fileName`, `fileSize`; `deleteItem` calls `deleteFromR2` for R2 cleanup (best-effort)
- `src/lib/db/items.ts` — `CreateItemData` extended with file fields; `createItemInDb` sets `contentType: FILE` for File/Image types; `deleteItemById` returns `{ deleted, fileUrl }` for R2 cleanup
- `ItemDrawer.tsx` — image preview (`<img>` with `object-contain`, max 400px) for Image type; file info card (icon, name, size) for File type; download button (icon-only) next to delete; edit mode shows `FileUpload` for file replacement
- `CodeEditor.tsx` — `minHeight` changed from `readOnly ? 80 : 400` to flat `80` for all modes
- `MarkdownEditor.tsx` — Write tab unified with Preview: `minHeight: 80`, `maxHeight: 400`, `overflowY: auto`
- 16 unit tests for `validateFile` and `generateR2Key` in `src/lib/r2.test.ts`
- Existing `deleteItem` tests updated for new `{ deleted, fileUrl }` return type

### 2026-07-22 — Image Gallery View Completed

- Created `src/components/dashboard/ImageCard.tsx` — thumbnail card with `aspect-video`, `object-cover`, hover zoom (5% scale / 300ms), always-visible title overlay (`bg-black/75`), pin and favourite badges top-right, placeholder icon when `fileUrl` is null
- `DashboardItem` interface and `itemSelect` in `src/lib/db/items.ts` extended with `fileUrl`
- `/items/[type]/page.tsx` — renders `ImageCard` instead of `ItemCard` when `typeName === "Image"`; other types unchanged
- `ItemDrawer.tsx` — image preview clickable to open fullscreen lightbox (black backdrop, X to close); download link moved below image preview and alongside file card; Details section added at bottom showing created/updated dates
- `ItemCard.tsx` — title font size changed from `text-sm` to `text-base`

### 2026-07-23 — File List View Completed

- Created `src/components/dashboard/FileListItem.tsx` — single-column list row with file type icon (by extension: image/code/archive/document/generic), title, original filename, size, upload date, download button (`stopPropagation`); info columns hidden on mobile
- `DashboardItem` interface and `itemSelect` extended with `fileName`, `fileSize`, `createdAt`
- `/items/[type]/page.tsx` — renders `FileListItem` list (`flex-col gap-2`) for File type; Image and other types unchanged
- `ITEM_TYPE_COLORS["File"]` updated from `#6b7280` to `#9ca3af` — lighter grey, visually distinct from disabled state on dark background

### 2026-08-05 — Collection Create Completed

- Created `src/actions/collections.ts` — `createCollection` server action; `CreateCollectionSchema` Zod validation (name required, description optional), `auth()` + userId, `{ success, data, error }` pattern — mirrors `createItem` in `items.ts`
- `createCollectionInDb(userId, data)` added to `src/lib/db/collections.ts` — returns `DashboardCollection` with `itemCount: 0`, empty `itemTypes`, `dominantColor: null` for the new collection
- Created `src/components/dashboard/NewCollectionDialog.tsx` — modal with Name (required) and Description fields; exported `NewCollectionDialogContent` (controlled) plus self-contained default export for the TopBar button, same structure as `NewItemDialog`
- `TopBar.tsx` — replaced static "New Collection" placeholder button with `<NewCollectionDialog />`
- On success: dialog closes + resets, `router.refresh()`, success toast; on error: error toast, dialog stays open
- 8 unit tests for `createCollection` in `src/actions/collections.test.ts`

### 2026-08-05 — Add Item to Collections Completed

- `getCollectionOptions(userId)` added to `src/lib/db/collections.ts` — collection list with dominant color per collection; `GET /api/collections` exposes it to client components
- Created `src/components/dashboard/CollectionMultiSelect.tsx` — click-to-toggle selector (no checkboxes); trigger shows selected collections as inline badges, dropdown rows show a colored dot instead of a folder icon
- Created `src/components/dashboard/CollectionBadge.tsx` — shared badge (colored dot + name), used by `CollectionMultiSelect` and `ItemDrawer` read-only view, so both stay visually identical
- `createItem`/`updateItem` server actions in `src/actions/items.ts` — `collectionIds: string[]` added to both Zod schemas, defaults to `[]`
- `src/lib/db/items.ts` — `getOwnedCollectionIds` guards against IDOR by filtering to collections owned by the requesting user; `createItemInDb` connects collections on create, `updateItemById` replaces the full set in a transaction (`itemCollection.deleteMany` + `createMany`)
- Fixed a pre-existing bug where collection color always read `collection.defaultType.color` (a field never actually set anywhere) and was always `null`; `getDominantColors` exported from `collections.ts` (built on a shared `getItemTypeCountsByCollection` helper also used by `getRecentCollections`) is now the single source of truth for collection color, used by `getItemById`, `createItemInDb`, and `updateItemById`
- `NewItemDialogContent` — fixed header/footer (Cancel/Create no longer scroll out of view), only the field list scrolls, `max-h-[85vh]`
- `ItemCard.tsx` — tags now shown as badges at the bottom of the card
- Tests: 9 new tests in `src/lib/db/collections.test.ts` (`getDominantColors`, `getCollectionOptions`); `src/lib/db/items.test.ts` updated to mock `getDominantColors`; 4 new tests in `src/actions/items.test.ts` for `collectionIds` passthrough/defaults

### 2026-08-06 — Collections List & Detail Pages Completed

- `src/lib/db/collections.ts` — added `getAllCollections(userId)` (all collections, no limit, sorted by name) and `getCollectionDetail(userId, collectionId)` (ownership-scoped, returns `null` on IDOR/not found); `getRecentCollections`'s row-shaping logic extracted into shared `withDominantColorInfo` helper reused by both
- `src/lib/db/items.ts` — added `getItemsByCollection(userId, collectionId)`, scoped by userId and collection membership
- Created `src/app/collections/layout.tsx` — auth-guarded `DashboardShell` wrapper, same pattern as `/items/[type]` and `/profile`
- Created `src/app/collections/page.tsx` — grid of all collections using existing `CollectionCard`
- Created `src/app/collections/[id]/page.tsx` — collection detail (name, description, favorite star, item count); items split by type and rendered with existing `ItemCard`/`ImageCard`/`FileListItem`; `notFound()` on missing/unowned collection
- `proxy.ts` — added `/collections` and `/collections/:path*` to middleware matcher
- Sidebar's "View all collections" link and `CollectionCard`'s click-through already pointed at `/collections`/`/collections/[id]` from earlier work — no changes needed there, only the target pages were missing
- Tests: 7 new tests in `src/lib/db/collections.test.ts` (`getAllCollections`, `getCollectionDetail`); 2 new tests in `src/lib/db/items.test.ts` (`getItemsByCollection`)

### 2026-08-06 — Collection Management — Edit, Delete & Favorite Completed

- Installed shadcn DropdownMenu (Base UI-backed) and Textarea components
- `updateCollectionInDb(userId, collectionId, data)` and `deleteCollectionInDb(userId, collectionId)` added to `src/lib/db/collections.ts` — both ownership-scoped; delete uses `deleteMany` (IDOR-safe); update uses `withDominantColorInfo` to return a full `DashboardCollection`
- `updateCollection` and `deleteCollection` server actions added to `src/actions/collections.ts` — Zod validation, `auth()` guard, `{ success, data/error }` pattern
- Created `src/components/dashboard/CollectionEditDialog.tsx` — Dialog modal for editing name + description; resets from props on open; Save disabled when name empty
- Created `src/components/dashboard/CollectionDeleteDialog.tsx` — AlertDialog confirmation; clarifies items are NOT deleted; optional `onDeleted` callback for post-delete navigation
- Created `src/components/dashboard/CollectionDetailActions.tsx` — client component with Edit/Delete/Favorite buttons for the `/collections/[id]` header; Delete redirects to `/collections` on success
- `CollectionCard.tsx` — added 3-dot `DropdownMenu` (Edit, Favorite disabled, Delete); menu uses `onClick` (Base UI API, not Radix `onSelect`); trigger `stopPropagation` so card navigation still fires on the rest of the card; `CollectionEditDialog` + `CollectionDeleteDialog` rendered in the fragment
- `/collections/[id]/page.tsx` — header row updated with `CollectionDetailActions`; favorite star removed from header (now in actions component)
- 10 new tests in `src/actions/collections.test.ts` for `updateCollection` (6) and `deleteCollection` (4)

### 2026-08-10 — Global Search / Command Palette Completed

- Installed shadcn Command component (`src/components/ui/command.tsx`, `input-group.tsx`) — cmdk-backed
- Created `src/lib/db/search.ts` — `getSearchItems`/`getSearchCollections`, lightweight fields only (id, title, description, type, content preview / item count + dominant color)
- Created `src/actions/search.ts` — `getSearchData()` Server Action combining both queries; established as the pattern for client-side data reads going forward (see coding-standards.md update below)
- Created `src/components/dashboard/SearchProvider.tsx` — context holding palette open state; global Cmd+K/Ctrl+K listener; lazy fetch (data loads on first open, not on app load)
- Created `src/components/dashboard/CommandPalette.tsx` — two `CommandGroup`s (Items/Collections) separated by `CommandSeparator`; fuzzy match on title via `value`, fuzzy match on description via `keywords`; description shown under title in results; item select opens `ItemDrawer`, collection select navigates to `/collections/[id]`; palette positioned `top-[15%]` (Linear/VS Code style, not centered)
- `DashboardShell.tsx` — wraps children in `SearchProvider`, renders `CommandPalette`
- `TopBar.tsx` — search input replaced with a button styled as an input; click opens the palette; `⌘K`/`Ctrl+K` hint kept in the trailing kbd badge; old local Ctrl+K listener removed (now global in `SearchProvider`)
- `coding-standards.md` — clarified Server Actions vs API routes: client-side reads use Server Actions; API routes reserved for cases needing `AbortController`-based cancellation (race condition guards) among other existing exceptions
- 12 unit tests: `src/lib/db/search.test.ts` (8), `src/actions/search.test.ts` (4)

### 2026-08-11 — Pagination Completed

- Created `src/lib/constants/pagination.ts` — `ITEMS_PER_PAGE` (15), `COLLECTIONS_PER_PAGE` (21), `DASHBOARD_COLLECTIONS_LIMIT` (6), `DASHBOARD_RECENT_ITEMS_LIMIT` (5); establishes `src/lib/constants/<feature>.ts` as the pattern for feature-scoped constants going forward
- Moved `src/lib/icon-map.ts` to `src/lib/constants/icon-map.ts` to match the new convention; all importers updated
- Created `src/types/pagination.ts` — `PaginatedResult<T>` (`data` + `totalCount`)
- Added `parsePage` to `src/lib/utils.ts` — parses a `?page=` search param into a valid positive integer, defaulting to 1 on missing/invalid/negative/decimal input; guards Prisma's `skip` from going negative
- `getItemsByType`/`getItemsByCollection` (`src/lib/db/items.ts`) and `getAllCollections` (`src/lib/db/collections.ts`) now paginate via `skip`/`take` plus a parallel `count`, returning `PaginatedResult` instead of the full list
- `getRecentItems`/`getRecentCollections` default limits now reference `DASHBOARD_RECENT_ITEMS_LIMIT`/`DASHBOARD_COLLECTIONS_LIMIT` instead of hardcoded numbers — same dashboard behavior, no new call sites
- Created `src/components/dashboard/Pagination.tsx` — server component (no client JS) rendering numbered page links plus prev/next via `next/link`; long ranges collapse into an ellipsis; disabled prev/next render as non-interactive greyed-out spans instead of links
- Wired into `/items/[type]`, `/collections/[id]`, and `/collections` — each reads `page` from `searchParams` via `parsePage`, passes it to the paginated query, and renders `<Pagination>` at the bottom
- `/collections` wasn't explicitly named in the original spec's page list (only `COLLECTIONS_PER_PAGE` hinted at it) — confirmed in scope with the user before implementing
- Tests: `parsePage` (6 tests) in `utils.test.ts`; `getItemsByType`/`getItemsByCollection` pagination in `items.test.ts`; `getAllCollections` pagination in `collections.test.ts`
- Added 30 sample snippets for the demo user (dev DB only, via a one-off script) to exercise multi-page behavior with real data

### 2026-08-17 — Settings Page Completed

- Created `/settings` route: `src/app/settings/layout.tsx` (auth + email verification check + `DashboardShell`, same pattern as `/profile`) and `src/app/settings/page.tsx` (server component, reuses `getProfileUser` for `hasPassword`)
- `proxy.ts` — added `/settings` and `/settings/:path*` to the middleware matcher
- Created `src/components/settings/AccountActionsCard.tsx` — Change Password and Delete Account moved here from `AccountInfoCard`; two-row layout (title + description on the left, action button on the right), rows separated by a divider; `ChangePasswordDialog`/`DeleteAccountDialog` logic unchanged, still calling existing `/api/auth/change-password` and `/api/auth/delete-account`
- `src/components/profile/AccountInfoCard.tsx` trimmed to identity info only (avatar, name, account type, email, member since); no longer a client component, no dialogs
- `Sidebar.tsx` — added "Settings" link (Lucide `Settings` icon) to the user dropdown menu, both expanded and collapsed variants, alongside existing Profile/Sign out
- "Forgot password" in the original ask was clarified with the user to mean the existing Change Password action (not the standalone `/forgot-password` flow, which is untouched)
- No new server actions or utilities — purely a UI relocation reusing existing data functions and API routes; no new unit tests needed per testing scope (utilities/server actions only)

### 2026-08-17 — Editor Preferences Settings Completed

- Added `editorPreferences Json?` (`editor_preferences`) to the `User` model via migration `20260817211015_add_editor_preferences`
- `src/lib/constants/editor-preferences.ts` — `EditorPreferences` type, `DEFAULT_EDITOR_PREFERENCES` (fontSize 12, tabSize 2, wordWrap true, minimap false, theme `vs-dark`), and dropdown option lists
- `src/lib/db/editor-preferences.ts` — `getEditorPreferences`/`updateEditorPreferencesInDb`; `normalizeEditorPreferences` merges stored JSON with defaults field-by-field so null/partial/corrupt data never breaks the editor
- `src/actions/editor-preferences.ts` — `getEditorPreferences`/`updateEditorPreferences` server actions, Zod-validated (font/tab size restricted to option lists, theme restricted to 3-value enum), `{ success, data, error }` pattern
- Created `src/components/dashboard/EditorPreferencesProvider.tsx` — `EditorPreferencesContext`/`useEditorPreferences()`, same shape as `SearchProvider`; fetches on mount, `setPreferences(partial)` updates local state immediately and persists via a 500ms-debounced server action call with a success/error toast
- `DashboardShell.tsx` wraps everything in `EditorPreferencesProvider` (outermost, alongside `SearchProvider`/`ItemDrawerProvider`) so every `CodeEditor` instance across the app — item drawer, new item dialog — shares live preferences
- Created `src/lib/monaco-themes.ts` — `defineCustomMonacoThemes` registers `monokai` and `github-dark` via `monaco.editor.defineTheme` (Monaco only ships `vs-dark`/`vs`/`hc-black` natively)
- `CodeEditor.tsx` — `beforeMount` registers the custom themes; `fontSize`, `tabSize`, `wordWrap`, `minimap`, `theme` now read from `useEditorPreferences()` instead of hardcoded values
- Created `src/components/settings/EditorPreferencesCard.tsx` — 3 `Select` dropdowns + 2 `Switch` toggles wired directly to `setPreferences`, no save button
- Installed shadcn `select` and `switch` components (Base UI–backed)
- `/settings` page — `EditorPreferencesCard` rendered above `AccountActionsCard`
- Dev-server gotcha: the Prisma client singleton in `src/lib/prisma.ts` is intentionally cached on `globalThis` to survive Next.js HMR, so a schema change requires a full `npm run dev` restart (not just a save) to pick up a freshly regenerated client
- Tests: 4 new tests in `src/lib/db/editor-preferences.test.ts` (defaults, stored values, invalid-field fallback); 7 new tests in `src/actions/editor-preferences.test.ts` (unauthorized, validation, success, userId passthrough)

### 2026-08-17 — Favorites Page Completed

- Star icon button added to `TopBar.tsx`, links to `/favorites`
- Created `/favorites` route: `src/app/favorites/layout.tsx` (auth + email verification check + `DashboardShell`, same pattern as `/settings`) and `src/app/favorites/page.tsx` (server component)
- `proxy.ts` — added `/favorites` and `/favorites/:path*` to the middleware matcher
- `DashboardItem` interface and `itemSelect` in `src/lib/db/items.ts` extended with `updatedAt`; `getFavoriteItems(userId)` added — `isFavorite: true`, sorted by `updatedAt desc`
- `getFavoriteCollections(userId)` added to `src/lib/db/collections.ts` — same `isFavorite`/`updatedAt desc` pattern, reuses `withDominantColorInfo`
- Created `src/components/dashboard/FavoritesList.tsx` — compact monospace list (not cards), separate Items/Collections sections with counts; item row click opens `ItemDrawer` via `useItemDrawer`, collection row is a `Link` to `/collections/[id]`; empty state when no favorites
- Page title on `/favorites` includes a yellow filled star icon
- No dedicated `favoritedAt` timestamp exists on `Item`/`Collection`, so `updatedAt` is used as the "recently favorited" sort proxy (documented tradeoff, confirmed acceptable — `updatedAt` also changes on unrelated edits)
- Tests: `getFavoriteItems` in `src/lib/db/items.test.ts`, `getFavoriteCollections` in `src/lib/db/collections.test.ts`

### 2026-08-18 — Favorite Toggle Button Completed

- Created `toggleItemFavoriteById` (`src/lib/db/items.ts`) and `toggleCollectionFavoriteInDb` (`src/lib/db/collections.ts`) — ownership-scoped via `findFirst` + `updateMany` (IDOR-safe), flip the current `isFavorite` value
- Added `toggleItemFavorite`/`toggleCollectionFavorite` server actions (`src/actions/items.ts`, `src/actions/collections.ts`) — `auth()` guard, `{ success, isFavorite, error }` pattern
- `ItemDrawer.tsx` — Favorite button in the action bar wired up (previously styled but non-functional); updates the open item via existing `onItemUpdated` callback, which also triggers `router.refresh()`
- `CollectionDetailActions.tsx` — Favorite button wired up (previously a disabled "coming soon" placeholder)
- `CollectionCard.tsx` — dropdown "Favorite"/"Unfavorite" menu item enabled and wired
- `ItemCard.tsx` — added a hover-visible favorite toggle button top-right of the card (always visible when favorited); removed the old static star badge next to the title to avoid duplication
- `ImageCard.tsx` — favorite badge top-right converted from static display into a clickable toggle button
- All toggles use local `useState` seeded from the server prop plus `router.refresh()` after a successful toggle, matching the existing edit/delete mutation pattern used elsewhere in these components
- Tests: 5 new tests for `toggleItemFavorite` in `src/actions/items.test.ts`, 5 new tests for `toggleCollectionFavorite` in `src/actions/collections.test.ts` (unauthorized, not-found, success, userId/id passthrough) — DB-level toggle functions are mutations and, per the existing convention in this codebase, are only covered indirectly through the action-layer tests, not directly

### 2026-08-18 — Favorites Sorting Completed

- `FavoritesList.tsx` — added a "Sort by" `Select` control (Date/Name/Type) above the Items/Collections sections; sorting is entirely client-side via `useState<SortOption>` + `useMemo`, no new server action or DB query
- `sortItems`/`sortCollections` helper functions: Date sorts by `updatedAt` desc (matches prior default order), Name sorts alphabetically by title/name, Type sorts items by `itemType.name` — Type has no meaning for collections so it falls back to Date order there
- Default sort is "Date" so the page's initial appearance is unchanged from before this feature
- Fixed a pre-existing bug surfaced while testing: Base UI's `<Select.Value>` needs an `items` prop on the `<Select>` root to resolve the selected value into its display label — without it, the closed trigger showed the raw `value` (e.g. lowercase "date") instead of the item's rendered label ("Date"), while the open dropdown looked correct since it renders `SelectItem` children directly. Fixed by passing `items={...}` on all `<Select>` roots in `FavoritesList.tsx` and `EditorPreferencesCard.tsx` (the latter's font size/tab size/theme selects had the same latent bug)

### 2026-08-18 — Pinned Items Completed

- `toggleItemPinById` added to `src/lib/db/items.ts` — mirrors `toggleItemFavoriteById`, ownership-scoped via `findFirst` + `updateMany` (IDOR-safe), flips `isPinned`
- `toggleItemPin` server action added to `src/actions/items.ts` — `auth()` guard, `{ success, isPinned, error }` pattern
- `ItemDrawer.tsx` — Pin button in the action bar wired up with a true optimistic update: flips `isPinned` immediately via `onItemUpdated` before the server call resolves, reverts + error toast on failure, success toast ("Item pinned"/"Item unpinned") on confirmation
- Bug found during manual testing: `onItemUpdated` also triggers `router.refresh()`; calling it only optimistically (before `await toggleItemPin` resolved) meant the refresh could race ahead of the DB write, leaving listings showing the stale unpinned state permanently. Fixed by calling `onItemUpdated` a second time with the server-confirmed `isPinned` value after the toggle succeeds, guaranteeing a refresh that happens after the write lands
- `getItemsByType`/`getItemsByCollection` (`src/lib/db/items.ts`) — `orderBy` changed to `[{ isPinned: "desc" }, { lastUsedAt: ... }]` so pinned items sort to the top of `/items/[type]` and `/collections/[id]` listings
- Dashboard's `getRecentItems` intentionally left unchanged — the dashboard already has a separate "Pinned" section above "Recent", so mixing pin-first ordering there would be redundant
- `ItemCard.tsx` pin icon remains a static, non-clickable indicator per spec — only the drawer's Pin button is interactive
- Tests: 5 new tests for `toggleItemPin` in `src/actions/items.test.ts` (unauthorized, not-found, success, userId/itemId passthrough)

### 2026-08-19 — Homepage Mockup Completed

- Created a standalone static prototype at `prototypes/homepage/` (`index.html`, `styles.css`, `script.js`) per `context/features/homepage-mockup-spec.md` — isolated from the Next.js app, no React/Server Actions/Prisma
- Hero "chaos to order": 13 floating icons (Notion, GitHub, Slack, VS Code, browser tabs, terminal, text file, bookmark, Figma, Docker, Trello, mail) animated via `requestAnimationFrame` — wall bounce, continuous ambient jitter drift (so icons never settle motionless), mouse repulsion with a speed clamp so cursor passes stay gentle; icons sized at 76px per feedback that the original 52px felt small
- Arrow pulse animation rewritten to read rotation from a `--arrow-rotate` custom property inside the keyframes themselves — the mobile 90°-rotation media query was previously being silently overwritten every frame by the `arrowPulse` keyframes' own `transform: scale(...)`, since an animation's `transform` replaces rather than composes with a separately-set static `transform`
- Dashboard preview mockup redesigned to mirror the real app more closely: a `mini-topbar` (logo dot + search bar + outline/solid button placeholders, matching the real TopBar's New Collection/New Item buttons) sits above an expanded sidebar (7 item types with dot + name + count, e.g. "Snippet 24") and a content area (4 stat tiles + a 6-card grid with colored top borders); sidebar narrowed after initially looking oversized relative to the content column
- Item type accent colors switched from the spec's originally invented palette to match the real app's `ITEM_TYPE_COLORS` (`src/lib/constants/icon-map.ts`) — Snippet blue, Prompt purple, Command orange, Note yellow, Link/URL green, File gray, Image pink — per explicit request that the mockup simulate the real app rather than use arbitrary colors; added a dedicated `--color-success` token so checkmarks and the "Save 25%" badge stay green independent of Note's color
- H1 headline iterated through a blue→pink gradient, then a blue→gold gradient, before landing on a flat solid blue accent word with no gradient — gradients read as a generic AI-generated landing page cliché; heading font switched from the system stack to a loaded Inter webfont (600/700/800) with H1 bumped to `font-weight: 800` after an initial Space Grotesk pick read as too thin/sharp
- Features and Pricing sections each wrapped in a full-bleed lighter background band (`--bg-elevated`) for visual separation from the page background; cards inside both sections bumped to `--bg-card` so they still stand out against their band instead of blending in
- Footer redesigned twice: first simplified to a centered single column, then — after feedback that the logo lockup and divider lines looked dated — the logo was dropped entirely (the copyright line already names DevStash) and both `border-top` dividers removed in favor of spacing alone
- Mobile nav dropdown given its own opaque background (`var(--bg)`) — it previously inherited the navbar's translucent scroll-state background, letting hero text bleed through visibly when opened at the top of the page
- Manually verified via a local static file server + Playwright across desktop/mobile viewports, the mobile menu, and the pricing monthly/yearly toggle during development; later rounds of polish were driven directly by iterative user feedback rather than further automated checks (user preference — see memory)

### 2026-08-21 — Homepage Completed

- Replaced the placeholder `src/app/page.tsx` with the real marketing homepage rebuilt from `prototypes/homepage/`, per `context/features/homepage-spec.md`
- New `src/components/marketing/` folder: `MarketingNavbar`, `Hero`, `ChaosAnimation`, `TransformArrow`, `DashboardPreviewMock`, `Features`, `AiSection`, `CodeMockup`, `PricingSection`, `Cta`, `MarketingFooter`, `ScrollFadeIn`, `SmoothScrollLink` — server components by default, `'use client'` only where interactivity is needed
- `page.tsx` calls `auth()` once and passes `isAuthenticated` down; all CTAs (nav, hero, pricing, bottom CTA) point at `/dashboard` for logged-in visitors instead of `/register`/`/sign-in`
- Reused `ITEM_TYPE_COLORS`/`ICON_MAP` from `src/lib/constants/icon-map.ts` throughout; added `src/lib/constants/marketing.ts` (`MARKETING_ACCENT_COLORS`) only for the two accents with no matching item type (search cyan, success green)
- Kept the app's existing Geist Sans instead of loading Inter for headings, to avoid mixing typefaces
- Found and fixed a real pre-existing bug while wiring up fonts: `globals.css`'s `@theme inline` block had `--font-sans: var(--font-sans)` (self-referencing, invalid), so Geist Sans was never actually applied anywhere in the app — fixed to `var(--font-geist-sans)`, affects the whole app, not just this page
- `ChaosAnimation.tsx` ports the drift/bounce/repel particle physics from the prototype's `script.js` into a React `useEffect` + `requestAnimationFrame` loop; icon size is responsive (48px mobile / 76px desktop via Tailwind breakpoints) and the physics measure the actual rendered icon size from the DOM instead of a hardcoded constant, so mobile icons no longer overlap/crowd
- `src/lib/scroll.ts` (`smoothScrollToId`) — custom eased rAF scroll (cubic easing, 700ms) used by `SmoothScrollLink`, wired into the navbar's Features/Pricing links (desktop + mobile) and the hero's "See Features" button, instead of relying on inconsistent browser-default smooth scrolling
- Navbar iterated several times based on visual feedback: settled on a single floating translucent+blurred state (`bg-background/70 backdrop-blur-md`, no scroll-based opacity toggle — that toggle was invisible against the pure-black page background anyway); mobile menu changed from a full-width slide-down panel to a compact anchored dropdown (`w-56`, rounded, shadow) near the hamburger button
- Nav only shows a single "Sign In" button (white/default variant) instead of Sign In + Get Started, on both desktop and the mobile dropdown — "Get Started" was redundant with the CTAs already present throughout the page
- Features/Pricing sections initially built as `min-h-screen` with vertically-centered content (matching Hero), then reverted to natural content height with generous padding (`py-24 sm:py-32`) after this caused a large empty/"black gap" area above the heading when jumping to the section via nav links — the full-height treatment only actually fits Hero, which is a landing splash, not a content-heavy section
- Found and fixed a real flex/cross-axis bug causing the hero's chaos/dashboard-mock visual to look squished on mobile: the row's `items-center` collapses flex children to their content width once the row switches to `flex-col` (`items-center` sets cross-axis alignment, not size) — fixed with `items-stretch sm:items-center` so both boxes stretch to full width on mobile, with `self-center` added to `TransformArrow` specifically so it still centers instead of stretching
- `PricingSection.tsx`: toggle switch enlarged and kept on a single row on mobile (`flex-nowrap`, `whitespace-nowrap`, responsive sizing) instead of wrapping; Free/Pro cards changed to always-2-column (`grid-cols-2`, no longer stacking on mobile) with compact responsive padding/text/hidden descriptions and shorter button labels on mobile; yearly price shows a struck-through monthly-equivalent (`$8 × 12 = $96`) next to the discounted price; Pro yearly price adjusted to `$69` (user override, no longer matches `project-overview.md`'s `$72/year` — flagged, not yet reconciled)
- `src/app/(auth)/layout.tsx` — added a DevStash logo linking to `/` above the auth card, so sign-in/register/forgot-password/etc. all gained a way back to the homepage from one shared layout change
- `src/components/dashboard/TopBar.tsx` — logo link changed from `/dashboard` to `/`, so clicking it from inside the app now goes to the marketing homepage instead of back to the dashboard
- No automated browser testing — all visual iteration was driven by the user's own manual testing and screenshots (user preference — see memory)

### 2026-08-31 — UI Review Fixes Completed

- UI reviewed live via Playwright (desktop 1440px + mobile 375px), authenticated as the demo user; homepage, dashboard, item drawer, `/items/snippets`, `/items/images`, `/collections`, `/favorites` all checked
- Fixed: item drawer action bar (`ItemDrawer.tsx`) overflowed on mobile — Delete button rendered fully off-screen (measured at x:421–449px on a 375px viewport) with no way to reach it; changed the bar to `flex-wrap` with `ml-auto` on the Delete button so it wraps to its own row and stays reachable at any width
- Fixed: `PricingSection.tsx`'s "Save 25%" yearly badge was stale after `PRO_YEARLY_PRICE` was changed to $69 — actual savings vs. the monthly rate is 28%; badge now computes `PRO_YEARLY_SAVINGS_PERCENT` from the existing price constants instead of a hardcoded number
- Fixed: missing `aria-label` on icon-only buttons — `ItemCard.tsx` favorite/copy buttons, `ImageCard.tsx` favorite toggle, `PasswordInput.tsx` show/hide toggle (shared by sign-in, register, reset/change password)
- Fixed: `ImageCard.tsx` favorite toggle touch target bumped from `p-1` (20px) to `p-1.5` (24px) to meet the WCAG 2.5.8 AA minimum
- Fixed: item drawer showed an empty "Tags" section heading with no content for items with no tags (view mode) — wrapped the whole section in the same `{(isEditMode || item.tags.length > 0) &&` conditional already used for the Collections section below it
- Fixed: Next.js dev console warning about `scroll-behavior: smooth` on `<html>` (from Tailwind's `scroll-smooth` in `globals.css`) — added `data-scroll-behavior="smooth"` to `<html>` in `layout.tsx`
- Fixed: homepage `ChaosAnimation.tsx` hero animation ignored `prefers-reduced-motion` — the rAF drift/repel physics loop now checks `matchMedia("(prefers-reduced-motion: reduce)")` and returns early after laying icons out statically in their grid positions (no motion, but still visible/positioned); the `icon-pulse` CSS animation gets `motion-reduce:animate-none`
- Also fixed the same gap in `CodeMockup.tsx`'s one-shot `tag-pop` entrance animation — needed both `motion-reduce:animate-none` and `motion-reduce:opacity-100` together, since the animation's `forwards` fill is what brings opacity from the base `opacity-0` class up to visible; disabling only the animation would have left the AI-generated tags permanently invisible for reduced-motion users
- One static-review finding turned out to be a false positive once checked live and was **not** changed: TopBar cramping at 375px (search bar and action buttons render fine, no overlap)
- All fixes re-verified live in the browser after implementation (mobile drawer Delete button position measured via `getBoundingClientRect`, pricing badge screenshot, aria-label presence via accessibility snapshot)
- `npm run build && npm run lint && npm test` all pass (168 tests, 3 pre-existing unrelated lint warnings)

### 2026-08-31 — British Spelling Cleanup Completed

- The collapsed sidebar's Favorites link (`Sidebar.tsx`) really was pointing at `/favourites` (404) — the previous entry above incorrectly called this a false positive. That live check used a JS filter for the substring `"favor"`, which does not match `"favour"` (the "u" breaks the substring match), so it silently re-checked a different link (TopBar's, already correct) instead of the collapsed-sidebar one it was meant to verify
- Grepped the whole `src/` tree for `avourite` (case-insensitive) and fixed every remaining British-spelling instance to match the rest of the app's American spelling (route is `/favorites`, page heading is "Favorites"): `Sidebar.tsx`'s "Favourites" section label, "No favourites yet" empty state, and the collapsed star link's `href`/`title`; `StatsCards.tsx`'s "Favourite Items"/"Favourite Collections" dashboard stat labels
- Re-verified live: `src/` has zero remaining `avourite` matches, and clicking the collapsed sidebar's star icon now lands on `/favorites` instead of a 404
- `npm run build && npm run lint && npm test` all pass (168 tests, same 3 pre-existing unrelated lint warnings)

### 2026-08-31 — Homepage Nav on Auth Pages + Unified Logo Completed

- Created `src/components/icons/logo-mark.tsx` (`LogoMark`, default export) — three overlapping rounded squares of decreasing opacity, a "stash" motif, replacing the generic `Code` bracket icon used before
- Created `src/components/icons/logo.tsx` (`Logo`) — shared icon+wordmark pair, single source of truth now reused by `MarketingNavbar`, the auth pages nav (via `MarketingNavbar`), and dashboard `TopBar.tsx` (replacing its separate `Archive` icon)
- `src/app/(auth)/layout.tsx` — converted to an async server component, calls `auth()`, renders `MarketingNavbar isAuthenticated` instead of a standalone logo link; this affects all `(auth)`-group pages (sign-in, register, forgot/reset-password, verify-email, verify-email-sent, email-verified), not just sign-in/register, since they share one layout
- `MarketingNavbar.tsx` — nav content (logo, Features, Pricing, Sign In, Get Started) is now static and identical on every page it's rendered on; removed the earlier per-route conditional hide/show logic in favor of always showing everything (`isAuthenticated` still swaps Sign In/Get Started for a single Dashboard button)
- Added a `SectionLink` helper inside `MarketingNavbar.tsx`: on the homepage it still does the animated in-page scroll via `SmoothScrollLink`; on any other page (e.g. auth pages) Features/Pricing become plain `Link`s to `/#features`/`/#pricing` instead of silently no-oping on a section that isn't on the current page
- Added a "Get Started" button (`/register`) with a blue→purple gradient (`from-blue-500 to-purple-500`, matching the existing Snippet/Prompt item-type accent colors) so it stands out next to the plain "Sign In" button; final order is Sign In, then Get Started, on both desktop and the mobile dropdown
- Fixed a real scroll-jump bug found during review: `smoothScrollToId` (`src/lib/scroll.ts`) used a hardcoded `offset = 80` that didn't match the fixed nav's actual rendered height, leaving a dead strip of plain background between the nav and the section; offset is now measured live via `document.querySelector("nav")`'s height, and `id="features"`/`id="pricing"` moved from the inner `<section>` (which has large top padding) to the outer background-band `<div>` in `Features.tsx`/`PricingSection.tsx`, so the scroll lands exactly on the section's actual color boundary
- Fixed a second bug in the same function: per-frame `window.scrollTo(0, y)` calls were being re-smoothed by the page's own CSS `scroll-behavior: smooth` (`scroll-smooth` on `<html>`), stacking a native scroll animation on top of the custom rAF easing on every frame and causing a stutter at the start; switched to `window.scrollTo({ top, left: 0, behavior: "instant" })` so only the custom easing animates the scroll
- Branched off `fix/ui-review-findings` rather than `master`, since that branch's 2 commits (UI review fixes, British spelling cleanup) were already committed and pushed but not yet merged — merging this feature branch into `master` also brought those commits in
- `npm run build && npm run lint && npm test` all pass (168 tests, same 3 pre-existing unrelated lint warnings) after every round of changes in this session

### 2026-10-07 — Stripe Integration — Phase 1: Core Infrastructure Completed

- Installed `stripe` npm package
- `src/lib/stripe.ts` — lazy `getStripe()` singleton (same pattern as `getRedis()` in `src/lib/rate-limit.ts`), throws if `STRIPE_SECRET_KEY` is missing; exports `STRIPE_PRICE_IDS = { monthly, yearly }` read from env
- `src/lib/constants/billing.ts` — `FREE_ITEM_LIMIT` (50), `FREE_COLLECTION_LIMIT` (3), `PRO_MONTHLY_PRICE`/`PRO_YEARLY_PRICE`/`PRO_YEARLY_PRICE_AT_MONTHLY_RATE`/`PRO_YEARLY_SAVINGS_PERCENT` — same values currently still hardcoded locally in `PricingSection.tsx`; Phase 2 will switch that file to import from here
- `src/lib/usage-limits.ts` — pure functions `canCreateItem`, `canCreateCollection`, `canUploadFileType` (no `prisma`/`auth()` imports, so Phase 2's server actions can call them without extra mocking); 15 tests in `src/lib/usage-limits.test.ts`
- `src/lib/stripe.test.ts` — 2 tests for `getStripe()` (throws when env var unset, returns cached instance on second call), Stripe SDK mocked at module level
- `src/lib/db/billing.ts` — `getUserByStripeCustomerId(customerId)`, `setUserProStatus(userId, data)` for Phase 2's webhook handler
- Added `stripePriceId`/`currentPeriodEnd` to `User` via migration `20261007194807_add_stripe_billing_fields` — decided against the alternative (a live Stripe API call on every Settings page view) since the webhook sync mechanism for `isPro` already has to exist, making these two extra cached fields nearly free, versus the live-call approach adding a new runtime dependency/failure mode to a page that should just read local state
- `src/auth.ts` — `jwt` callback now also selects `isPro` alongside `emailVerified` (same query, no extra DB round trip) and copies it to `token.isPro`; `session` callback copies `token.isPro` → `session.user.isPro`
- `src/types/next-auth.d.ts` — added `isPro: boolean` to `Session.user`
- Nothing in this phase makes a real Stripe API call, handles a webhook, or touches UI — fully verified via `npm test` alone; confirmed `src/auth.config.ts` (edge-compatible, used by `proxy.ts`) imports none of this, per the spec's gotcha about keeping Stripe off the edge bundle
- Checkout, the webhook, free-tier gating enforcement, and billing UI land in Phase 2 (`context/features/stripe-phase-2-spec.md`), which was blocked on this phase and can now proceed
- `npm run build && npm run lint && npm test` all pass (185 tests, same 3 pre-existing unrelated lint warnings)

### 2026-10-31 — Stripe Integration — Phase 2: Integration & UI Completed

- `src/actions/billing.ts` — `createCheckoutSession(interval)`, `createBillingPortalSession()` and `getIsPro()` server actions; checkout sets `client_reference_id` to the user ID, reuses an existing `stripeCustomerId`, redirects to `/settings?checkout=success|cancelled`; refuses to create a second subscription for users who are already Pro; portal errors with "No billing account found" when there is no customer
- `POST /api/webhooks/stripe` — raw body via `req.text()`, signature failure → 400, handler failure → 500; handles `checkout.session.completed` (only when `payment_status === "paid"`, so async methods like Klarna don't grant Pro early), `customer.subscription.updated` (`active`/`trialing` → Pro) and `customer.subscription.deleted` (`isPro: false`, `stripeSubscriptionId: null`)
- Free-tier enforcement: `createItem` rejects File/Image for non-Pro and items past `FREE_ITEM_LIMIT`; `createCollection` rejects past `FREE_COLLECTION_LIMIT`; `countUserItems`/`countUserCollections` added as lightweight count helpers; `getStripeCustomerIdByUserId` added to `src/lib/db/billing.ts`
- `POST /api/upload` now returns 403 for non-Pro File/Image uploads — found during review: gating only `createItem` would have let free users fill R2 storage directly
- `/items/files` and `/items/images` redirect non-Pro users to `/settings` (server-side, so editing the URL doesn't bypass the lock)
- UI locking for non-Pro users: `NewItemDialog` greys out File/Image, `ItemDrawer` edit mode hides file replacement, `Sidebar` renders File/Image rows as non-clickable greyed divs (PRO badge kept); driven by new `useIsPro` hook (`src/hooks/useIsPro.ts`) calling `getIsPro()` — returns `null` until loaded so Pro users never see a flash of locked UI; a provider/layout-prop approach was rejected as too invasive
- `src/components/settings/BillingCard.tsx` — Free: monthly/yearly upgrade buttons → checkout; Pro: Manage Billing → portal; toast after returning from Checkout; rendered in `/settings`
- `PricingSection.tsx` — prices imported from `src/lib/constants/billing.ts`; Pro CTA: unauthenticated → `/register`, free → checkout, Pro → `/settings`; `page.tsx` passes `isPro`
- Yearly price confirmed as **$69/year** and aligned in `project-overview.md`, the Phase 2 spec, the Stripe plan doc and research docs
- Billing is deliberately Server Actions + one webhook route (not `/api/stripe/*` routes as in the course material), per `coding-standards.md`
- Stripe setup gotcha: the Price IDs in `.env` must belong to the same Stripe account/sandbox as the secret key (the ID suffix identifies the account), and Prices must be created in USD — the existing test Price was in CZK
- Known and left as-is: limit check + create is not atomic; after a downgrade old File/Image items remain visible outside their type pages
- Webhook round trip (`stripe listen`, `stripe trigger`, portal cancel) and the manual gating checklist still need to be verified — deferred by the user to a later session
- Tests: 8 new in `billing.test.ts`, gating tests added to `items.test.ts` and `collections.test.ts`; `npm run build && npm run lint && npm test` all pass (199 tests, 2 pre-existing lint warnings)

### 2026-11-01 — Billing UX — Settings Card & Upgrade Entry Points Completed

- `BillingCard.tsx` redesigned: Pro variant has a blue→purple gradient card with a Pro badge, "You're a Pro user" and Manage Billing; Free variant shows a "Free plan" badge with Items (x/50) and Collections (x/3) usage bars
- Usage bars change colour via `getUsageLevel` in `src/lib/usage-limits.ts`: blue, yellow from 80%, red at the limit (2 of 3 collections is 67%, so that bar goes straight from blue to red at 3/3); 3 new tests
- `/settings` fetches `countUserItems`/`countUserCollections` and passes them as props; card has `id="billing"` for the `/settings#billing` anchor
- Created `UpgradeButton.tsx` in the TopBar (gradient outline, icon-only on mobile); rendered only when `useIsPro()` is exactly `false`, so Pro users never see it flash
- Locked File/Image rows in `Sidebar.tsx` are now links to `/settings#billing` with an "Upgrade to Pro to unlock" tooltip instead of inert divs; `/items/files` and `/items/images` stay server-side redirected for free users
- Considered and dropped a renewal date on the Pro card: the webhook never populated `currentPeriodEnd`, and a "Renews on" label would be wrong for subscriptions cancelled at period end; Stripe portal shows the accurate state. Column removed via migration `drop_current_period_end`
- "Pro upgraded" toast was explicitly left out of scope
- Dev-server gotcha: after a schema change the running `npm run dev` keeps the old cached Prisma client, so a restart is required
- `npm run build && npm run lint && npm test` all pass (202 tests)

### 2026-11-01 — Upgrade Page Completed

- Created `/upgrade` route: `src/app/upgrade/layout.tsx` (auth + email verification check + `DashboardShell`, same pattern as `/settings`) and `src/app/upgrade/page.tsx` (server component; Pro users are redirected to `/settings`; shows current usage as "x/50 items and x/3 collections")
- Created `src/components/billing/UpgradePlans.tsx` — Free vs Pro comparison with a Monthly/Yearly toggle (reuses `PRO_*` price constants, so yearly is $69 with a computed savings badge); Free card shows disabled "Current Plan" and struck-through unavailable features, Pro card shows "Recommended" and the "Upgrade to Pro ($8/mo)" button which is the only place that starts Stripe Checkout
- Free users no longer go straight to Stripe: TopBar `UpgradeButton`, locked File/Image rows in `Sidebar.tsx`, the server-side redirect on `/items/files` and `/items/images`, and the Settings `BillingCard` (now a single "Upgrade to Pro" link, checkout buttons removed) all point to `/upgrade`
- Homepage `PricingSection.tsx` — free signed-in users see a disabled "Current Plan" button on the Free card instead of "Go to Dashboard"; the Pro button links to `/upgrade` instead of starting checkout directly
- `createCheckoutSession` — `cancel_url` now returns to `/upgrade`; the "checkout cancelled" toast in `BillingCard` removed as dead code
- `proxy.ts` — added `/upgrade` to the middleware matcher
- Fixed login failing with "column (not available) does not exist": the generated Prisma client in `src/generated/` (gitignored) was stale after the `drop_current_period_end` migration; resolved by `prisma generate` plus a dev-server restart
- Removed two unused imports (`Button` in `resend-verification-button.tsx`, `beforeEach` in `feature-flags.test.ts`) — lint is now warning-free
- `context/ai-interaction.md` — workflow step 2 now requires a todo checklist created before the first edit and a brief one-line note before each command or edit
- `npm run build && npm run lint && npm test` all pass (202 tests)

### 2026-11-04 — Language Dropdown Completed

- Replaced the free-text Language input with a dropdown in both `NewItemDialog` and the `ItemDrawer` edit mode (Snippet/Command only); the field now sits above the Content editor so syntax highlighting follows the selected language as you type
- Created `src/lib/constants/languages.ts` — `LANGUAGE_OPTIONS` (Monaco language IDs with display labels) and `PLAINTEXT_LANGUAGE`
- Created `src/components/dashboard/LanguageSelect.tsx` — shared component for both places, since it holds non-trivial logic: empty language maps to "Plain text" and back to `""` on change, and a legacy free-form value saved before the dropdown existed (e.g. `ts`) is appended as an extra option instead of being lost; uses the Base UI `items` prop on `<Select>` so the closed trigger shows the label, not the raw value
- No changes to `CodeEditor`, server actions or the schema — the `language` string was already passed to Monaco; the stored value is still a plain string
- No new unit tests — UI-only change, no new utilities or server actions
- `npm run build && npm run lint && npm test` all pass (202 tests)

### 2026-11-08 — AI Auto-Tagging Completed

- Pro-only "Suggest Tags" icon button (`WandSparkles`, ghost, tooltip via `title`) at the end of the tags row in the New Item dialog and the item drawer edit mode; hidden for free users
- `gpt-6-luna` returns 3-5 freeform tags from title/content (content truncated to 2000 chars) via the Responses API: `responses.parse` + `zodTextFormat`, `reasoning: { effort: "none" }`, `max_output_tokens: 100`, hashed `safety_identifier`, no tools, content wrapped in `<item_content>` and treated as data
- OpenAI foundation for later AI features: `src/lib/openai.ts` (lazy `getOpenAI()`), `src/lib/constants/ai.ts`, `src/lib/ai/run.ts` (`runStructured`, friendly error mapping — raw OpenAI errors never reach the client), `src/lib/ai/tags.ts` (post-processing, truncation, `mergeTag`)
- `suggestTags` server action (`src/actions/ai.ts`): `auth()` → `canUseAI` → Zod → rate limit → OpenAI → `{ success, data, error }`; input is a flat `{ title, content, language, typeName, existingTags }` — the drawer sends its current (possibly unsaved) edit state, so the `{ itemId }` variant from the spec was dropped
- `ai` (20 / 10 min) and `aiDaily` (200 / day) rate limits in `src/lib/rate-limit.ts`, keyed by user ID; `canUseAI` added to `src/lib/usage-limits.ts`
- Deviation from the spec, on request: suggestions are written straight into the tags field instead of separate accept/reject badges; the new `TagInput` shows tags as badges with an X inside the field (Enter/comma adds, Backspace removes the last)
- `isPro` refactor: new `ProProvider` (context, provider and `useIsPro()` in one file) wrapped in `DashboardShell`, which takes a required `isPro` prop passed by all 7 dashboard-shell layouts from `session.user.isPro` — removes one `getIsPro` server action call per consumer and the null → value flash; `src/hooks/useIsPro.ts` and the `getIsPro` action were deleted
- Known and left as-is: without Redis the rate limit fails open (no AI cost ceiling — set a monthly spend limit in the OpenAI dashboard; `failClosed` is Phase 4 of `docs/ai-integration-plan.md`); an item containing `</item_content>` could close the data wrapper (low impact: no tools, schema-validated output)
- Follow-up idea: `EditorPreferencesProvider` still fetches on mount and flashes the defaults — pass `initialPreferences` from the layouts the same way as `isPro`
- Verified manually in the browser as a Pro and as a free user
- Tests: 12 in `src/actions/ai.test.ts`, 11 in `src/lib/ai/tags.test.ts`, 2 `canUseAI` tests in `usage-limits.test.ts`; `npm run build && npm run lint && npm test` all pass (227 tests)

### 2026-11-08 — Editor Preferences Initial State Completed

- `EditorPreferencesProvider` now takes a required `initialPreferences` prop and seeds its state from it; the mount-time `getEditorPreferences()` fetch and the `useEffect` are gone, so the editor no longer flashes the default settings before the saved ones arrive
- `DashboardShell` takes a new required `editorPreferences` prop and passes it to the provider, same pattern as `isPro`/`ProProvider`
- All 7 dashboard-shell layouts (dashboard, items/[type], collections, profile, settings, favorites, upgrade) load the preferences via `getEditorPreferences(userId)` from `src/lib/db/editor-preferences.ts` inside their existing `Promise.all` — one extra parallel query, no extra round trip
- Removed the now-unused `getEditorPreferences` server action from `src/actions/editor-preferences.ts` together with its 2 tests (same cleanup as `getIsPro`); `updateEditorPreferences` is unchanged
- Preferences are only read when the layout renders; after a save the provider's local state is the source of truth, so `router.refresh()` does not overwrite it
- Verified by `npm run build && npm run lint && npm test` (225 tests); not checked manually in the browser

### 2026-11-09 — App Route Group Layout Completed

- Moved `dashboard`, `items/[type]`, `collections`, `profile`, `settings`, `favorites` and `upgrade` into a new `src/app/(app)/` route group via `git mv`; the parentheses keep the folder out of the URL, so all routes and the `proxy.ts` matcher are unchanged (build lists the same 29 routes as before)
- Replaced the 7 near-identical `layout.tsx` files with a single `src/app/(app)/layout.tsx` (promoted from the old dashboard layout, renamed `AppLayout`): session check, email verification redirect, sidebar data, `isPro` and editor preferences, then `DashboardShell`
- `DashboardShell` and its providers now stay mounted when navigating between sections — verified manually that a collapsed sidebar stays collapsed when clicking through to another page; sidebar item counts still update after creating an item (mutations call `router.refresh()`), and unauthenticated access still redirects to `/sign-in`
- Typing a URL by hand or pressing F5 is a full page load and resets client state (sidebar back to expanded) — expected browser behavior, not a regression; persisting the collapsed state (localStorage/cookie) was discussed and left out of scope
- `.claude/agents/auth-auditor.md` — path updated to `src/app/(app)/profile/**` and `src/app/(app)/layout.tsx` added, since the session check now lives in the shared layout; older History entries and `docs/` still mention the previous paths and are left as historical records
- Dev-environment gotchas: on Windows `git mv` failed with "Permission denied" while `npm run dev` was running (file watcher holds the folders), so the dev server must be stopped before moving route folders; after the move a stale `.next/dev/types/validator.ts` referencing deleted layouts broke `next build` until that gitignored folder was removed
- `npm run build && npm run lint && npm test` all pass (225 tests)

### 2026-11-09 — TopBar Mobile Overflow Fix Completed

- Found while verifying the route group refactor with Playwright: at 375px the page was 470px wide (horizontal scroll) because the TopBar's left block had a fixed `w-48` and the action group is `shrink-0`; pre-existing, the refactor did not touch `TopBar.tsx`
- `TopBar.tsx` — left block is `sm:w-48` instead of always `w-48`; the "DevStash" wordmark is hidden below `sm` (logo mark stays); search wrapper and button got `min-w-0` and the "Search..." label `truncate`, so search absorbs the leftover space
- Verified with Playwright as a free user (widest case, includes the Upgrade button): no overflow at 375px (all buttons end by 359px, search 82px) and at 320px (search collapses to its icon); desktop 1440px unchanged (logo text visible, 192px left block, 448px search)
- Same Playwright session verified the route group refactor beyond the earlier manual checks: all sections render with the shell and a collapsed sidebar survives soft navigation; the server HTML carries `editorPreferences` (non-default `minimap:true`), confirming no flash of defaults; free-tier gating works (locked File/Image rows link to `/upgrade`, `/items/files|images` redirect to `/upgrade`, File/Image disabled in New Item, Upgrade button in TopBar, Pro users redirected away from `/upgrade`)
- Not verified: `loading.tsx`/`error.tsx` behavior after the route move
- `npm run build && npm run lint && npm test` all pass (225 tests)

### 2026-11-09 — AI Description Summary Completed

- Pro-only `Sparkles` icon button next to the Description field in the New Item dialog and the item drawer edit mode; hidden for free users, disabled until title, content, URL or file name is present; generated text replaces the field and is saved only with the item
- `summarizeDescription` server action (`src/actions/ai.ts`) works from the current, possibly unsaved inputs (title, content, URL, file name, language, type, tags) for every item type incl. File/Image
- Created `src/lib/ai/description.ts` (prompt, message builder, `hasDescriptionSource`, `postProcessDescription` capped at 300 chars) and `SuggestDescription.tsx`; description constants added to `src/lib/constants/ai.ts`
- AI actions refactored: private `runAiAction()` in `actions/ai.ts` holds the shared flow (auth → Pro → validation → rate limits → OpenAI → clean output); `suggestTags` and `summarizeDescription` are now just per-feature config, so a new AI feature is ~15 lines
- Created `src/lib/ai/prompt.ts` (`buildItemMessage`, `ITEM_CONTENT_NOTICE`) shared by tags and description; removed `truncateForTags`; tag prompt uses `MAX_AI_TAGS`; inline `split(",")` in `NewItemDialog`/`ItemDrawer` replaced by `parseTagString`
- Found in review: first version of the shared helpers lived in `run.ts`, which pulled the OpenAI SDK into the client bundle via `tags.ts`/`description.ts`; moved them to the dependency-free `prompt.ts` and verified no OpenAI code remains in `.next/static`
- Both AI buttons now use `Sparkles` (Suggest Tags changed from `WandSparkles`); Prompt item type icon changed from `Sparkles` to `Bot` to avoid the clash (`icon-map.ts`, `NewItemDialog`, `seed.ts`, `project-overview.md`) via data migration `20261109190000_prompt_type_icon` — production needs `prisma migrate deploy` before the app starts, otherwise Prompt briefly falls back to the File icon
- Known and left as-is: stale `Sparkles` Prompt icon in unused `mock-data.ts`, the `collections.test.ts` fixture and `seed-spec.md`; unused `AI_MAX_INPUT_CHARS`
- Tests: 9 for `summarizeDescription` in `ai.test.ts`, 7 in `description.test.ts`, 3 in `prompt.test.ts`, `buildTagsUserMessage` tests in `tags.test.ts`; `npm run build && npm run lint && npm test` all pass (244 tests); not verified manually in the browser

### 2026-11-09 — AI Action Input Typing Completed

- `suggestTags` and `summarizeDescription` in `src/actions/ai.ts` now take `SuggestTagsInput` / `SummarizeDescriptionInput` (exported `z.input<typeof Schema>` types) instead of `unknown`, so a misspelled field name is a compile error instead of being silently dropped by Zod
- `SuggestTags.tsx` and `SuggestDescription.tsx` already passed matching objects — no changes needed; runtime behavior is unchanged (type-only change)
- A shared `action-utils.ts` (`getAuthedSession`, unified `ActionResult`) was evaluated and deliberately not built: it would save about one line per action at ~14 call sites and would not fix any bug, while the reference project's loose `ActionResult` would weaken the discriminated unions the components narrow on

### 2026-11-09 — AI Explain Code Completed

- Pro-only "Explain" button (Sparkles icon + label) in the `CodeEditor` header for Snippet and Command items in the item drawer; free users see a Crown icon with the tooltip "AI features require Pro subscription"
- Works in both the drawer read view and edit mode (deviation from the source spec, on request); in edit mode it explains the current, possibly unsaved, editor content; not available in the New Item dialog
- After generating, Code/Explain tabs appear at the left of the editor header next to the window dots; the explanation is rendered as markdown in the same container space, while Monaco stays mounted (hidden) so its state is kept
- `explainCode` server action in `src/actions/ai.ts` built on the shared `runAiAction` pipeline (auth → Pro → Zod → rate limits → OpenAI → clean output); input restricted to Snippet/Command via `z.enum`; spinner (`Loader2`) while generating, errors via toast
- Created `src/lib/ai/explain.ts` (system prompt, `buildExplainUserMessage`, `postProcessExplanation`) and explain constants in `src/lib/constants/ai.ts`
- Explanations are not persisted — regenerated on each click
- Tests: 8 new tests for `explainCode` in `src/actions/ai.test.ts`; `npm run build && npm run lint && npm test` all pass (252 tests)

### 2026-11-09 — AI Prompt Optimizer Completed

- Pro-only "Optimize" button (Sparkles icon + label) in the `MarkdownEditor` header for Prompt items in the item drawer, mirroring the Explain button in `CodeEditor`; free users see a Crown icon with the tooltip "AI features require Pro subscription"; not shown for Notes or in the New Item dialog
- Works in both the drawer read view and edit mode; in edit mode it optimizes the current, possibly unsaved, editor content
- `optimizePrompt` server action in `src/actions/ai.ts` built on the shared `runAiAction` pipeline; input restricted to the Prompt type via `z.literal`; the model returns `{ changed, prompt }`, so an already good prompt only shows a toast instead of a pointless suggestion
- The optimized prompt is never applied automatically: the editor shows it as a preview with "Use the optimized prompt?" and Discard / Use optimized; accepting in edit mode replaces the editor content, accepting in the read view opens edit mode with the new content — nothing is saved until Save; a suggestion made for text that was edited since is dropped as stale
- Created `src/lib/ai/optimize.ts` (system prompt, `buildOptimizeUserMessage`, `postProcessOptimizedPrompt`) and optimize constants in `src/lib/constants/ai.ts`
- Fixed a bug in `MarkdownEditor`: the Write textarea auto-resize only re-ran on `value` changes, so after switching Preview → Write (or closing a suggestion) the remounted textarea stayed at the 80px minimum; `tab` and `pending` are now effect deps
- Included in the same commit on request: `AI_TAG_EFFORT` and `AI_DESCRIPTION_EFFORT` changed from `"none"` to `"low"`
- Follow-up fix (`fix/optimize-long-prompts`): the model only sees the first 8000 characters (`AI_OPTIMIZE_INPUT_CHARS`) while the action accepts up to 50000, so a rewrite of a longer prompt could drop its tail; `optimizePrompt` now rejects prompts over the limit via `checkInput` with a friendly message (OpenAI is not called), and the Optimize button is disabled with the same message as tooltip; 1 new test, 267 tests total
- Tests: 8 new tests for `optimizePrompt` in `src/actions/ai.test.ts`, 6 in `src/lib/ai/optimize.test.ts`; `npm run build && npm run lint && npm test` all pass (266 tests)

### 2026-11-09 — Auth Form Loading States Completed

- Found while using the app: after a successful sign-in the form looked frozen until the dashboard rendered — `sign-in-form.tsx`, `register-form.tsx` and `reset-password-form.tsx` called `setLoading(false)` before `router.push(...)`, so the form returned to its idle look while the next page rendered on the server
- Those three forms now reset `loading` only on error paths; on success it stays `true` until navigation completes (the form unmounts because the target page lives in a different layout)
- All four auth forms (sign-in, register, forgot-password, reset-password) show a `Loader2` spinner next to the loading text on the submit button
- Created `src/components/auth/github-sign-in-button.tsx` — uses `useFormStatus` to show a spinner and disable the button while the GitHub OAuth redirect is in progress
- Known and left as-is: no timeout on the loading state, so a hung navigation keeps the button disabled
- `context/ai-interaction.md` — workflow step 5 now says to run build/lint/test with the PowerShell tool, not Git Bash, where every vitest suite fails on environment errors (`DATABASE_URL` not set, `Cannot find module next/server`) while the same command passes in PowerShell
- UI-only change, no new unit tests; `npm run build && npm run lint && npm test` all pass in PowerShell (267 tests)

### 2026-11-09 — Login Rate Limit & Slow Login Fix Completed

- Diagnosed with Playwright: login took 10.2s, ~8.8s of it from two failing Upstash Redis calls (~4.4s each); the Upstash free database had been deleted after 14 days of inactivity, so its hostname no longer resolved (`ENOTFOUND`). Neon (~20–120ms) and bcryptjs (~350–400ms) were not the bottleneck
- `src/lib/rate-limit.ts` — `checkRateLimit` wraps the Upstash call in a `withTimeout` helper (`RATE_LIMIT_TIMEOUT_MS` = 1000 in `src/lib/constants/rate-limit.ts`); on timeout or error it fails open, so an unreachable Redis can no longer stall login or the other rate-limited endpoints
- Removed the duplicate login pre-check: deleted `POST /api/auth/login-ratelimit` and the `fetch` in `sign-in-form.tsx`; the only check left is the one in `authorize()`, which NextAuth runs on every credentials sign-in and cannot be bypassed. One login now consumes one attempt instead of two (previously only 2 logins per 15 min were possible)
- `authorize()` throws a `RateLimitedError` (extends `CredentialsSignin`, `code` = `rate_limited:<seconds>`, prefix in `src/lib/constants/auth.ts`); `sign-in-form.tsx` reads `result.code` and shows "Too many sign-in attempts. Try again in X" instead of the misleading "Invalid email or password"
- `formatRetryTime` moved to the dependency-free `src/lib/retry-time.ts` so the client form can use it; still re-exported from `rate-limit.ts`
- Created a new Upstash database and updated `UPSTASH_REDIS_REST_URL/TOKEN` in `.env` and `.env.production` (user's task) — dev server restart required after changing `.env`
- Verified with Playwright against the new Redis: good login 1.6s (was 10.2s), wrong password shows "Invalid email or password" until the limit, then "Too many sign-in attempts. Try again in 11 minutes."; test rate-limit keys deleted from Redis afterwards
- Playwright gotcha: mouse `click()` on the Sign in button silently did nothing in this page, while a programmatic `button.click()` submitted the form — a test-harness artifact, not an app bug
- Known and left as-is: with Redis down, rate limiting is silently not enforced (fail open) — worth monitoring before launch; free Upstash databases are deleted after 14 days of inactivity
- Tests: 4 new tests for `checkRateLimit` in `src/lib/rate-limit.test.ts` (under limit, over limit, Redis rejects, timeout); `npm run build && npm run lint && npm test` all pass in PowerShell (271 tests)

### 2026-12-12 — UI Review Round 2 Completed

- Live Playwright UI review (desktop 1440px + mobile 375px); findings fixed and re-verified with before/after screenshots (kept local, not committed)
- `/register` now has the GitHub sign-up button — new shared `src/components/auth/oauth-section.tsx` (divider + GitHub button) used by the sign-in and register forms; `GitHubSignInButton` takes a `label` prop for its accessible name
- Tag badge in `ItemCard` truncates with an ellipsis (text in its own `truncate` span) instead of clipping the start of the label — the cause was `justify-center` on an overflowing flex badge
- `aria-label` added to the three sidebar toggle buttons; touch targets raised to at least 24px (collection options, both "View all" links, sidebar Collections toggle, mobile logo link) via padding + negative margin so layout does not shift
- Sidebar "Collections" heading restyled to match "ITEM TYPES"
- Auth navbar hides the button for the current page (Sign In on `/sign-in`, Get Started on `/register`) on desktop and in the mobile dropdown; Features/Pricing links are absolutely centered so they stay centered with a single button on the right
- New `/items` ("All Items") page with `getAllItems(userId, page)` — fixes the dashboard Recent "View all" link that returned 404; createdAt tie-breaker keeps page boundaries stable; 4 new tests
- `ItemCard` always reserves the tag row and the description line, so every card is 128px tall with or without tags (cost: ~30px of empty space at the bottom of untagged cards)
- Mobile item drawer: Favorite / Pin / Copy / Edit are icon-only below `sm` (accessible names kept via `aria-label`), so all actions fit on one row
- Deliberately unchanged: the "Snippet" type label under the card icon (useful where types are mixed) and the narrow `/settings` column (intended layout)
- Test-environment note: in headless Playwright, `group-hover` effects only apply after a rendered frame, so a hover-revealed control can read as hidden until a screenshot is taken
- `npm run build && npm run lint && npm test` pass in PowerShell (275 tests)

### 2026-12-12 — Actions Schema Deduplication Completed

- Ran the `refactor-scanner` agent over `src/actions/`; implemented only the findings worth the churn
- Created `src/lib/schemas/common.ts` with the shared `nullableTrimmed` Zod fragment (trimmed, empty/missing → `null`), replacing 8 copies of the same transform in `items.ts` and `collections.ts`
- `items.ts` — `ItemFieldsSchema` holds the 7 fields shared by create and update; `CreateItemSchema` extends it with `typeName` and the file fields, `UpdateItemSchema` reuses it directly
- `collections.ts` — `CollectionFieldsSchema` replaces two byte-identical create/update schemas
- No behavior change; no new tests needed, the existing action tests cover validation
- Deliberately skipped as not worth the churn: `ActionError` type alias, merging identical result types, AI error string constant, `sessionFor` test helper, auth guard and toggle action helpers (the last two were already rejected earlier — they would weaken the discriminated unions)
- `npm run build && npm run lint && npm test` pass in PowerShell (275 tests)

### 2026-12-12 — Components Dedupe — Shared Helpers Completed

- Scanned `src/components/` for duplicated code and oversized components; this is step 1 of the resulting refactor plan (later steps listed below)
- `formatDate(date, month = "short")` added to `src/lib/utils.ts` (accepts `Date | string`); replaces the local copies in `FavoritesList` and `FileListItem` and two inline `toLocaleDateString` calls in `ItemDrawer` (which uses `"long"`)
- Created `src/lib/hooks/use-favorite-toggle.ts` — `useFavoriteToggle(action, id, initial)` returns `{ isFavorite, isToggling, toggle }`; used by `ItemCard`, `ImageCard`, `CollectionCard` and `CollectionDetailActions`, replacing four copies of the same toggle + `router.refresh()` + toast logic
- Created `src/components/dashboard/ConfirmDeleteDialog.tsx` — shared layout, footer and spinner for destructive confirmations; `ItemDeleteDialog` and `CollectionDeleteDialog` are now thin wrappers that only pass texts
- Small behavior changes: collection delete has `try/catch/finally` (previously a thrown error left the button stuck on "Deleting…"); the collection delete dialog now matches the item delete dialog's look; a failed collection delete keeps the dialog open; image/collection cards now toast "Failed to update favorite" on a thrown error
- Removed the empty `handleDownload` in `FileListItem` in favor of an inline `stopPropagation`
- Remaining plan from the scan (not done): shared `ItemFormFields` for `ItemDrawer` edit mode and `NewItemDialog`; split `ItemDrawer`/`Sidebar`/`AccountActionsCard`/`FileUpload`; `BillingIntervalToggle` and shared plan card; `EditorWindowBar` + `ProAiButton`; `AiSuggestButton` for `SuggestTags`/`SuggestDescription`; `SectionHeader`; `withAlpha` color helper
- Tests: 3 new tests for `formatDate` in `utils.test.ts`; `npm run build && npm run lint && npm test` all pass in PowerShell (278 tests); not verified manually in the browser

### 2026-12-21 — Shared Item Form Fields Completed

- Step 2 of the components refactor plan: the field rendering that `ItemDrawer` (edit mode) and `NewItemDialog` each kept their own copy of now lives in one place
- Created `src/components/dashboard/ItemFormFields.tsx` — renders description (with `SuggestDescription`), language, content editor (`CodeEditor`/`MarkdownEditor`), URL, file upload, tags (with `SuggestTags`) and collections; callers own their state and pass `values` + a partial-merge `onChange`
- Created `src/components/dashboard/FormField.tsx` — label, optional required marker and optional right-aligned `action` slot; replaces the repeated `label` + `flex h-6 items-center justify-between` markup and the drawer's local `SectionLabel`; also exports the shared `INPUT_CLASS`
- Created `src/types/item-form.ts` — one `ItemFormValues` type replaces the near-identical `EditState`/`FormState`
- Differences kept as props, not forks: `markRequired` (dialog marks URL and File as required), `autoResizeDescription` (drawer grows the textarea, dialog uses `rows={2}`), `explain`/`optimize` (Explain/Optimize buttons in the drawer's editors only), `fileSlot` (drawer replaces the upload control with a read-only preview for non-Pro); the drawer still renders the title in its header and the dialog in its body
- Visible change: the drawer edit mode adopts the dialog's spacing (`space-y-1.5` label-to-field gap, `px-3 py-2` inputs) instead of the old `SectionLabel` `mb-2`
- `ItemDrawer.tsx` and `NewItemDialog.tsx` shrink by about 265 lines combined; `ItemDrawer` view mode is unchanged
- Remaining plan from the scan (not done): split `ItemDrawer`/`Sidebar`/`AccountActionsCard`/`FileUpload`; `BillingIntervalToggle` and shared plan card; `EditorWindowBar` + `ProAiButton`; `AiSuggestButton`; `SectionHeader`; `withAlpha` color helper
- `npm run build && npm run lint && npm test` all pass in PowerShell (278 tests); manual browser check of the 7 types, AI buttons as Pro/free and file replace not confirmed

### 2026-12-21 — Data Export (JSON) Completed

- Pricing, `/upgrade` and `project-overview.md` promised "Export (JSON/ZIP)" as a Pro perk while nothing was implemented; JSON export is now built and available to **every** signed-in user (GDPR access/portability, no lock-in) instead of being a paid feature — decided after discussing GDPR with the user. Spec in `context/features/export-data-spec.md`
- `GET /api/export` (`src/app/api/export/route.ts`) — `auth()` → 401, rate limit → 429 with `Retry-After`, then a JSON attachment (`devstash-export-YYYY-MM-DD.json`, `Cache-Control: no-store`); query failures return a generic 500 without internals
- `src/lib/export.ts` — pure `buildExportPayload` shapes rows field by field, so nothing unlisted (`fileUrl`, `userId`, Stripe fields, password, editor preferences) can leak even if a query selects more; `exportFileName`. `src/lib/db/export.ts` — `getExportData(userId)`, ownership-scoped queries; `src/types/export.ts` — versioned (`version: 1`) payload types
- Export format: items (type name, content, url, language, file name/size only, tags as names, `collectionIds`, dates as ISO strings) plus collections; File/Image items export metadata but not the file bytes or URL
- `export` rate limit (5 / hour per user ID) added to `src/lib/rate-limit.ts`
- `ExportDataCard` in `/settings` — `fetch` + blob download so a 429/500 becomes a toast instead of navigating to raw JSON; filename read from `Content-Disposition`
- Copy: "Export your data" removed from the Pro lists in homepage `PricingSection` and `/upgrade` `UpgradePlans`; `project-overview.md` now says JSON export for all users, ZIP with uploaded files planned
- Phase 2 (ZIP with uploaded files from R2) deliberately not built: needs streaming from R2 and handling of function time limits — see the spec for cost and options
- Intermediate Pro-only version (`canExportData`, 403 path, locked card) was implemented and then removed within the same branch; none of it is in the final code
- Known and left as-is: payload is built in memory and returned as one response, so a very large Pro library could hit Vercel's non-streaming response size limit (~4.5 MB, verify in docs) — stream the JSON if that ever matters; without Redis the rate limit fails open; `docs/stripe-integration-plan.md` still lists export as "Not built" (historical)
- Tests: 6 in `src/lib/export.test.ts`, 5 in `src/app/api/export/route.test.ts` (401 / 429 / per-user rate limit key / 200 headers + body / 500); `npm run build && npm run lint && npm test` all pass in PowerShell (289 tests); manual browser check of the Settings card and download not confirmed

### 2026-12-21 — Verified Email Domain & Support Contact Completed

- Verified `devstash.eu` in Resend (DKIM, SPF via `rsend`/`send` CNAMEs, DMARC records in Namecheap Advanced DNS); all three transactional emails now send from `DevStash <noreply@devstash.eu>` instead of the `onboarding@resend.dev` sandbox sender
- Created `src/lib/constants/email.ts` — `EMAIL_FROM` and `SUPPORT_EMAIL` constants, single source for the sender and the public contact address
- `support@devstash.eu` is a Namecheap Email Forwarding alias to the owner's inbox (free, receive-only); verified via public DNS that the `eforward1–5` MX records and SPF exist even though the Namecheap UI does not list the MX rows
- Support contact added as a `mailto:` link to the footer of all three emails (`src/lib/email.ts`) and to `MarketingFooter`; deliberately no `Reply-To` header — replies to `noreply@` are not expected, the visible contact is the intended channel
- Forwarded mail first landed in Gmail spam (forwarding breaks the original sender's SPF/DKIM alignment); mitigated with a Gmail filter "never send to spam" for `support@devstash.eu` — not a code issue
- Production still needs `RESEND_API_KEY` and `APP_URL` in Vercel; `EMAIL_VERIFICATION_ENABLED=true` can be turned on now that the domain is verified
- Not verified: a real verification/reset email sent from the new address
- `npm run build && npm run lint && npm test` all pass in PowerShell (289 tests)
