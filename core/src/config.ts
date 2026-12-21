import { homedir } from "node:os";
import { join } from "node:path";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import type { Rule } from "./rules.js";
import { DEFAULT_RULES } from "./rules.js";

/** Personal config and data live outside the repo (R17). ALAN_HOME overrides, for tests. */
export function alanHome(): string {
  const dir = process.env.ALAN_HOME ?? join(homedir(), ".alan");
  mkdirSync(dir, { recursive: true });
  return dir;
}

export interface CalendarAccount {
  /** Your name for it, e.g. "personal" or "work". Also the Keychain account name. */
  label: string;
  /** Calendar ids to watch; "primary" is the account's main calendar. */
  calendars: string[];
}

export interface VoiceConfig {
  provider: "elevenlabs" | "none";
  /** ElevenLabs voice id: pick a natural Scottish male voice in your voice library. */
  voiceId?: string;
  modelId?: string;
}

export interface Config {
  google: { accounts: CalendarAccount[] };
  voice: VoiceConfig;
  rules: Rule[];
  /** How long `alan free` lasts before focus comes back by itself. */
  freeMinutes: number;
  /** Minimum gap between greetings, so new tabs don't repeat it. */
  greetEveryMinutes: number;
  /** How far ahead the greeting looks. */
  horizonDays: number;
}

export function loadConfig(): Config {
  const path = join(alanHome(), "config.json");
  const user = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Partial<Config>) : {};
  return {
    google: user.google ?? { accounts: [] },
    voice: user.voice ?? { provider: "none" },
    rules: user.rules ?? DEFAULT_RULES,
    freeMinutes: user.freeMinutes ?? 90,
    greetEveryMinutes: user.greetEveryMinutes ?? 30,
    horizonDays: user.horizonDays ?? 3,
  };
}
