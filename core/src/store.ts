import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { alanHome } from "./config.js";
import type { AlanEvent, CalendarEntry } from "./events.js";

/** One local file holds Alan's picture of your world. */
export class Store {
  readonly db: DatabaseSync;

  constructor(path = join(alanHome(), "alan.db")) {
    this.db = new DatabaseSync(path);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        key TEXT PRIMARY KEY, kind TEXT NOT NULL, source TEXT NOT NULL,
        title TEXT NOT NULL, at TEXT, facts TEXT,
        created_at TEXT NOT NULL, decision TEXT, delivered_at TEXT
      );
      CREATE TABLE IF NOT EXISTS calendar (
        account TEXT NOT NULL, id TEXT NOT NULL, title TEXT NOT NULL,
        start TEXT NOT NULL, end TEXT NOT NULL, all_day INTEGER NOT NULL,
        PRIMARY KEY (account, id)
      );
      CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL);
    `);
  }

  get(k: string): string | undefined {
    const row = this.db.prepare("SELECT v FROM kv WHERE k = ?").get(k) as { v: string } | undefined;
    return row?.v;
  }

  set(k: string, v: string): void {
    this.db.prepare("INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").run(k, v);
  }

  /** Returns false if this event was already recorded, so nothing is announced twice. */
  record(e: AlanEvent, decision: "break" | "wait", now: Date): boolean {
    const res = this.db
      .prepare(
        `INSERT OR IGNORE INTO events (key, kind, source, title, at, facts, created_at, decision)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(e.key, e.kind, e.source, e.title, e.at ?? null, JSON.stringify(e.facts ?? {}), now.toISOString(), decision);
    return Number(res.changes) > 0;
  }

  /** Events that waited and haven't been told to you yet: the greeting's queue. */
  waiting(): AlanEvent[] {
    const rows = this.db
      .prepare("SELECT * FROM events WHERE decision = 'wait' AND delivered_at IS NULL ORDER BY created_at")
      .all() as Array<Record<string, string>>;
    return rows.map((r) => ({
      key: r.key, kind: r.kind as AlanEvent["kind"], source: r.source, title: r.title,
      at: r.at ?? undefined, facts: JSON.parse(r.facts ?? "{}"),
    }));
  }

  markDelivered(keys: string[], now: Date): void {
    const stmt = this.db.prepare("UPDATE events SET delivered_at = ? WHERE key = ?");
    for (const k of keys) stmt.run(now.toISOString(), k);
  }

  /** Replace one account's entries that start inside [from, to) with a fresh fetch. */
  replaceCalendarWindow(account: string, from: Date, to: Date, entries: CalendarEntry[]): void {
    this.db.exec("BEGIN");
    try {
      this.db
        .prepare("DELETE FROM calendar WHERE account = ? AND start >= ? AND start < ?")
        .run(account, from.toISOString(), to.toISOString());
      this.upsertCalendar(entries);
      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }
  }

  upsertCalendar(entries: CalendarEntry[]): void {
    const del = this.db.prepare("DELETE FROM calendar WHERE account = ? AND id = ?");
    const put = this.db.prepare(
      `INSERT INTO calendar (account, id, title, start, end, all_day) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(account, id) DO UPDATE SET title = excluded.title, start = excluded.start,
       end = excluded.end, all_day = excluded.all_day`,
    );
    for (const e of entries) {
      if (e.cancelled) del.run(e.account, e.id);
      else put.run(e.account, e.id, e.title, e.start, e.end, e.allDay ? 1 : 0);
    }
  }

  /** Calendar entries overlapping [from, to), both accounts merged, in start order. */
  calendarBetween(from: Date, to: Date): CalendarEntry[] {
    const rows = this.db
      .prepare("SELECT * FROM calendar WHERE start < ? AND end > ? ORDER BY start")
      .all(to.toISOString(), from.toISOString()) as Array<Record<string, string | number>>;
    return rows.map((r) => ({
      id: String(r.id), account: String(r.account), title: String(r.title),
      start: String(r.start), end: String(r.end), allDay: r.all_day === 1, cancelled: false,
    }));
  }

  // Focus (R4): on unless `alan free` set an end time in the future.
  isFocused(now: Date): boolean {
    const until = this.get("free_until");
    return !until || new Date(until) <= now;
  }
}
