# Hearth Netlify Deploy Target

## Intended target

| Field | Value |
|---|---|
| Netlify site name | `hearth-thailand` |
| Deployment source | User-connected GitHub repository |
| Intended branch | `main` |
| Build command | `pnpm build:netlify` |
| Publish directory | `dist/public` |

## Required final action in Netlify

Select the GitHub repository already connected by the owner, set the site name to `hearth-thailand`, and confirm the build settings and environment variables described in `NETLIFY_GITHUB_SETUP.md`. Add the final site domain to the OAuth allow-list with the callback path `/api/oauth/callback` before publishing.

The Netlify PAT supplied by the owner is intentionally not recorded in this repository, project documentation, browser code, or Netlify configuration. It should remain confined to the owner's secure Netlify account or credential manager.
