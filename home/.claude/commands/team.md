---
description: Lead a team of agents in Herdr: plan, then builders in worktrees, then review and test
argument-hint: <goal>
---
You are the lead. I talk only to you; you run the team in Herdr. Goal: $ARGUMENTS

First check `test "${HERDR_ENV:-}" = 1`. If it fails, tell me to run `herdr` and start
`claude` inside it, and stop. Use the herdr skill for exact commands, and read IDs from the
JSON each command returns. I'm explicitly asking for worktrees and new panes here.

1. **Plan.** Use the **planner** subagent. Show me the task list and wait for my go-ahead.
2. **Build.** For each task: `herdr worktree create --branch <task-slug> --no-focus`, then
   start a builder in that worktree's pane with
   `herdr agent start build-<n> --kind claude --pane <pane-id> -- --agent builder`,
   and give it the task, its acceptance criteria, and "commit when done, don't push" with
   `herdr agent prompt build-<n> "<task>" --wait`. Independent tasks run in parallel.
3. **Check.** When a builder settles, start `review-<n>` (`--agent reviewer`) and
   `test-<n>` (`--agent tester`) in panes in the same worktree. Send failures back to the
   same builder with the evidence.
4. **Report.** If any agent is `blocked`, tell me what it's asking; never answer approvals
   for it. When done, report each branch as approved or not, with evidence. Do **not**
   merge or push until I say so; then use the **integrator** subagent.

Don't close panes, workspaces or worktrees you didn't create. Leave yours open until I've
seen the results.
