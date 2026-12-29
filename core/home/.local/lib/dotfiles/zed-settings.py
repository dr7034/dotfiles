#!/usr/bin/env python3
"""Merge into Zed's settings (~/.config/zed/settings.json) without owning the file.

Zed writes this file itself (theme picker, font size, ...), so it is never a link to the
repo. Two commands:
  defaults FILE                    add keys from FILE that you don't have yet (yours win)
  theme MODE LIGHT DARK [EXT]      set the theme (used by `look`) and auto-install EXT
Zed's file allows comments and trailing commas. If yours has comments, a copy is kept
next to it (settings.json.before-dotfiles) the first time, since rewriting drops them.
"""
import json, os, sys

PATH = os.path.expanduser("~/.config/zed/settings.json")


def strip_jsonc(text):
    out, i, n, in_str = [], 0, len(text), False
    had_comments = False
    while i < n:
        c = text[i]
        if in_str:
            out.append(c)
            if c == "\\" and i + 1 < n:
                out.append(text[i + 1]); i += 2; continue
            if c == '"':
                in_str = False
            i += 1
        elif c == '"':
            in_str = True; out.append(c); i += 1
        elif text.startswith("//", i):
            had_comments = True
            while i < n and text[i] != "\n":
                i += 1
        elif text.startswith("/*", i):
            had_comments = True
            j = text.find("*/", i + 2)
            i = n if j < 0 else j + 2
        else:
            out.append(c); i += 1
    s = "".join(out)
    # trailing commas before } or ]
    res, in_str, i = [], False, 0
    while i < len(s):
        c = s[i]
        if in_str:
            res.append(c)
            if c == "\\" and i + 1 < len(s):
                res.append(s[i + 1]); i += 2; continue
            if c == '"':
                in_str = False
        elif c == '"':
            in_str = True; res.append(c)
        elif c == ",":
            j = i + 1
            while j < len(s) and s[j] in " \t\r\n":
                j += 1
            if j < len(s) and s[j] in "}]":
                i += 1; continue
            res.append(c)
        else:
            res.append(c)
        i += 1
    return "".join(res), had_comments


def load():
    if not os.path.exists(PATH):
        return {}
    raw = open(PATH, encoding="utf-8").read()
    if not raw.strip():
        return {}
    text, had_comments = strip_jsonc(raw)
    try:
        data = json.loads(text)
    except ValueError as e:
        sys.exit(f"! Zed settings not changed: can't read {PATH} ({e})")
    if not isinstance(data, dict):
        sys.exit(f"! Zed settings not changed: {PATH} isn't an object")
    backup = PATH + ".before-dotfiles"
    if had_comments and not os.path.exists(backup):
        with open(backup, "w", encoding="utf-8") as f:
            f.write(raw)
    return data


def save(data):
    os.makedirs(os.path.dirname(PATH), exist_ok=True)
    if os.path.islink(PATH):
        os.unlink(PATH)
    tmp = PATH + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, PATH)


def fill(mine, ours):
    for k, v in ours.items():
        if k not in mine:
            mine[k] = v
        elif isinstance(mine[k], dict) and isinstance(v, dict):
            fill(mine[k], v)


def main(argv):
    if len(argv) >= 2 and argv[0] == "defaults":
        data = load(); before = json.dumps(data, sort_keys=True)
        fill(data, json.load(open(argv[1], encoding="utf-8")))
        if json.dumps(data, sort_keys=True) != before or not os.path.exists(PATH):
            save(data)
        return 0
    if len(argv) >= 4 and argv[0] == "theme":
        mode, light, dark = argv[1:4]
        if mode not in ("system", "light", "dark"):
            sys.exit("mode must be system, light or dark")
        data = load()
        data["theme"] = {"mode": mode, "light": light, "dark": dark}
        if len(argv) > 4 and argv[4]:
            ext = data.get("auto_install_extensions")
            if not isinstance(ext, dict):
                ext = {}
            ext[argv[4]] = True
            data["auto_install_extensions"] = ext
        save(data)
        return 0
    print(__doc__.strip(), file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
