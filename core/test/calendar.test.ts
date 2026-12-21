import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarEvents, fetchWindow, parseEvent } from "../src/sources/calendar.ts";
import type { CalendarEntry } from "../src/events.ts";

const now = new Date("2026-12-21T09:00:00Z");
const at = (mins: number) => new Date(now.getTime() + mins * 60000).toISOString();
const entry = (id: string, account: string, startMin: number, endMin: number, extra: Partial<CalendarEntry> = {}): CalendarEntry =>
  ({ id, account, title: id, start: at(startMin), end: at(endMin), allDay: false, cancelled: false, ...extra });

test("a meeting starting within 5 minutes is 'soon'; later or started ones are not", () => {
  const out = calendarEvents([entry("standup", "work", 4, 20), entry("later", "work", 30, 60), entry("now", "work", -1, 30)], now);
  assert.deepEqual(out.filter((e) => e.kind === "meeting.soon").map((e) => e.title), ["standup"]);
  assert.equal(out[0].facts?.minutesUntil, 4);
});

test("overlaps across work and personal are clashes; same account and all-day are not", () => {
  const out = calendarEvents([
    entry("review", "work", 60, 120), entry("dentist", "personal", 90, 150),
    entry("a", "work", 200, 260), entry("b", "work", 210, 230),
    entry("holiday", "personal", -600, 1000, { allDay: true }),
  ], now);
  const clashes = out.filter((e) => e.kind === "calendar.clash");
  assert.equal(clashes.length, 1);
  assert.match(clashes[0].title, /review.*dentist/);
});

test("clash keys are stable regardless of order", () => {
  const a = calendarEvents([entry("x", "work", 60, 120), entry("y", "personal", 90, 150)], now);
  const b = calendarEvents([entry("y", "personal", 90, 150), entry("x", "work", 60, 120)], now);
  assert.equal(a[0].key, b[0].key);
});

test("Google events parse, including all-day and cancelled", () => {
  assert.equal(parseEvent("work", { id: "1", start: { date: "2026-12-22" }, end: { date: "2026-12-23" } })?.allDay, true);
  assert.equal(parseEvent("work", { id: "2", status: "cancelled", start: { dateTime: at(0) }, end: { dateTime: at(5) } })?.cancelled, true);
  assert.equal(parseEvent("work", { id: "3" }), undefined);
});

test("fetchWindow refreshes the token, pages through results, and sends the bearer token", async () => {
  process.env.ALAN_SECRET_GOOGLE_CLIENT_ID = "cid";
  process.env.ALAN_SECRET_GOOGLE_CLIENT_SECRET = "cs";
  process.env.ALAN_SECRET_GOOGLE_WORK = "refresh";
  const calls: string[] = [];
  const fake = (async (url: string | URL, init?: RequestInit) => {
    const u = String(url);
    calls.push(u);
    if (u.includes("oauth2")) return Response.json({ access_token: "tok" });
    assert.equal((init?.headers as Record<string, string>).authorization, "Bearer tok");
    const page2 = u.includes("pageToken=p2");
    return Response.json({
      items: [{ id: page2 ? "b" : "a", summary: page2 ? "B" : "A", start: { dateTime: at(10) }, end: { dateTime: at(20) } }],
      nextPageToken: page2 ? undefined : "p2",
    });
  }) as typeof fetch;
  const out = await fetchWindow({ label: "work", calendars: ["primary"] }, now, new Date(at(60)), fake);
  assert.deepEqual(out.map((e) => e.title), ["A", "B"]);
  assert.equal(calls.length, 3);
});
