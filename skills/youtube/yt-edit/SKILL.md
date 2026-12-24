---
name: yt-edit
description: >-
  Turn a raw recording's transcript into an edit decision list - dead air,
  filler cues and retakes, with timecodes. Use for "edit this", "cut the
  dead space", "tighten this video", "I rambled", or any request to shorten
  footage from a transcript.
---

# yt-edit

Create an edit decision list from a timestamped transcript. It identifies cuts; the creator applies them.

No transcript yet? Ask for one, or produce one first using a speech-to-text tool. Do not guess at timings.

## What it finds

- **DEAD** - gaps longer than the configured floor, trimmed from the middle so both sides keep a breath.
- **FILLER** - cues that are nothing but filler words.
- **REPEAT** - a sentence restarted, compared against the last cue that was actually speech.

## What it will not do

It does not touch media or decide B-roll. A cut percentage applies to speech, not necessarily total runtime. Check the report against the footage before trusting the estimated runtime.

## Approval gate

Produce a proposed edit list. Do not alter, delete or publish source media without approval.
