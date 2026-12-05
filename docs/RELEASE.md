# Release, rollback and incident runbook

Owner: Daniel. The public site runs on **Vercel**: Vercel's CDN serves the built static app (`dist/`) with the security headers from `vercel.json`, and the Vercel Function `api/screening-questions.ts` answers the OpenAI screening-question endpoint (EMP-11) with the same handler as the local production server. The site stores no data: every visitor's scenario stays in their own browser, so there is no database to back up or migrate on the server.

## 1. Prepare a release

1. Pick the Git commit to release on `main` and note its short hash.
2. Run `./scripts/verify` on that commit (or confirm the CI run for it is green). Do not release a red gate.
3. Push to `main`. With the GitHub repository imported into a Vercel project, Vercel builds that commit (settings come from `vercel.json`: `npm ci`, `npm run build`, output `dist/`) and promotes it to production. Other branches get preview deployments.
4. Vercel runs the function on the newest Node.js major allowed by `engines` in `package.json` (26.x today); the local gate runs on Node.js 24 (`.nvmrc`).

## 2. Vercel project configuration

Set these in **Project → Settings → Environment Variables**. Never commit them or paste them into the app. Changes apply only to new deployments: redeploy after editing.

| Variable                            | Environments    | Notes                                                                                                                                                               |
| ----------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OPENAI_API_KEY`                    | Production only | Separate OpenAI project/key for production, with a monthly spending limit. Leave it out of Preview and Development so preview links cannot spend it.                |
| `OPENAI_MODEL`                      | optional        | Default `gpt-6.2-sol`.                                                                                                                                              |
| `AI_LIMIT_PER_HOUR`                 | optional        | Default `5` OpenAI calls per visitor (IP address) per hour.                                                                                                         |
| `AI_LIMIT_PER_DAY`                  | optional        | Default `200` OpenAI calls per rolling 24 hours.                                                                                                                    |
| `VITE_PUBLIC_POSTHOG_PROJECT_TOKEN` | Production only | Optional. Public project token (`phc_…`) of the PostHog **EU** project; enables anonymous analytics (SYS-15). Built into the bundle, so redeploy after changing it. |

On Vercel these limits live in the memory of each function instance. Vercel may run several instances and starts new ones after deployments or idle periods, so they are a first line of defence, not a hard ceiling. The hard ceilings are:

- **OpenAI spending limit** on the production project (required).
- **Vercel Firewall rate limit** (free on Hobby, one rule per project): **Firewall → Configure → + New Rule**, name `ai-proposals`, condition _Request Path_ equals `/api/screening-questions`, action _Rate Limit_, Fixed Window `600` seconds, limit `3` requests, key _IP_, then _Too Many Requests (429)_. Save, **Review Changes**, **Publish**. Counters are per Vercel region.

Also keep **Deployment Protection** at _Standard Protection_ (the default) so preview links require a Vercel login.

In the PostHog project, enable **Settings → Project → Discard client IP data** (the privacy page promises it) and keep **Autocapture** and **Record user sessions** on: the app follows these project settings. Data goes only to `https://eu.i.posthog.com` (remote configuration from `https://eu-assets.i.posthog.com`); a token from a US project will not work because the CSP allows only the EU hosts.

### Other Node.js hosts

`npm start` runs the same app as one Node.js process (`server/production.ts`, built into `dist-server/`): build with `npm ci && npm run build`, health check `/healthz`. It also needs `HOST=0.0.0.0`, the host's `PORT`, and `TRUST_PROXY=1` when the host always puts its own proxy in front of the app (otherwise all visitors share one hourly limit). There the limits hold exactly for a single instance and reset on restart.

## 3. Smoke check after each release (5 minutes)

Run on the production address before announcing the release:

1. The home page and `#/oferty` load over HTTPS with no padlock warning.
2. Choose Anna Kowalska, open an offer, save a draft application and reload: the draft is still there.
3. Choose Karolina Wiśniewska, open a job editor and click **Zaproponuj pytania z AI** once: 2–4 questions appear.
4. In Vercel **Logs** (project level, environment Production, last hour; Hobby keeps runtime logs for one hour), step 3 left a `[screening-questions] POST 200 …ms` line and there are no `[screening-questions] Unexpected failure` lines.
5. After the first release only: in the browser's developer tools (Network → the document request), the response has a `Content-Security-Policy` header.

**Roll back** if step 1, 2 or 5 fails, or if step 3 fails for a reason other than the shown daily limit.

## 4. Roll back

In Vercel, open **Deployments**, choose the previous production deployment and select **Instant Rollback** (on Hobby only the immediately previous production deployment is eligible). Then repeat the smoke check.

- After a rollback Vercel stops promoting new pushes to production. When the fix is ready, push it and **Promote** the new deployment (or `vercel promote <url>`) to resume automatic releases.
- A rollback restores the earlier build with the environment variables it was built with; to change a variable, edit it and redeploy instead.
- Data effect: visitors' saved scenarios stay in their browsers. An older version can read newer saves, but its first save drops fields it does not know (for example screening questions added in a later version).

## 5. Incident runbook

| Symptom                                                           | First action                                                                                                                                                                           |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site down or blank                                                | Check the Vercel status page and the deployment's build and runtime logs; if it started after a release, roll back.                                                                    |
| Unexpected OpenAI costs or many `AI limit reached` log lines      | Lower the Firewall rule or `AI_LIMIT_PER_DAY` and redeploy, or remove `OPENAI_API_KEY` and redeploy to switch AI off. Rotate the key in the OpenAI dashboard if you suspect it leaked. |
| `OpenAI responded with HTTP 401` in logs                          | The key was revoked or mistyped: create a new key, update the Vercel variable and redeploy.                                                                                            |
| A visitor reports a blank page or the "Coś poszło nie tak" screen | Ask which page and browser, reproduce it locally with `npm run dev`, fix and release. The visitor can download their data from the crash screen.                                       |

Tell affected testers what happened and when it will be fixed. Do not ask them to send personal data or their exported scenario unless they choose to.
