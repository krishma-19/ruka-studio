# Uplika integration

Ruka Studio uses **Uplika** as its recommended connected-channel service for YouTube publishing and channel operations. Uplika is a hosted third-party MCP service, not a library bundled or self-hosted by this repository.

- MCP endpoint: https://api.uplika.com/mcp
- Authentication: OAuth 2.1 (browser approval; no API key to paste)
- Connect the YouTube channel in the Uplika dashboard: https://uplika.com/dashboard/connections
- Uplika documentation: https://uplika.com/en/docs/youtube
- Setup guide: https://uplika.com/en/integrations

## Connect it

1. Create/sign in to a Uplika account.
2. Open Connections and connect the Google account that owns your YouTube channel.
3. Approve the requested YouTube permissions.
4. Add the Uplika MCP server to the AI client that operates Ruka Studio: `https://api.uplika.com/mcp`, using OAuth.
5. Confirm the connector reports the intended YouTube channel before asking an agent to act.

ChatGPT and Claude availability and custom-connector setup vary by plan and workspace. See the current Uplika integration guide and your client's connector settings.

## How the included skills work

The imported skill bundle is in `skills/youtube-agent-skills.zip`. It contains these 10 skill folders and their helper scripts:

- `yt-audit` — channel/video audit
- `yt-chapters` — chapter boundaries and timestamp validation
- `yt-comment` — comment triage and reply drafts
- `yt-edit` — transcript-based edit decision list
- `yt-package` — title + thumbnail packaging checks
- `yt-plan` — weekly/monthly content planning
- `yt-retention` — audience-retention diagnosis
- `yt-script` — hooks and full script structure
- `yt-seo` — descriptions, tags and search intent
- `yt-shorts` — identify self-contained Shorts from long-form transcripts
- `yt-viral` — competitor/topic research using public data

Extract the archive at the repository root to create `youtube-agent-skills/`. The archive preserves each skill's `SKILL.md` and included Python/JSON helper files. These are agent instructions and local analysis helpers; they do not independently create videos or call YouTube APIs.

## Publishing safety

The skills supplied in the uploaded bundle are approval-first: they draft and analyse, then ask the user to approve. Uplika performs the connected publishing actions when the user explicitly approves. Keep this confirmation gate enabled for uploads, edits, replies and deletes.

## Limits and privacy

Uplika's published free offer currently advertises 20 posts per month; plan limits, channel-specific rules and API quotas can change. YouTube scheduling is supported for eligible uploads; check the live docs for supported fields and limits. This is not unlimited publishing or unlimited AI generation. Review Uplika's privacy policy before connecting a channel: https://uplika.com/en/privacy. Disconnect/revoke access if you no longer want the service to manage the channel.

Ruka Studio does not receive or store your Google password. Do not place Uplika session tokens or OAuth secrets in this repository or browser code.
