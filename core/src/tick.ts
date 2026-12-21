import type { AlanEvent, CalendarEntry } from "./events.js";
import type { Config, CalendarAccount } from "./config.js";
import type { Store } from "./store.js";
import type { Phraser } from "./speech.js";
import { decide } from "./rules.js";
import { calendarEvents } from "./sources/calendar.js";

export interface TickDeps {
  store: Store;
  cfg: Config;
  now: Date;
  fetchCalendar: (acct: CalendarAccount, from: Date, to: Date) => Promise<CalendarEntry[]>;
  phrase: Phraser;
  speak: (text: string) => Promise<void>;
  notify: (title: string, body: string) => void;
  log?: (msg: string) => void;
}

export interface TickResult { recorded: AlanEvent[]; brokeThrough: AlanEvent[]; said?: string }

/** One pass of the core: sync, derive events, apply focus rules, interrupt only if a rule says so. */
export async function tick(d: TickDeps): Promise<TickResult> {
  const { store, cfg, now } = d;
  const from = new Date(now.getTime() - 3_600_000);
  const to = new Date(now.getTime() + cfg.horizonDays * 86_400_000);

  for (const acct of cfg.google.accounts) {
    try {
      store.replaceCalendarWindow(acct.label, from, to, await d.fetchCalendar(acct, from, to));
    } catch (err) {
      d.log?.(`calendar ${acct.label}: ${(err as Error).message}`);
    }
  }

  const events = calendarEvents(store.calendarBetween(from, to), now);
  const focused = store.isFocused(now);
  const recorded: AlanEvent[] = [];
  const brokeThrough: AlanEvent[] = [];
  for (const e of events) {
    const decision = decide(e, cfg.rules, focused);
    if (!store.record(e, decision, now)) continue; // already known: never announced twice
    recorded.push(e);
    if (decision === "break") brokeThrough.push(e);
  }
  if (!brokeThrough.length) return { recorded, brokeThrough };

  // Rate limit: everything that broke through this tick becomes one utterance.
  const fallback = brokeThrough
    .map((e) => (e.kind === "meeting.soon" ? `${e.title} starts in ${e.facts?.minutesUntil} minutes.` : `${e.title}.`))
    .join(" ");
  const said = await d.phrase(
    "Interrupt the user, who is focused on something else, with these items. One or two short sentences, most urgent first.",
    { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, now: now.toISOString(), items: brokeThrough },
    fallback,
  );
  d.notify("Alan", said);
  await d.speak(said).catch((err) => d.log?.(`voice: ${(err as Error).message}`));
  return { recorded, brokeThrough, said };
}
