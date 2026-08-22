# Hearth: Netlify Deployment via GitHub

## Build settings

When creating the Netlify site from the connected GitHub repository, use the settings below. The committed `netlify.toml` contains the same configuration, so these values should be detected automatically.

| Setting | Value |
|---|---|
| Build command | `pnpm build:netlify` |
| Publish directory | `dist/public` |
| Functions directory | `netlify/functions` |
| Node version | `22` |

The API rewrite sends `/api/*` to the Express function while the second rewrite preserves browser routes for the React application.

## Environment variables

Add these values in **Netlify → Site configuration → Environment variables**. Copy the values from the current secure project settings; do not copy them into GitHub, `netlify.toml`, or client code.

| Variable | Required | Purpose |
|---|---:|---|
| `TEABLE_API_TOKEN` | Yes | Teable Personal Access Token, server-only |
| `TEABLE_BASE_ID` | Yes | Hearth Teable base identifier |
| `DATABASE_URL` | Yes | Existing application database for users, safety, matching, chat, and moderation |
| `JWT_SECRET` | Yes | Secure session signing |
| `OAUTH_SERVER_URL` | Yes | OAuth service endpoint |
| `VITE_APP_ID` | Yes | OAuth application identifier exposed to the client |
| `VITE_OAUTH_PORTAL_URL` | Yes | OAuth portal URL exposed to the client |
| `OWNER_OPEN_ID` | Yes | Existing administrator identity |
| `OWNER_NAME` | Recommended | Owner display name |
| `BUILT_IN_FORGE_API_URL` | If using Manus-backed features | Server-side Manus service endpoint |
| `BUILT_IN_FORGE_API_KEY` | If using Manus-backed features | Server-side Manus service key |
| `VITE_FRONTEND_FORGE_API_URL` | If using frontend Manus-backed features | Client service endpoint |
| `VITE_FRONTEND_FORGE_API_KEY` | If using frontend Manus-backed features | Client service key |
| `VITE_ANALYTICS_ENDPOINT` | Optional | Analytics script endpoint |
| `VITE_ANALYTICS_WEBSITE_ID` | Optional | Analytics site identifier |

## OAuth and security review

Before publishing, add the final Netlify HTTPS domain to the OAuth application's approved redirect URLs. Confirm that the callback URL remains `/api/oauth/callback` on that domain. Keep the Teable table restricted to the profile directory only; it must not receive authentication, safety-report, moderation, trusted-contact, or chat data.

## Publish step

After the repository, build settings, environment variables, and OAuth redirect URL are configured, use the **Deploys** area in the Netlify site to trigger the first deployment. This project does not run the Netlify publish command automatically.
