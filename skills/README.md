# YouTube agent skills

The full skill pack supplied by the project owner is stored in `youtube-agent-skills.zip`. Extract it from the repository root:

```bash
python scripts/extract-youtube-skills.py
```

This creates `youtube-agent-skills/yt-*/` folders containing the original `SKILL.md` instructions and helper scripts.

Included skills:
- `yt-audit` — channel/video audit
- `yt-chapters` — chapter boundaries and timestamp validation
- `yt-comment` — comment triage and reply drafts
- `yt-edit` — transcript-based edit decision list
- `yt-package` — title and thumbnail packaging checks
- `yt-plan` — content calendar planning
- `yt-retention` — audience-retention diagnosis
- `yt-script` — hook scoring and script structure
- `yt-seo` — descriptions, tags and search intent
- `yt-shorts` — find self-contained Shorts from long-form transcripts
- `yt-viral` — public competitor/topic research

These skills are agent instructions and local analysis helpers. They do not independently generate videos or bypass platform permissions. See [Uplika integration](../docs/UPLIKA_INTEGRATION.md) for connected YouTube publishing.
