---
description: Create a new agent role with me, following the role spec
argument-hint: <what the role is for>
---
Help me create a new agent role: $ARGUMENTS
(If that shows literally as a placeholder, the role is what I described alongside this file.)

1. Read `~/.config/agents/ROLE-SPEC.md`, and run `role list` so the new role doesn't
   duplicate an existing one. If one already covers it, say so and stop.
2. Ask me only what you can't infer, in one message: what it's responsible for, whether it
   edits files, what it must never do, and whether it's private (company- or
   person-specific) or shared (the dotfiles repo is public).
3. Run `role new <name>` (add `--private` if private) to create the file, then write it to
   the spec: frontmatter, then Who, Does, Never, Hands back. Under about 40 lines.
4. Run `role check <name>` and fix anything it reports, then `role sync` so every agent
   tool sees it.
5. Show me the finished role. If a different tool should run it, tell me the line to add
   to `~/.config/agents/team.conf`.
