import type { AlanEvent, CalendarEntry } from "./events.js";
import type { Store } from "./store.js";
import type { Config } from "./config.js";
import type { Phraser } from "./speech.js";

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function hhmm(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export interface GreetingFacts {
  now: string;
  timezone: string;
  focus: "on" | "off";
  waitedForYou: Array<{ kind: string; title: string; at?: string }>;
  restOfToday: Array<{ title: string; account: string; start: string; allDay: boolean }>;
  comingUp: Array<{ day: string; items: string[] }>;
}

export function gatherFacts(store: Store, cfg: Config, now: Date): { facts: GreetingFacts; waited: AlanEvent[] } {
  const waited = store.waiting();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  const horizon = new Date(now.getTime() + cfg.horizonDays * 86_400_000);

  const today = store.calendarBetween(now, endOfToday);
  const later = store.calendarBetween(endOfToday, horizon);
  const byDay = new Map<string, string[]>();
  for (const e of later) {
    const day = new Date(e.start).toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" });
    byDay.set(day, [...(byDay.get(day) ?? []), e.allDay ? e.title : `${hhmm(e.start)} ${e.title}`]);
  }

  return {
    waited,
    facts: {
      now: now.toISOString(),
      timezone: tz(),
      focus: store.isFocused(now) ? "on" : "off",
      waitedForYou: waited.map((w) => ({ kind: w.kind, title: w.title, at: w.at })),
      restOfToday: today.map((e: CalendarEntry) => ({ title: e.title, account: e.account, start: e.start, allDay: e.allDay })),
      comingUp: [...byDay].map(([day, items]) => ({ day, items })),
    },
  };
}

/** Plain-text version: used when Claude is unavailable, and as the honest floor. */
export function plainGreeting(f: GreetingFacts): string {
  const parts: string[] = [];
  const timed = f.restOfToday.filter((e) => !e.allDay);
  if (timed.length) parts.push(`Next: ${timed[0].title} at ${hhmm(timed[0].start)}${timed.length > 1 ? `, then ${timed.length - 1} more today` : ""}.`);
  if (f.waitedForYou.length) parts.push(`While you were away: ${f.waitedForYou.map((w) => w.title).join("; ")}.`);
  if (f.comingUp.length) parts.push(`Coming up: ${f.comingUp.map((d) => `${d.day} (${d.items.length})`).join(", ")}.`);
  return parts.length ? parts.join(" ") : "Nothing new. Carry on.";
}

export interface GreetResult { text: string; spoke: boolean }

/**
 * R1: speaks first when you open the terminal. Throttled so new tabs don't repeat it,
 * and the waiting queue is marked as told once it's been said.
 */
export async function greet(
  store: Store, cfg: Config, phrase: Phraser, now: Date, opts: { force?: boolean } = {},
): Promise<GreetResult | undefined> {
  const last = store.get("last_greet");
  if (!opts.force && last && now.getTime() - new Date(last).getTime() < cfg.greetEveryMinutes * 60_000) return undefined;

  const { facts, waited } = gatherFacts(store, cfg, now);
  const fallback = plainGreeting(facts);
  const text = await phrase(
    "The user has just opened their terminal. Greet them and tell them, briefly, what matters: what's next today, anything that waited for them, and what's coming in the days ahead. Under 80 words.",
    facts,
    fallback,
  );
  store.markDelivered(waited.map((w) => w.key), now);
  store.set("last_greet", now.toISOString());
  return { text, spoke: true };
}
