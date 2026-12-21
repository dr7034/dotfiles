/** Every source turns what happens into these. */
export type EventKind =
  | "meeting.soon"
  | "calendar.clash"
  | "slack.waiting"
  | "review.requested"
  | "agent.blocked"
  | "agent.finished"
  | "build.failed"
  | "linear.assigned";

export interface AlanEvent {
  /** Stable identity, so the same thing is never announced twice. */
  key: string;
  kind: EventKind;
  source: string;
  title: string;
  /** ISO time the event is about (e.g. meeting start). */
  at?: string;
  /** Extra facts rules can look at (e.g. branch, minutesUntil). */
  facts?: Record<string, string | number | boolean>;
}

export interface CalendarEntry {
  id: string;
  account: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  cancelled: boolean;
}
