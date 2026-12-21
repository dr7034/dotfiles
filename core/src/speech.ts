import Anthropic from "@anthropic-ai/sdk";
import { ALAN_PERSONA } from "./persona.js";
import { getSecret } from "./secrets.js";

/** The user said Haiku is fine: fast, so greetings don't hold up opening a terminal. */
export const MODEL = "claude-haiku-5-5";

export type Phraser = (task: string, facts: unknown, fallback: string) => Promise<string>;

/**
 * Credentials: `ant auth login` (read from disk, so it also works under launchd),
 * or a key stored in the Keychain as "anthropic-api-key", or ANTHROPIC_API_KEY.
 */
function defaultClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY ? undefined : getSecret("anthropic-api-key");
  return new Anthropic({ timeout: 8_000, maxRetries: 1, ...(apiKey ? { apiKey } : {}) });
}

/**
 * Turn facts into Alan's words. Any failure (no credentials, network, refusal, timeout)
 * falls back to the plain text, so Alan never goes silent and never makes things up.
 */
export function claudePhraser(client = defaultClient()): Phraser {
  return async (task, facts, fallback) => {
    try {
      const res = await client.messages.create({
        model: MODEL,
        max_tokens: 4000,
        output_config: { effort: "low" },
        system: ALAN_PERSONA,
        messages: [{ role: "user", content: `${task}\n\nFacts (JSON):\n${JSON.stringify(facts, null, 2)}` }],
      });
      if (res.stop_reason === "refusal") return fallback;
      const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join(" ").trim();
      return text || fallback;
    } catch {
      return fallback;
    }
  };
}
