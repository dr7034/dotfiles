---
description: Review the current branch against main for correctness bugs
argument-hint: [focus]
---
Act as the reviewer in `~/.config/agents/roles/reviewer.md` (in Claude Code, use the **reviewer**
subagent) and review this branch's changes against `main`
(`git diff main...HEAD`), plus any uncommitted changes. Focus: $ARGUMENTS

Report correctness bugs most severe first, each with file:line and a concrete failure
case. Run the tests and include the real output. No style nits unless I asked.
