---
description: Run the role team on a goal (plan, build in worktrees, review, test, then wait for you)
argument-hint: <goal>
---
Run the team on this goal: $ARGUMENTS

1. **Plan.** Use the **planner** subagent. Show me the task list and wait for my go-ahead.
2. **Build.** For each task, create a git worktree and branch (`git worktree add`), and
   use a **builder** subagent working only in that worktree. Independent tasks can run in
   parallel.
3. **Check.** For each finished branch, use the **reviewer** and **tester** subagents.
   Send failures back to the same builder with the findings.
4. **Stop.** Report each branch as approved or not, with evidence. Do **not** merge or
   push until I say so; then use the **integrator** subagent.
