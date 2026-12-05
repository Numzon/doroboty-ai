# Prototype data boundary

This frontend has no trusted data server or real authentication. Role-specific UI and local transition checks organize the scenario; anyone using the browser can inspect all stored data. Use synthetic data only.

No API keys, credentials, real CVs or private material belong in frontend source, JSON, localStorage or exports. Exports include private-in-the-UI source/recruiter notes.

The OpenAI key for screening-question proposals lives only on the server: a git-ignored `.env.local`/`.env` for Vite dev/preview and `npm start`, or a host secret in production (on Vercel a Production-only environment variable; separate production key, monthly spending limit). Never give it a `VITE_` prefix, commit it or paste it into the UI. Only job title, description and critical requirements are sent to OpenAI; never send CVs or candidate answers. Anyone who can reach the server can spend the key's quota, so the endpoint rejects cross-site and non-JSON requests and limits calls per client and per day (`AI_LIMIT_PER_HOUR`, `AI_LIMIT_PER_DAY`). On Vercel those limits hold per function instance, so a Vercel Firewall rate-limit rule and the OpenAI spending limit are the hard ceilings (docs/RELEASE.md). Local servers stay bound to 127.0.0.1; set `HOST=0.0.0.0` only on a host. Logs carry statuses and limit hits, never client addresses or request text.

Render imported text through React text nodes, validate imports with shared Zod schemas, reject unsupported versions, duplicate IDs, broken references and oversized files. Never overwrite an unreadable save automatically.
