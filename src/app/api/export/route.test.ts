import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";

const mockAuth = vi.fn();
const mockCheckRateLimit = vi.fn();
const mockGetExportData = vi.fn();

vi.mock("@/auth", () => ({
  auth: () => mockAuth(),
}));

vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
  rateLimitResponse: (retryAfter: number) =>
    new Response(JSON.stringify({ error: "Too many attempts" }), {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    }),
}));

vi.mock("@/lib/db/export", () => ({
  getExportData: (...args: unknown[]) => mockGetExportData(...args),
}));

const PAYLOAD = { version: 1, exportedAt: "2026-12-21T00:00:00.000Z", items: [], collections: [] };

beforeEach(() => {
  mockAuth.mockReset();
  mockCheckRateLimit.mockReset();
  mockGetExportData.mockReset();
  mockAuth.mockResolvedValue({ user: { id: "user-1" } });
  mockCheckRateLimit.mockResolvedValue({ success: true, remaining: 4, retryAfter: 0 });
  mockGetExportData.mockResolvedValue(PAYLOAD);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/export", () => {
  it("returns 401 without a session and reads nothing", async () => {
    mockAuth.mockResolvedValue(null);
    const res = await GET();
    expect(res.status).toBe(401);
    expect(mockGetExportData).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After when rate limited", async () => {
    mockCheckRateLimit.mockResolvedValue({ success: false, remaining: 0, retryAfter: 120 });
    const res = await GET();
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("120");
    expect(mockGetExportData).not.toHaveBeenCalled();
  });

  it("rate limits per user ID", async () => {
    await GET();
    expect(mockCheckRateLimit).toHaveBeenCalledWith("export", "user-1");
  });

  it("returns the export as a JSON attachment for the session user", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(mockGetExportData).toHaveBeenCalledWith("user-1");
    expect(res.headers.get("Content-Type")).toContain("application/json");
    expect(res.headers.get("Content-Disposition")).toMatch(/^attachment; filename="devstash-export-\d{4}-\d{2}-\d{2}\.json"$/);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(JSON.parse(await res.text())).toEqual(PAYLOAD);
  });

  it("returns 500 without leaking details when the query fails", async () => {
    mockGetExportData.mockRejectedValue(new Error("connection refused at ep-secret.neon.tech"));
    const res = await GET();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Export failed" });
  });
});
