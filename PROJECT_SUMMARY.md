# Project summary — Assist-app

A small Vue 3 single-page app that logs the user in with EcoID, embeds the
EcoOnline Assist chat from the Test environment, and is prepared for AWS
hosting. Every pattern was borrowed from the real `platform-assist` codebase
(cloned locally as a read-only reference).

## What was built

**Exercise 1 — Scaffold.** Minimal Vite + TypeScript + Vue Router app with a
home route and empty `/oidc-callback` and `/logout` routes. No component
libraries.

**Exercise 2 — EcoID login.** Reproduced the Assist admin SPA's auth flow:

- `src/services/auth.service.ts` — near-verbatim copy of the admin's
  `AuthService` (`oidc-client-ts`, authorization-code flow with PKCE, scope
  `openid profile email ecoonline:api`, silent renew).
- `src/config.ts` — like the admin's `config.ts`, the auth authority and
  client id are fetched at runtime from the Assist API's `/Config/Admin`
  endpoint, with `.env` values as fallback.
- `src/main.ts` — the OIDC callback is completed *before* the app mounts;
  unauthenticated visitors are redirected straight to EcoID.
- Verified end-to-end: EcoID login (via Azure federation) returns to the app,
  which greets the signed-in user by name and email.

**Exercise 3 — Embedded Assist chat.** Used the Assist API's bootstrap
endpoint (`/Scripts/GetScripts/{container}/{orgId}/platform`, from
`ScriptsController.cs`) rather than hardcoding component asset URLs. It
injects the current content-hashed `index.js`/`style.css` from the CDN and
mounts `<eco-assist-trigger-icon>` plus the `<eco-assist>` panel. Verified:
the trigger renders and the chat panel opens against the Test environment.

**Exercise 4 — Custom prompt.** Created in the browser via the Assist admin
Prompt Manager (product `platform`, scoped to the exercise organisation).
Verified: the prompt button appears in the embedded chat and answers.

**Exercise 5 — Hosting (prepared, not applied).** OpenTofu config in
`infra/`, modeled on `platform-assist/tofu`: private S3 bucket readable only
by CloudFront (Origin Access Control), default `*.cloudfront.net` HTTPS
domain, and the SPA fallback pattern (S3 403/404 → `/index.html` plus the
`spa-redirect` viewer-request function). Region `eu-west-1`, matching
platform-assist's Test environment. Validated with `tofu validate`; `apply`
waits for AWS access to account 828495835374.

## The two cross-origin issues

Both come from the same principle: other systems only trust **origins they
have been told about in advance**, and our app introduced a brand-new origin.

1. **EcoID redirect URI (login).** An OIDC server only sends users back to
   redirect URIs registered for the client. Running on `localhost:5173`
   produced `invalid_client` at the token exchange, because that origin was
   never registered. The reference repo's CLI (`cli/src/assist_cli/envs.py`)
   revealed the Test client's registered redirect URI is
   `http://localhost:7070/oidc-callback` — so the fix was simply moving the
   dev server to port 7070. The same issue will recur when the app is hosted:
   the CloudFront URL's `/oidc-callback` must be added to the client's
   redirect URIs before hosted login can work.

2. **Assist API allowed domains (chat).** Browsers block cross-origin API
   calls unless the API's CORS allowlist names the calling origin. The chat
   worked from `localhost:7070` because the Test API already allows local
   development origins — but the future CloudFront origin is unknown to it,
   so it must be added to the Test Assist API's allowed domains after
   deployment, or the hosted chat's requests will be blocked.

Locally we only had to *fix* the first; the second surfaced as a documented
requirement (see `infra/README.md`) that becomes real at deploy time.

## Current state

- Runs locally at `http://localhost:7070` (login, chat, and prompt all work).
- Source on GitHub: https://github.com/KonradTT/Assist-app
- Not yet hosted — `tofu apply` + the two wiring steps above remain once AWS
  access is granted.
