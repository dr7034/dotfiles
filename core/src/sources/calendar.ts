import type { AlanEvent, CalendarEntry } from "../events.js";
import type { CalendarAccount } from "../config.js";
import { requireSecret } from "../secrets.js";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/calendar/v3";
export const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.readonly";

type Fetch = typeof fetch;

export function clientCredentials(): { clientId: string; clientSecret: string } {
  const hint = "Run `alan auth google <label>` after storing your OAuth client (see core/README.md).";
  return {
    clientId: requireSecret("google-client-id", hint),
    clientSecret: requireSecret("google-client-secret", hint),
  };
}

async function accessToken(label: string, f: Fetch): Promise<string> {
  const { clientId, clientSecret } = clientCredentials();
  const refresh = requireSecret(`google-${label}`, `Run \`alan auth google ${label}\`.`);
  const res = await f(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      refresh_token: refresh, grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Google token refresh for "${label}" failed: ${res.status} ${await res.text()}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

interface GEvent {
  id: string;
  status?: string;
  summary?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
}

/** All-day events come as a bare date; treat them as local midnight. */
function toIso(t: { dateTime?: string; date?: string } | undefined): string | undefined {
  if (t?.dateTime) return new Date(t.dateTime).toISOString();
  if (t?.date) return new Date(`${t.date}T00:00:00`).toISOString();
  return undefined;
}

export function parseEvent(account: string, g: GEvent): CalendarEntry | undefined {
  const start = toIso(g.start);
  const end = toIso(g.end);
  if (!start || !end) return undefined;
  return {
    id: g.id, account, title: g.summary ?? "(no title)", start, end,
    allDay: !g.start?.dateTime, cancelled: g.status === "cancelled",
  };
}

/** Fetch every event in [from, to) for one account, across its calendars. */
export async function fetchWindow(acct: CalendarAccount, from: Date, to: Date, f: Fetch = fetch): Promise<CalendarEntry[]> {
  const token = await accessToken(acct.label, f);
  const out: CalendarEntry[] = [];
  for (const cal of acct.calendars) {
    let pageToken: string | undefined;
    do {
      const q = new URLSearchParams({
        singleEvents: "true", orderBy: "startTime", maxResults: "250",
        timeMin: from.toISOString(), timeMax: to.toISOString(),
      });
      if (pageToken) q.set("pageToken", pageToken);
      const res = await f(`${API}/calendars/${encodeURIComponent(cal)}/events?${q}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Calendar "${acct.label}/${cal}" failed: ${res.status} ${await res.text()}`);
      const body = (await res.json()) as { items?: GEvent[]; nextPageToken?: string };
      for (const g of body.items ?? []) {
        const e = parseEvent(acct.label, g);
        if (e) out.push(e);
      }
      pageToken = body.nextPageToken;
    } while (pageToken);
  }
  return out;
}

function sameLocalDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/** Turn calendar state into events: meetings about to start, and clashes across accounts. */
export function calendarEvents(entries: CalendarEntry[], now: Date, soonMinutes = 5): AlanEvent[] {
  const timed = entries.filter((e) => !e.allDay && !e.cancelled);
  const out: AlanEvent[] = [];

  for (const e of timed) {
    const mins = (new Date(e.start).getTime() - now.getTime()) / 60000;
    if (mins > 0 && mins <= soonMinutes) {
      out.push({
        key: `meeting.soon:${e.account}:${e.id}:${e.start}`, kind: "meeting.soon", source: "calendar",
        title: e.title, at: e.start, facts: { account: e.account, minutesUntil: Math.ceil(mins) },
      });
    }
  }

  for (let i = 0; i < timed.length; i++) {
    for (let j = i + 1; j < timed.length; j++) {
      const a = timed[i], b = timed[j];
      if (a.account === b.account) continue;
      const overlap = new Date(a.start) < new Date(b.end) && new Date(b.start) < new Date(a.end);
      if (!overlap || new Date(a.end) <= now || new Date(b.end) <= now) continue;
      const [x, y] = [a, b].sort((p, q) => p.start.localeCompare(q.start));
      out.push({
        key: `calendar.clash:${[`${x.account}:${x.id}`, `${y.account}:${y.id}`].sort().join("|")}:${x.start}:${y.start}`,
        kind: "calendar.clash", source: "calendar",
        title: `"${x.title}" (${x.account}) overlaps "${y.title}" (${y.account})`,
        at: x.start, facts: { today: sameLocalDay(new Date(x.start), now) },
      });
    }
  }
  return out;
}
