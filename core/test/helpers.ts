import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function freshHome(): string {
  const dir = mkdtempSync(join(tmpdir(), "alan-test-"));
  process.env.ALAN_HOME = dir;
  return dir;
}
