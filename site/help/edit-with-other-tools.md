---
status: draft
section: organize
updated: 2026-11-30
---
# Edit your notes with other tools

Your notes are plain Markdown files, so any editor, sync app or coding agent can work with them.

> **TL;DR.** Open a project's folder in any editor. Keep the `id` line at the top of a note if it has one, and use relative links between notes. If a note changes outside Focus Notes while it's open, Focus Notes asks which version to keep. Each project has an `AGENTS.md` that tells coding agents the rules.

**Applies to:** the desktop app on Windows.

## What's in a note's file {#format}

- **Markdown**, the same any other editor reads.
- **Optional front matter** at the top, between `---` lines. Focus Notes writes only `id`; don't change or remove it. Other keys you add stay as they are.
- **The first heading** is the note's title.
- **Links between notes** are relative, like `[see](../ideas.md)`. Rename or move a note in Focus Notes and its links are updated; outside it, update them yourself.

## When a note changes outside Focus Notes {#outside}

Focus Notes notices. If the note is open and you've changed it here too, it shows both side by side, titled *changed outside Focus Notes*: choose **Keep this computer's version**, **Take the version on disk** or **Keep both**. See [Choose between two versions of a note](../resolve-a-conflict/#outside).

## Coding agents {#agents}

Each project has an `AGENTS.md` that tells coding agents how to edit notes correctly: where public and private notes go, front matter, links, and commit style. For agents that should go through Focus Notes and its permissions, use MCP instead: see [Connect an AI agent with MCP](../connect-an-ai-agent/).

## Sync apps {#sync-apps}

A project folder can sit in OneDrive, Google Drive, iCloud Drive or Dropbox. Let the sync app finish before opening the project on another computer, and keep backing up to GitHub as well.

## If something goes wrong

- A note changed here and in another app at the same time: Focus Notes shows both versions. See [Choose between two versions of a note](../resolve-a-conflict/).
- A link between notes stopped working after a rename outside Focus Notes: update the link yourself, or rename the note in Focus Notes so its links follow.
- Anything else: start from the message's words in [Fix a problem](../fix-a-problem/).

## Related

- [Where Focus Notes keeps your files](../where-files-are-kept/)
- [Choose between two versions of a note](../resolve-a-conflict/)
- [Connect an AI agent with MCP](../connect-an-ai-agent/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Other%20tools)
