import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { VoiceConfig } from "../config.js";
import { alanHome } from "../config.js";
import { getSecret } from "../secrets.js";

export interface Voice {
  /** Speak without blocking the caller; the audio plays in the background. */
  speak(text: string): Promise<void>;
}

const silent: Voice = { async speak() {} };

/**
 * ElevenLabs text-to-speech: a natural Scottish male voice from your voice library (R3, R6).
 * API key in Keychain as "elevenlabs-api-key".
 */
export function elevenLabs(cfg: VoiceConfig, f: typeof fetch = fetch, play = playFile): Voice {
  return {
    async speak(text) {
      const key = getSecret("elevenlabs-api-key");
      if (!key || !cfg.voiceId) return;
      const res = await f(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(cfg.voiceId)}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: { "xi-api-key": key, "content-type": "application/json", accept: "audio/mpeg" },
          body: JSON.stringify({ text, model_id: cfg.modelId ?? "eleven_multilingual_v2" }),
        },
      );
      if (!res.ok) throw new Error(`ElevenLabs failed: ${res.status} ${await res.text()}`);
      const file = join(alanHome(), "last-utterance.mp3");
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      play(file);
    },
  };
}

/** macOS plays the file itself, so Alan is heard whichever app is in front. */
export function playFile(file: string): void {
  if (process.platform !== "darwin") return;
  spawn("afplay", [file], { detached: true, stdio: "ignore" }).unref();
}

export function makeVoice(cfg: VoiceConfig): Voice {
  return cfg.provider === "elevenlabs" ? elevenLabs(cfg) : silent;
}
