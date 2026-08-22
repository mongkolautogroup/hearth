import { afterEach, describe, expect, it, vi } from "vitest";
import { syncHearthProfileToTeable } from "./teable";

const originalFetch = globalThis.fetch;
const originalToken = process.env.TEABLE_API_TOKEN;
const originalBase = process.env.TEABLE_BASE_ID;

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env.TEABLE_API_TOKEN = originalToken;
  process.env.TEABLE_BASE_ID = originalBase;
});

describe("Teable profile adapter", () => {
  it("creates a Hearth profile record using server-side configuration", async () => {
    process.env.TEABLE_API_TOKEN = "test-token";
    process.env.TEABLE_BASE_ID = "bse-test";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "tbl-hearth", name: "Hearth Profiles", dbTableName: "hearth_profiles" }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ records: [] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ records: [{ id: "rec-new" }] }), { status: 201 }));
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await syncHearthProfileToTeable({ userId: 7, displayName: "Hearth Member", age: 39, memberRole: "chooser", languages: ["th", "en"], interests: ["travel"] });

    expect(result).toEqual({ action: "created", tableId: "tbl-hearth", recordId: "rec-new" });
    expect(fetchMock.mock.calls[2]?.[0]).toContain("/table/tbl-hearth/record");
    expect(fetchMock.mock.calls[2]?.[1]?.body).toContain("profile_id");
  });

  it("updates the existing Teable record instead of duplicating it", async () => {
    process.env.TEABLE_API_TOKEN = "test-token";
    process.env.TEABLE_BASE_ID = "bse-test";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify([{ id: "tbl-hearth", name: "Hearth Profiles" }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ records: [{ id: "rec-existing", fields: { profile_id: "8" } }] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "rec-existing" }), { status: 200 }));
    globalThis.fetch = fetchMock as typeof fetch;

    const result = await syncHearthProfileToTeable({ userId: 8, displayName: "Updated Hearth Member", privacyDiscoverable: true });

    expect(result).toEqual({ action: "updated", tableId: "tbl-hearth", recordId: "rec-existing" });
    expect(fetchMock.mock.calls[2]?.[0]).toContain("/table/tbl-hearth/record/rec-existing");
    expect(fetchMock.mock.calls[2]?.[1]?.method).toBe("PATCH");
  });
});
