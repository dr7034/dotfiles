#!/usr/bin/env node
import { loadConfig } from "./config.js";
import { Store } from "./store.js";
import { claudePhraser } from "./speech.js";
import { makeVoice } from "./voice/index.js";
import { notify } from "./notify.js";
import { greet } from "./greeting.js";
import { tick } from "./tick.js";
import { fetchWindow } from "./sources/calendar.js";
import { authGoogle } from "./auth.js";
import { setSecret } from "./secrets.js";

const [cmd = "help", ...args] = process.argv.slice(2);
const cfg = loadConfig();
const store = new Store();
const voice = makeVoice(cfg.voice);
const log = (m: string) => console.error(`[alan ${new Date().toISOString()}] ${m}`);

async function readStdin(): Promise<string> {
  let s = "";
  for await (const chunk of process.stdin) s += chunk;
  return s.trim();
}

const runTick = () =>
  tick({ store, cfg, now: new Date(), fetchCalendar: fetchWindow, phrase: claudePhraser(), speak: voice.speak, notify, log });

switch (cmd) {
  case "greet": {
    const r = await greet(store, cfg, claudePhraser(), new Date(), { force: args.includes("--force") });
    if (r) {
      console.log(`\n  ${r.text}\n`);
      await voice.speak(r.text).catch((e) => log(`voice: ${(e as Error).message}`));
    }
    break;
  }
  case "daemon": {
    const every = Number(args[0] ?? 60) * 1000;
    log(`core running, every ${every / 1000}s`);
    for (;;) {
      await runTick().catch((e) => log((e as Error).message));
      await new Promise((r) => setTimeout(r, every));
    }
  }
  case "tick": {
    const r = await runTick();
    console.log(JSON.stringify({ recorded: r.recorded.length, brokeThrough: r.brokeThrough.map((e) => e.title), said: r.said }, null, 2));
    break;
  }
  case "free": {
    const mins = Number(args[0] ?? cfg.freeMinutes);
    store.set("free_until", new Date(Date.now() + mins * 60_000).toISOString());
    console.log(`Focus off for ${mins} minutes. Everything will come through.`);
    break;
  }
  case "focus":
    store.set("free_until", new Date(0).toISOString());
    console.log("Focus on. Only your break-through rules will interrupt.");
    break;
  case "status":
    console.log(JSON.stringify({
      focus: store.isFocused(new Date()) ? "on" : "off",
      waiting: store.waiting().map((e) => e.title),
      accounts: cfg.google.accounts.map((a) => a.label),
      voice: cfg.voice.provider,
    }, null, 2));
    break;
  case "say":
    await voice.speak(args.join(" ") || "Aye, I'm here.");
    break;
  case "auth":
    if (args[0] !== "google" || !args[1]) throw new Error("Usage: alan auth google <label>");
    await authGoogle(args[1]);
    break;
  case "secret":
    if (args[0] !== "set" || !args[1]) throw new Error("Usage: echo VALUE | alan secret set <name>");
    setSecret(args[1], await readStdin());
    console.log(`Stored "${args[1]}" in the Keychain.`);
    break;
  default:
    console.log(`alan greet [--force] | daemon [seconds] | tick | free [minutes] | focus | status | say <text>
     auth google <label> | secret set <name>`);
}
