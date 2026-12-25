"""Fail when a file of the frozen evaluation set is changed, added or removed.

uv run python scripts/check_frozen_set.py

``SHA256SUMS`` was written once, from the commit that froze the set. Changing it
means changing the measure: say so in the pull request.
"""

from __future__ import annotations

import hashlib
import sys
from pathlib import Path

SET_DIR = Path(__file__).resolve().parent.parent / "data" / "anonymized" / "jeu-fige"
MANIFEST = "SHA256SUMS"
# The README explains the set, it is not part of the measure.
NOT_FROZEN = {MANIFEST, "README.md"}


def differences(folder: Path) -> list[str]:
    lines = (folder / MANIFEST).read_text(encoding="utf-8").splitlines()
    expected = {
        name: digest for digest, name in (line.split("  ", 1) for line in lines)
    }
    actual = {
        path.relative_to(folder).as_posix(): hashlib.sha256(
            path.read_bytes()
        ).hexdigest()
        for path in folder.rglob("*")
        if path.is_file()
    }
    for name in NOT_FROZEN:
        actual.pop(name, None)
    return [
        *(f"removed: {name}" for name in sorted(expected.keys() - actual.keys())),
        *(f"added: {name}" for name in sorted(actual.keys() - expected.keys())),
        *(
            f"changed: {name}"
            for name in sorted(expected.keys() & actual.keys())
            if expected[name] != actual[name]
        ),
    ]


def main() -> int:
    found = differences(SET_DIR)
    for line in found:
        print(line, file=sys.stderr)
    if found:
        print(
            "The frozen evaluation set must not change (data/anonymized/jeu-fige/README.md).",
            file=sys.stderr,
        )
        return 1
    print("Frozen evaluation set unchanged.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
