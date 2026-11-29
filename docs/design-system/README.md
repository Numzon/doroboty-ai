# DoRoboty.ai design system

**Green Editorial v1 is the visual source of truth for new and changed UI.** It comes from the reviewed job listing and offer prototype, and the running React app has been migrated to it (see [the migration record](../tasks/green-editorial-app-migration.md)). Keep applying the treatment within the scope of each UI task.

1. Read [AGENTS.md](../../AGENTS.md) and the relevant product requirements.
2. Use the [Green Editorial agent guide](green-editorial/design.md) for visual rules, host component owners and verification.
3. Consult the [component documentation](green-editorial/component-documentation.md) for anatomy, responsive rules, states and evidence.
4. Open the working [listing](green-editorial/examples/index.html) or [offer](green-editorial/examples/index.html#oferta/ai-engineer) in a browser. The [reference stylesheet](green-editorial/styles/reference.css) drives both views. The [repository skill](../../.agents/skills/green-editorial-ui/SKILL.md) is available to coding agents.

The existing [Poster People package](agent-kit/README.md), host notes and audit evidence are retained as historical references and implementation context. The existing `npm run design-system:dev` and `npm run design-system:check` commands still serve and verify that archived kit. They do not preview or validate Green Editorial. The Green Editorial examples open directly from disk.
