# Command centre

An agent-led desk for an Apple Silicon Mac. **Alan** lives in the background, watches your
world and speaks first.

- `PLAN.md`: the requirements
- `SOLUTION.md`: the design
- `core/`: Alan's core (built so far: calendar, focus rules, greeting, voice)

## Install

```bash
./install
```

The installer:
- builds the core
- puts `alan` on your PATH
- starts it as a login service (launchd)
- adds the greeting to `~/.zshrc`, backing up the old file to `~/.zshrc.before-alan`

## Connect your accounts

Secrets go in the macOS Keychain, never in this repo. Config lives in `~/.alan/config.json`.

**1. Claude**, which writes Alan's words. Run one of these:

```bash
ant auth login        # or: echo "$KEY" | alan secret set anthropic-api-key
```

If Claude Code warns that its own `/login` is expiring or has ended, run `/login` before you
do this. Otherwise Claude Code can switch to this sign-in without asking, and bill the
conversation to that Console organization.

**2. Google Calendar**, both accounts:
1. In the Google Cloud Console, enable the Calendar API.
2. Create an OAuth client of type **Desktop app**.
3. Store the client and sign in to each account:

```bash
echo "$CLIENT_ID"     | alan secret set google-client-id
echo "$CLIENT_SECRET" | alan secret set google-client-secret
alan auth google personal
alan auth google work
```

If your work account's admin blocks third-party apps, `alan auth google work` will fail.
The personal account still works.

**3. Voice**, a natural Scottish man:
1. Get an ElevenLabs API key.
2. In ElevenLabs' voice library, pick a Scottish male voice.
3. Paste its voice ID into `voice.voiceId` in `~/.alan/config.json`.
4. Store the key and test it:

```bash
echo "$KEY" | alan secret set elevenlabs-api-key
alan say "Aye, I'm here."
```

## Use

| Command | What it does |
|---|---|
| *(open a terminal)* | Alan greets you with what's next, what waited, and what's coming |
| `alan free [minutes]` | Focus off, so everything comes through. Comes back on by itself. |
| `alan focus` | Focus back on |
| `alan status` | Focus state, what's waiting, connected accounts |
| `alan greet --force` | Hear the greeting again now |
| `alan tick` | Run one pass of the core by hand |

**Logs:** `~/.alan/core.log`. **Focus rules:** the `rules` list in `~/.alan/config.json`.
Defaults are in `core/src/rules.ts`.

## Develop

```bash
cd core && npm test
```
