---
status: draft
section: developers
updated: 2026-11-30
---
# Use the command-line tool

List, read, search, write and back up your notes from a terminal, with output scripts can read.

> **TL;DR.** In **Settings → Agents**, choose **Install command-line tool**, then open a new terminal and type `focus-notes`. Add `--json` for output a script can read. The tool acts as you, whatever the agent switches say.

**Applies to:** the desktop app on Windows.

## Install it {#install}

1. Open **Settings → Agents** and find **Command-line tool**.
2. Choose **Install command-line tool**.
3. Open a new terminal and type `focus-notes`.

If you installed Focus Notes from the Microsoft Store, the tool comes with it.

## Commands {#commands}

| Command | Does |
| --- | --- |
| `focus-notes ls [folder]` | List notes and folders |
| `focus-notes cat <path>` | Print a note's Markdown |
| `focus-notes search <query> [--limit n]` | Search titles and text |
| `focus-notes new [--folder f] [--title t]` | Make a note from standard input |
| `focus-notes append <path>` | Add standard input at the end of a note |
| `focus-notes edit <path> [--expected-version v]` | Replace a note's body with standard input |
| `focus-notes mv <from> <to>` | Move or rename a note |
| `focus-notes open <path> [--heading anchor]` | Open a note in the app |
| `focus-notes status` / `sync` | Show the save state / back up now |
| `focus-notes mcp` | Start the MCP server (see [Connect an AI agent](../connect-an-ai-agent/)) |

Add `--json` to any command for stable JSON output, and `--project <folder>` to choose a project.

**Exit codes:** `0` done, `1` error, `2` conflict (the note changed since `--expected-version`), `3` not permitted.

## For example {#example}

```
focus-notes search "seed list" --json
echo "- Water the peas" | focus-notes append Garden/garden-log.md
```

## If something goes wrong

- **Couldn't install the command-line tool:** try again from **Settings → Agents**.
- **`focus-notes` isn't found:** open a new terminal after installing, so it can find the tool.

## Related

- [Connect an AI agent with MCP](../connect-an-ai-agent/)
- [Open notes with focus-notes:// links](../focus-notes-links/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Command-line%20tool)
