---
name: yt-chapters
description: >-
  Write YouTube chapters from a transcript, validated against YouTube's own
  rules so they actually render. Use for "add chapters", "timestamps",
  "break this video into sections".
---

# yt-chapters

Write chapters from a transcript. A chapter list that breaks any of these silently does not become chapters at all:

- The first entry must be **00:00**.
- There must be **at least three**.
- Each must be **at least 10 seconds** long.

Check all three and tell the user when a list is invalid rather than letting them paste it.

## Retitle every line

Find the boundaries from pauses and topic shifts. The topic words are a draft. Rewrite each title as the promise of that section, in the creator's voice, three to five words.

Chapters are also a retention diagnostic: if a section cannot be named in five words, it may be two sections or filler.

## Approval gate

This skill writes chapter drafts only. Ask the creator to approve the final timestamps and titles before updating a description.
