# Netlify OAuth Callback Status

The Netlify connector was enabled on 2026-08-22. The site was created and renamed to **hearth-thailand**. Its assigned HTTPS domain is `https://hearth-thailand.netlify.app`.

The Hearth application already derives its callback from the active browser origin:

```text
https://hearth-thailand.netlify.app/api/oauth/callback
```

Register this exact HTTPS URL in the OAuth application's approved redirect URLs. Do not hardcode the domain in application source: the client derives the callback from `window.location.origin`, so preview and production domains remain isolated while preserving the one-time nonce/state protection.

## Manus project settings check

The authenticated Manus project settings expose General, Domains, Notifications, Integrations, SEO, Secrets, GitHub, Schedules, and Usage. No project-level OAuth redirect allow-list field is available in that interface. Hearth already follows the supported template behavior: it constructs the callback dynamically from the active origin and includes it in the signed OAuth state. Therefore the Netlify callback to use when the site is deployed is `https://hearth-thailand.netlify.app/api/oauth/callback`; no hostname is hardcoded into the application.
