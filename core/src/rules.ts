import type { AlanEvent, EventKind } from "./events.js";

/**
 * Focus rules (R7): plain rules you set, never AI judgment.
 * Anything not matched by a "break" rule waits for the next greeting.
 */
export interface Rule {
  kind: EventKind;
  action: "break" | "wait";
  /** Optional fact conditions; all must match. Arrays mean "any of". */
  when?: Record<string, string | number | boolean | Array<string | number | boolean>>;
}

/** The defaults agreed in PLAN.md. Override in ~/.alan/config.json. */
export const DEFAULT_RULES: Rule[] = [
  { kind: "meeting.soon", action: "break" },
  { kind: "agent.blocked", action: "break" },
  { kind: "build.failed", action: "break", when: { branch: ["main", "production"] } },
  { kind: "calendar.clash", action: "break", when: { today: true } },
  { kind: "slack.waiting", action: "wait" },
  { kind: "review.requested", action: "wait" },
  { kind: "agent.finished", action: "wait" },
  { kind: "linear.assigned", action: "wait" },
  { kind: "build.failed", action: "wait" },
  { kind: "calendar.clash", action: "wait" },
];

function matches(rule: Rule, e: AlanEvent): boolean {
  if (rule.kind !== e.kind) return false;
  for (const [k, want] of Object.entries(rule.when ?? {})) {
    const got = e.facts?.[k];
    if (Array.isArray(want) ? !want.includes(got as never) : got !== want) return false;
  }
  return true;
}

/**
 * In focus (the default, R4) the first matching rule wins and unmatched events wait.
 * Out of focus (`alan free`) everything breaks through.
 */
export function decide(e: AlanEvent, rules: Rule[], focused: boolean): "break" | "wait" {
  if (!focused) return "break";
  return rules.find((r) => matches(r, e))?.action ?? "wait";
}
