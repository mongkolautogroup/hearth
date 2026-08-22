# Hearth on Netlify

## Confirmed build and routing approach

Netlify documents `npm run build` and `dist` as the conventional build command and publish directory for Vite projects. Hearth also has Express+tRPC endpoints, so a static-only deployment would not preserve authentication, profile mutations, moderation, chat, or the Teable server-only token boundary.

The supported migration path is to wrap Express in a Netlify Function, add a rewrite from `/api/*` to the function, and retain browser routes through a separate SPA fallback. Netlify's Express guidance uses `serverless-http` and a `netlify.toml` configuration with function bundling and the `/api/*` rewrite. Hearth must also replace the current runtime entrypoint so it does not call `listen()` in a serverless environment.

## Important scope boundary

The Netlify function should preserve API paths under `/api`, including tRPC and OAuth callback routes. Secret values, including `TEABLE_API_TOKEN`, `TEABLE_BASE_ID`, database URL, JWT secret, and OAuth credentials, must be set in the Netlify site environment and never added to `netlify.toml`, client code, or source control.

## Sources

1. [Vite on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)
2. [Express on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/express/)
