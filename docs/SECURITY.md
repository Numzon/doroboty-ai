# Prototype data boundary

This static frontend has no trusted server or real authentication. Role-specific UI and local transition checks organize the scenario; anyone using the browser can inspect all stored data. Use synthetic data only.

No API keys, credentials, real CVs or private material belong in frontend source, JSON, localStorage or exports. Exports include private-in-the-UI source/recruiter notes.

The OpenAI key for screening-question proposals lives only in a git-ignored `.env.local` read by the Vite dev/preview Node process. Never give it a `VITE_` prefix, commit it or paste it into the UI. Only job title, description and critical requirements are sent to OpenAI; never send CVs or candidate answers. Anyone who can reach the dev/preview server can spend the key's quota, so keep it bound to 127.0.0.1 and use a key with a low spending limit.

Render imported text through React text nodes, validate imports with shared Zod schemas, reject unsupported versions, duplicate IDs, broken references and oversized files. Never overwrite an unreadable save automatically.
