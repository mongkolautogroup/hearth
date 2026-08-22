# Hearth: Netlify-First Migration Notes

## Target architecture

Hearth will use Netlify for hosting and modern serverless functions, Netlify Identity for member authentication, and Netlify Database (managed Postgres) for application data. Teable remains restricted to its existing server-side profile-directory sync; it is not the system of record for authentication, messaging, safety reports, moderation, trusted contacts, or ratings.

## Confirmed platform requirements

| Component | Confirmed requirement | Source |
|---|---|---|
| Netlify Identity | Enable it in **Project configuration → Identity**. Browser code can use `login`, `signup`, `logout`, `getUser`, and `handleAuthCallback`. | [Netlify Identity: getting started](https://docs.netlify.com/manage/security/secure-access-to-sites/identity/get-started/) |
| Function runtime | `@netlify/identity` requires a modern Netlify Function with a default `Request, Context` handler; legacy named `handler` Lambda-compatible functions are not supported. | [Identity SDK README](https://www.npmjs.com/package/@netlify/identity) |
| Netlify Database | Install `@netlify/database`, keep migrations under `netlify/database/migrations/`, and deploy to provision the Postgres database and apply migrations. | [Netlify Database: getting started](https://docs.netlify.com/build/data-and-storage/netlify-database/getting-started/) |
| Data migration | Netlify recommends a migration-first cutover: provision schema, rehearse against a preview branch, then import production data during a controlled cutover window. | [Switch to Netlify Database](https://docs.netlify.com/build/data-and-storage/netlify-database/switch-to-netlify-database/) |

## Safety constraints for the cutover

Existing Manus-authenticated accounts cannot be silently reused as Netlify Identity accounts because the identity providers issue different user identifiers and sessions. The production cutover must therefore either migrate users through an explicit account-claim flow or start Netlify Identity with new accounts. No user chat, safety, moderation, trusted-contact, or identity-document data may be copied to Teable.

Netlify deploy previews can receive a database branch copied from production. Because Hearth data may contain personal or sensitive information, preview URLs must not be shared publicly during the migration.

## Current status

Netlify Identity has been enabled for `hearth-thailand`. Netlify Database has been provisioned and the baseline Postgres migration is stored in `netlify/database/migrations/20260822191500_hearth_baseline.sql`. The application code still requires completion of the Identity session/context migration and conversion of the MySQL/Manus data adapter before the user-facing app can be described as Manus-free.
