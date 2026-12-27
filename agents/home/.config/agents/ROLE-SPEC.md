# Role spec

A role is one Markdown file in `~/.config/agents/roles/`, named `<name>.md`. Any agent
tool can follow it: Claude Code loads it as a subagent; for other tools the lead sends
its text as the first prompt. Create one with `role new <name>`, or ask an agent with the
`role` prompt (`/role` in Claude Code). Check them with `role check`.

## Frontmatter (between `---` lines at the top)

| Field | Required | Value |
|---|---|---|
| `name` | yes | Same as the file name: lowercase letters, digits, hyphens. |
| `description` | yes | One sentence: what it does and when to use it. The lead picks roles by this. |
| `area` | yes | Free text for grouping, e.g. engineering, leadership, product, operations. |
| `writes` | yes | `none`: never edits files. `scope`: edits only the files in its task's scope. |
| `tools` | no | Claude Code only: the tools it may use, comma-separated. Leave it out to allow all (needed for connectors). With `writes: none`, it must not include Edit, Write, MultiEdit or NotebookEdit. |

## Body

Write it to the agent, in the second person. Four parts, in this order:

1. **Who:** "You are the <role>." and the one outcome it's responsible for.
2. **Does:** how it works, as short bullets.
3. **Never:** the hard limits: what it must not touch, send, run or decide.
4. **Hands back:** what it returns, and in what shape.

Keep it under about 40 lines. A role is a job description, not a manual.

## Where roles live

- `~/.config/agents/roles/` holds both kinds:
  - **Shared** roles are links into the dotfiles repo, so they're version-controlled.
    The repo is public: nothing company- or person-specific.
  - **Private** roles are plain files, created with `role new <name> --private`. They stay
    on this machine only.
- `~/.config/agents/team.conf` sets which agent tool runs each role. Roles not listed use
  `default`.
