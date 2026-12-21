import { execFile } from "node:child_process";

/** A macOS notification, so a spoken interruption can be read afterwards. */
export function notify(title: string, body: string): void {
  if (process.platform !== "darwin") return;
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  execFile("osascript", ["-e", `display notification "${esc(body)}" with title "${esc(title)}"`], () => {});
}
