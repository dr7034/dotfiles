import { test } from "node:test";
import assert from "node:assert/strict";
import { freshHome } from "./helpers.ts";
import { claudePhraser, MODEL } from "../src/speech.ts";
import { elevenLabs } from "../src/voice/index.ts";
import type Anthropic from "@anthropic-ai/sdk";

const fakeClient = (impl: (body: Record<string, unknown>) => unknown) =>
  ({ messages: { create: async (b: Record<string, unknown>) => impl(b) } }) as unknown as Anthropic;

test("Alan's words come from Haiku, with the persona and the facts", async () => {
  let sent: Record<string, unknown> = {};
  const p = claudePhraser(fakeClient((b) => { sent = b; return { stop_reason: "end_turn", content: [{ type: "text", text: "Morning." }] }; }));
  assert.equal(await p("greet", { a: 1 }, "fallback"), "Morning.");
  assert.equal(sent.model, MODEL);
  assert.match(String(sent.system), /Alan/);
  assert.match(JSON.stringify(sent.messages), /\\"a\\": 1/);
});

test("refusal, errors and empty replies fall back to the plain facts", async () => {
  assert.equal(await claudePhraser(fakeClient(() => ({ stop_reason: "refusal", content: [] })))("t", {}, "plain"), "plain");
  assert.equal(await claudePhraser(fakeClient(() => { throw new Error("offline"); }))("t", {}, "plain"), "plain");
  assert.equal(await claudePhraser(fakeClient(() => ({ stop_reason: "end_turn", content: [] })))("t", {}, "plain"), "plain");
});

test("ElevenLabs is called with the configured voice and the audio is played", async () => {
  freshHome();
  process.env.ALAN_SECRET_ELEVENLABS_API_KEY = "k";
  let url = "", headers: Record<string, string> = {}, played = "";
  const fake = (async (u: string | URL, init?: RequestInit) => {
    url = String(u); headers = init?.headers as Record<string, string>;
    return new Response(new Uint8Array([1, 2, 3]));
  }) as typeof fetch;
  await elevenLabs({ provider: "elevenlabs", voiceId: "scot123" }, fake, (f) => { played = f; }).speak("Aye.");
  assert.match(url, /text-to-speech\/scot123/);
  assert.equal(headers["xi-api-key"], "k");
  assert.match(played, /last-utterance\.mp3$/);
});
