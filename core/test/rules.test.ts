import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, DEFAULT_RULES } from "../src/rules.ts";
import type { AlanEvent } from "../src/events.ts";

const ev = (kind: AlanEvent["kind"], facts: AlanEvent["facts"] = {}): AlanEvent => ({ key: kind, kind, source: "t", title: kind, facts });

test("in focus, only the agreed events break through", () => {
  assert.equal(decide(ev("meeting.soon"), DEFAULT_RULES, true), "break");
  assert.equal(decide(ev("agent.blocked"), DEFAULT_RULES, true), "break");
  assert.equal(decide(ev("build.failed", { branch: "main" }), DEFAULT_RULES, true), "break");
  assert.equal(decide(ev("build.failed", { branch: "production" }), DEFAULT_RULES, true), "break");
  assert.equal(decide(ev("calendar.clash", { today: true }), DEFAULT_RULES, true), "break");
});

test("in focus, everything else waits", () => {
  for (const k of ["slack.waiting", "review.requested", "agent.finished", "linear.assigned"] as const)
    assert.equal(decide(ev(k), DEFAULT_RULES, true), "wait", k);
  assert.equal(decide(ev("build.failed", { branch: "feature/x" }), DEFAULT_RULES, true), "wait");
  assert.equal(decide(ev("calendar.clash", { today: false }), DEFAULT_RULES, true), "wait");
});

test("an event with no rule waits (nagging is the worse failure)", () => {
  assert.equal(decide(ev("slack.waiting"), [], true), "wait");
});

test("out of focus, everything comes through", () => {
  assert.equal(decide(ev("slack.waiting"), DEFAULT_RULES, false), "break");
});
