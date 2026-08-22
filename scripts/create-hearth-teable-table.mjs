const token = process.env.TEABLE_API_TOKEN;
const baseId = process.env.TEABLE_BASE_ID;

if (!token || !baseId) {
  throw new Error("TEABLE_API_TOKEN and TEABLE_BASE_ID must be configured");
}

const apiBase = "https://app.teable.ai/api";
const headers = {
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
};

const listResponse = await fetch(`${apiBase}/base/${baseId}/table`, { headers });
if (!listResponse.ok) {
  throw new Error(`Unable to list Teable tables (HTTP ${listResponse.status})`);
}

const listPayload = await listResponse.json();
const tables = Array.isArray(listPayload) ? listPayload : (listPayload.data ?? []);
const existing = tables.find((table) => table.dbTableName === "hearth_profiles" || table.name === "Hearth Profiles");

if (existing) {
  console.log(JSON.stringify({ action: "exists", tableId: existing.id, name: existing.name }));
  process.exit(0);
}

const payload = {
  name: "Hearth Profiles",
  dbTableName: "hearth_profiles",
  description: "Server-managed profile directory for Hearth. Do not store identity documents, authentication secrets, or raw chat content here.",
  icon: "♥️",
  fields: [
    { name: "Profile ID", type: "singleLineText", dbFieldName: "profile_id" },
    { name: "Display Name", type: "singleLineText", dbFieldName: "display_name" },
    { name: "Age", type: "number", dbFieldName: "age" },
    { name: "City", type: "singleLineText", dbFieldName: "city" },
    { name: "Role", type: "singleLineText", dbFieldName: "role" },
    { name: "Relationship Intention", type: "singleLineText", dbFieldName: "relationship_intention" },
    { name: "Languages", type: "singleLineText", dbFieldName: "languages" },
    { name: "Interests", type: "singleLineText", dbFieldName: "interests" },
    { name: "Photo URL", type: "singleLineText", dbFieldName: "photo_url" },
    { name: "Visibility", type: "singleLineText", dbFieldName: "visibility" },
  ],
};

const createResponse = await fetch(`${apiBase}/base/${baseId}/table`, {
  method: "POST",
  headers,
  body: JSON.stringify(payload),
});

if (!createResponse.ok) {
  const body = await createResponse.text();
  throw new Error(`Unable to create Hearth Profiles table (HTTP ${createResponse.status}): ${body}`);
}

const created = await createResponse.json();
console.log(JSON.stringify({ action: "created", tableId: created.id, name: created.name }));
