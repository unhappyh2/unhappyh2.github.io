"""Append one short note to the site's plain-text feed."""
import argparse
from datetime import date
from pathlib import Path
import re
import sys
from uuid import uuid4


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("text", nargs="?", help="Note text. Omit to read from standard input.")
    args = parser.parse_args()
    if args.text is None and sys.stdin.isatty():
        print("Write your note. Finish with Ctrl-D on a new line.", file=sys.stderr)
    body = (args.text if args.text is not None else sys.stdin.read()).strip()
    if not body:
        parser.error("The note is empty.")
    if re.search(r"^## \d{4}-\d{2}-\d{2} \| [a-z0-9-]+[ \t]*$", body, re.M):
        parser.error("A line in the note matches the reserved entry heading format.")

    day = date.today().isoformat()
    note_id = day + "-" + uuid4().hex[:12]
    path = Path(__file__).resolve().parents[1] / "asides" / "entries.txt"
    with path.open("a", encoding="utf-8") as stream:
        stream.write(f"\n## {day} | {note_id}\n{body}\n")
    print(f"Saved locally: /asides/#{note_id}")


if __name__ == "__main__":
    main()
