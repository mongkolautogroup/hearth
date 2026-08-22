type HearthProfileInput = {
  userId: number;
  displayName: string;
  age?: number | null;
  city?: string | null;
  memberRole?: "chooser" | "chosen" | null;
  relationshipIntent?: "long_term" | "dating" | "friendship" | "undecided" | null;
  languages?: string[] | null;
  interests?: string[] | null;
  photoUrl?: string | null;
  privacyDiscoverable?: boolean | null;
};

type TeableRecord = { id: string; fields: Record<string, unknown> };
type TeableTable = { id: string; name: string; dbTableName?: string };

const apiBase = "https://app.teable.ai/api";

function config() {
  const token = process.env.TEABLE_API_TOKEN;
  const baseId = process.env.TEABLE_BASE_ID;
  if (!token || !baseId) return null;
  return { token, baseId };
}

async function teableRequest(path: string, init: RequestInit = {}) {
  const settings = config();
  if (!settings) throw new Error("Teable integration is not configured");
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${settings.token}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!response.ok) throw new Error(`Teable request failed (HTTP ${response.status})`);
  return response;
}

function listFrom(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object" && Array.isArray((payload as { data?: unknown }).data)) return (payload as { data: unknown[] }).data;
  if (payload && typeof payload === "object" && Array.isArray((payload as { records?: unknown }).records)) return (payload as { records: unknown[] }).records;
  return [];
}

async function getProfilesTable(): Promise<TeableTable> {
  const settings = config();
  if (!settings) throw new Error("Teable integration is not configured");
  const response = await teableRequest(`/base/${settings.baseId}/table`);
  const tables = listFrom(await response.json()) as TeableTable[];
  const table = tables.find(item => item.dbTableName === "hearth_profiles" || item.name === "Hearth Profiles");
  if (!table) throw new Error("Hearth Profiles table is missing in Teable");
  return table;
}

function toFields(input: HearthProfileInput) {
  return {
    profile_id: String(input.userId),
    display_name: input.displayName,
    age: input.age ?? null,
    city: input.city ?? null,
    role: input.memberRole ?? null,
    relationship_intention: input.relationshipIntent ?? null,
    languages: input.languages?.join(", ") ?? null,
    interests: input.interests?.join(", ") ?? null,
    photo_url: input.photoUrl ?? null,
    visibility: input.privacyDiscoverable ? "discoverable" : "private",
  };
}

export async function syncHearthProfileToTeable(input: HearthProfileInput) {
  const table = await getProfilesTable();
  const fields = toFields(input);
  const listResponse = await teableRequest(`/table/${table.id}/record?take=1000&fieldKeyType=dbFieldName&cellFormat=json`);
  const records = listFrom(await listResponse.json()) as TeableRecord[];
  const existing = records.find(record => record.fields.profile_id === String(input.userId));

  if (existing) {
    await teableRequest(`/table/${table.id}/record/${existing.id}`, {
      method: "PATCH",
      body: JSON.stringify({ record: { fields }, fieldKeyType: "dbFieldName", typecast: true }),
    });
    return { action: "updated" as const, tableId: table.id, recordId: existing.id };
  }

  const createResponse = await teableRequest(`/table/${table.id}/record`, {
    method: "POST",
    body: JSON.stringify({ records: [{ fields }], fieldKeyType: "dbFieldName", typecast: true }),
  });
  const payload = await createResponse.json() as { records?: TeableRecord[] } | TeableRecord[];
  const created = Array.isArray(payload) ? payload[0] : payload.records?.[0];
  return { action: "created" as const, tableId: table.id, recordId: created?.id ?? null };
}

export async function getTeableHealth() {
  const table = await getProfilesTable();
  return { tableId: table.id, tableName: table.name };
}
