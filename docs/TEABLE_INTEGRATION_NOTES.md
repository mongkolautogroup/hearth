# Teable Integration Notes

## Confirmed API contract

## Provisioned Hearth table

The table **Hearth Profiles** has been created successfully in the configured Teable base. Its non-secret table ID is `tbltR9JomcO60BgKmzA` and its database table name is `hearth_profiles`.

This table is limited to the server-managed profile directory: profile ID, display name, age, city, Chooser/Chosen role, relationship intention, languages, interests, photo URL, and discovery visibility. It must not contain identity documents, access tokens, authentication cookies, raw message content, safety reports, block relationships, moderation notes, or trusted-contact data.

Teable Cloud uses `https://app.teable.ai` as its API base URL. API paths begin with `/api`, and server-side integrations authenticate with an `Authorization: Bearer <token>` header. The current project must keep this token in a server-only environment variable; it must never be bundled into the browser client or committed to source control.

For a least-privilege health check and profile import path, use `GET /api/table/{tableId}/record?take=1&fieldKeyType=name&cellFormat=json`. The user supplied a base ID, but Teable's records endpoint also requires the target **table ID**. The implementation should therefore accept `TEABLE_BASE_ID` and `TEABLE_TABLE_ID` separately, validate the external response, and fail closed when either is absent.

To write profile data, Teable documents `POST /api/table/{tableId}/record` with a `records` array, where each element contains a `fields` object. Hearth will use `fieldKeyType: "dbFieldName"` so its server adapter remains resilient when presentation labels change. Profile replication is intentionally limited to profile-directory data; safety reports, blocks, moderation decisions, authentication identifiers, and chat content remain in the application database.

## Deployment note

SafeMatch currently runs as an Express+tRPC server with Manus OAuth and a managed SQL database. A Netlify deployment needs a serverless/edge-compatible API layer or a separate backend host. The migration should be scoped as an adapter: Teable can become the external source for selected profile/demo records first, while authentication, moderation, safety reports, chat, blocks, and other security-critical transactions retain server-side authority until their data model has been migrated and audited.

## Sources

1. [Teable API Overview](https://help.teable.ai/en/api-doc/overview)
2. [Teable Get Records](https://help.teable.ai/en/api-doc/record/get)
3. [Teable Create Records](https://help.teable.ai/en/api-doc/record/create)
