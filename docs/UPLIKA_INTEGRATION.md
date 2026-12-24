# Uplika integration

Ruka Studio recommends **Uplika** as the connected-channel service for YouTube publishing and channel operations. Uplika is a hosted third-party MCP service, not a library bundled or self-hosted by this repository.

- MCP endpoint: https://api.uplika.com/mcp
- Authentication: OAuth 2.1 (browser approval; no API key to paste)
- Connect your YouTube channel: https://uplika.com/dashboard/connections
- Uplika documentation: https://uplika.com/en/docs/youtube
- Setup guide: https://uplika.com/en/integrations

## Connect it

1. Create/sign in to a Uplika account.
2. Open Connections and connect the Google account that owns your YouTube channel.
3. Approve the requested YouTube permissions.
4. Add the Uplika MCP server to the AI client that operates Ruka Studio: `https://api.uplika.com/mcp`, using OAuth.
5. Confirm the intended YouTube channel is connected before asking an agent to act.

ChatGPT and Claude availability and custom-connector setup vary by plan and workspace. The Uplika connector is separate from Ruka Studio's own MCP endpoint; connecting one does not automatically connect the other.

## Included YouTube skills

Eleven skill definitions are stored as individual files under `skills/youtube/`:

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

These are agent instructions, not video-generation engines. The included skill definitions have been adapted into Ruka Studio's own approval-first format. Publishing actions should use the connected Uplika MCP tools and require creator approval.

## Publishing safety

The skills draft and analyse first. Uplika performs connected publishing actions only after the creator explicitly approves. Keep this confirmation gate enabled for uploads, edits, replies and deletes.

## Limits and privacy

Uplika's public site currently advertises a free offer of 20 posts per month; channel-specific rules and plan limits can change. YouTube API quotas also apply. This is not unlimited publishing or unlimited AI generation. Review Uplika's privacy policy before connecting a channel: https://uplika.com/en/privacy. Disconnect/revoke access if you no longer want the service to manage the channel.

Ruka Studio does not receive or store your Google password. Do not place Uplika session tokens or OAuth secrets in this repository or browser code.
