#!/usr/bin/env python3
"""locales/locales.json -> locales/locales.js (window.GAME_LOCALES), the copy the game reads when it is
opened from disk (file://, where a browser won't read the JSON: js/i18n.js). Also checks the JSON: valid,
and every language has exactly English's keys, in the same order (the game-translation skill).

    python3 tools/gen_locales.py
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "locales", "locales.json")
OUT = os.path.join(ROOT, "locales", "locales.js")
META = {"defaultLanguage", "languageLabels", "supportedLanguages"}


def main():
    with open(SRC, encoding="utf-8") as f:
        data = json.load(f)
    if "en" not in data:
        print('locales.json has no "en"', file=sys.stderr)
        return 1
    en_keys = list(data["en"].keys())
    bad = 0
    for lang in [k for k in data if k not in META and k != "en"]:
        keys = list(data[lang].keys())
        missing = [k for k in en_keys if k not in data[lang]]
        extra = [k for k in keys if k not in data["en"]]
        if missing or extra or keys != en_keys:
            bad += 1
            why = "" if missing or extra else ', order differs from "en"'
            print(f'locales.json "{lang}": {len(missing)} missing, {len(extra)} extra{why}', file=sys.stderr)
    head = (
        "/* Generated from locales/locales.json by tools/gen_locales.py: do not edit by hand.\n"
        "   The game reads this copy when it is opened from disk (file://). */\n"
    )
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(head + "window.GAME_LOCALES = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    print(f"locales.js: {len(en_keys)} keys" + (f", {bad} language(s) to fix" if bad else ""))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
