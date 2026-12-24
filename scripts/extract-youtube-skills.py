#!/usr/bin/env python3
"""Extract the bundled YouTube agent skills into ./youtube-agent-skills."""
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "skills" / "youtube-agent-skills.zip"
DESTINATION = ROOT

def main() -> None:
    if not ARCHIVE.is_file():
        raise SystemExit(f"Skill archive not found: {ARCHIVE}")
    with ZipFile(ARCHIVE) as archive:
        for member in archive.infolist():
            target = (DESTINATION / member.filename).resolve()
            if not target.is_relative_to(DESTINATION.resolve()):
                raise SystemExit(f"Unsafe archive path: {member.filename}")
        archive.extractall(DESTINATION)
    print(f"Extracted YouTube agent skills into {DESTINATION / 'youtube-agent-skills'}")

if __name__ == "__main__":
    main()
