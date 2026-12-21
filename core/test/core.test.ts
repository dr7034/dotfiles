import { test } from "node:test";
import assert from "node:assert/strict";
import { freshHome } from "./helpers.ts";
import { Store } from "../src/store.ts";
import { loadConfig } from "../src/config.ts";
import { tick } from "../src/tick.ts";
import { greet, plainGreeting } from "../src/greeting.ts";
import type { CalendarEntry } from "../src/events.ts";
import type { Phraser } from "../src/speech.ts";

const now = new Date("2026-12-21T09:00:00Z");
const at = (m: number) => new Date(now.getTime() + m * 60000).toISOString();
const plain: Phraser = async (_t, _f, fallback) => fallback;

function setup(entries: Record<string, CalendarEntry[]>) {
  freshHome();
  const store = new Store();
  const cfg = { ...loadConfig(), google: { accounts: [{ label: "work", calendars: ["primary"] }, { label: "personal", calendars: ["primary"] }] } };
  const spoken: string[] = [];
  const deps = {
    store, cfg, now, phrase: plain,
    fetchCalendar: async (a: { label: string }) => entries[a.label] ?? [],
    speak: async (t: string) => { spoken.push(t); },
    notify: () => {},
  };
  return { store, cfg, spoken, deps };
}

const mk = (id: string, account: string, s: number, e: number): CalendarEntry =>
  ({ id, account, title: id, start: at(s), end: at(e), allDay: false, cancelled: false });

test("a meeting in 4 minutes is spoken once, even across ticks", async () => {
  const { spoken, deps } = setup({ work: [mk("Standup", "work", 4, 20)] });
  await tick(deps);
  await tick(deps);
  assert.equal(spoken.length, 1);
  assert.match(spoken[0], /Standup starts in 4 minutes/);
});

test("several break-throughs in one tick become one utterance", async () => {
  const { spoken, deps } = setup({ work: [mk("Standup", "work", 3, 20), mk("Sync", "work", 2, 5)] });
  const r = await tick(deps);
  assert.equal(r.brokeThrough.length, 2);
  assert.equal(spoken.length, 1);
});

test("a clash on another day waits silently, then appears in the next greeting, once", async () => {
  const { store, cfg, spoken, deps } = setup({
    work: [mk("Planning", "work", 1500, 1560)],
    personal: [mk("Gym", "personal", 1530, 1590)],
  });
  await tick(deps);
  assert.equal(spoken.length, 0);
  const g = await greet(store, cfg, plain, now);
  assert.match(g!.text, /While you were away: "Planning".*"Gym"/);
  const again = await greet(store, cfg, plain, new Date(now.getTime() + 31 * 60000));
  assert.doesNotMatch(again!.text, /While you were away/);
});

test("greeting is throttled so new tabs don't repeat it", async () => {
  const { store, cfg } = setup({});
  assert.ok(await greet(store, cfg, plain, now));
  assert.equal(await greet(store, cfg, plain, new Date(now.getTime() + 5 * 60000)), undefined);
  assert.ok(await greet(store, cfg, plain, new Date(now.getTime() + 5 * 60000), { force: true }));
});

test("with nothing new, the greeting is one line", () => {
  assert.equal(plainGreeting({ now: "", timezone: "UTC", focus: "on", waitedForYou: [], restOfToday: [], comingUp: [] }), "Nothing new. Carry on.");
});

test("alan free lets everything through; focus is on by default", async () => {
  const { store } = setup({});
  assert.equal(store.isFocused(now), true);
  store.set("free_until", at(30));
  assert.equal(store.isFocused(now), false);
  assert.equal(store.isFocused(new Date(at(31))), true);
});

test("a failing calendar doesn't stop the other one", async () => {
  const { spoken, deps } = setup({ personal: [mk("Call mum", "personal", 3, 10)] });
  const logs: string[] = [];
  deps.fetchCalendar = async (a: { label: string }) => {
    if (a.label === "work") throw new Error("403 admin policy");
    return [mk("Call mum", "personal", 3, 10)];
  };
  await tick({ ...deps, log: (m: string) => logs.push(m) });
  assert.equal(spoken.length, 1);
  assert.match(logs[0], /work: 403/);
});
