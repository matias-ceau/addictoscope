"""The frozen evaluation set is intact, and the check that says so does fail."""

from __future__ import annotations

import importlib.util
import json
import shutil
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location(
    "check_frozen_set", ROOT / "scripts" / "check_frozen_set.py"
)
assert spec and spec.loader
check = importlib.util.module_from_spec(spec)
spec.loader.exec_module(check)


@pytest.fixture
def copy(tmp_path: Path) -> Path:
    return Path(shutil.copytree(check.SET_DIR, tmp_path / "set"))


def test_repository_set_is_intact() -> None:
    assert check.differences(check.SET_DIR) == []


def test_every_file_of_the_set_is_protected(copy: Path) -> None:
    truth = json.loads((copy / "verite.json").read_text(encoding="utf-8"))
    assert len(truth) == 10
    assert sum(doc["scan"] for doc in truth.values()) >= 3
    names = [
        *truth,
        "verite.json",
        *(f"sources/{Path(name).stem}.txt" for name in truth),
    ]
    for name in names:
        path = copy / name
        original = path.read_bytes()
        path.write_bytes(original + b" ")
        assert check.differences(copy) == [f"changed: {name}"]
        path.write_bytes(original)


def test_added_and_removed_files_are_reported(copy: Path) -> None:
    (copy / "verite.json").unlink()
    (copy / "11-new.txt").write_text("new", encoding="utf-8")
    assert check.differences(copy) == ["removed: verite.json", "added: 11-new.txt"]


def test_command_fails_on_a_change(copy: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(check, "SET_DIR", copy)
    assert check.main() == 0
    (copy / "sources" / "07-transmissions-caarud.txt").write_text(
        "other", encoding="utf-8"
    )
    assert check.main() == 1
