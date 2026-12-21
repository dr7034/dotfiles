import { execFileSync } from "node:child_process";

/**
 * Secrets live in the macOS Keychain under service "alan" (R17), never in files.
 * ALAN_SECRET_<NAME> env vars override, for tests and non-mac machines.
 */
const SERVICE = "alan";

function envName(name: string): string {
  return `ALAN_SECRET_${name.toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;
}

export function getSecret(name: string): string | undefined {
  const fromEnv = process.env[envName(name)];
  if (fromEnv) return fromEnv;
  if (process.platform !== "darwin") return undefined;
  try {
    return execFileSync("security", ["find-generic-password", "-s", SERVICE, "-a", name, "-w"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return undefined;
  }
}

export function setSecret(name: string, value: string): void {
  if (process.platform !== "darwin") throw new Error(`Set ${envName(name)} instead: Keychain is macOS-only.`);
  execFileSync("security", ["add-generic-password", "-U", "-s", SERVICE, "-a", name, "-w", value], {
    stdio: "ignore",
  });
}

export function requireSecret(name: string, hint: string): string {
  const v = getSecret(name);
  if (!v) throw new Error(`Missing secret "${name}". ${hint}`);
  return v;
}
