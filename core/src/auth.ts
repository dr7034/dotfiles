import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { CALENDAR_SCOPE, clientCredentials } from "./sources/calendar.js";
import { setSecret } from "./secrets.js";

/**
 * Google sign-in for a desktop app: a one-off local page catches the redirect,
 * and only the refresh token is kept, in the Keychain as "google-<label>".
 */
export async function authGoogle(label: string): Promise<void> {
  const { clientId, clientSecret } = clientCredentials();
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const state = randomBytes(16).toString("hex");

  const code = await new Promise<{ code: string; redirect: string }>((resolve, reject) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const got = url.searchParams.get("code");
      if (url.searchParams.get("state") !== state || !got) {
        res.end("Sign-in failed. You can close this tab.");
        server.close();
        reject(new Error(url.searchParams.get("error") ?? "state mismatch"));
        return;
      }
      res.end("Alan is connected. You can close this tab.");
      server.close();
      resolve({ code: got, redirect });
    });
    let redirect = "";
    server.listen(0, "127.0.0.1", () => {
      const port = (server.address() as { port: number }).port;
      redirect = `http://127.0.0.1:${port}`;
      const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      auth.search = new URLSearchParams({
        client_id: clientId, redirect_uri: redirect, response_type: "code", scope: CALENDAR_SCOPE,
        access_type: "offline", prompt: "consent", state,
        code_challenge: challenge, code_challenge_method: "S256",
      }).toString();
      console.log(`Opening Google sign-in for "${label}". If nothing opens, visit:\n${auth}`);
      execFile("open", [auth.toString()], () => {});
    });
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret, code: code.code,
      code_verifier: verifier, redirect_uri: code.redirect, grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`);
  const body = (await res.json()) as { refresh_token?: string };
  if (!body.refresh_token) throw new Error("Google returned no refresh token.");
  setSecret(`google-${label}`, body.refresh_token);
  console.log(`Stored. Add { "label": "${label}", "calendars": ["primary"] } to google.accounts in ~/.alan/config.json.`);
}
