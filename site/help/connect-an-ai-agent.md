---
status: draft
section: developers
updated: 2026-11-30
---
# Connect an AI agent with MCP

Let an AI agent, such as one in VS Code or Claude Desktop, search, read and edit your notes, with only the permissions you allow.

> **TL;DR.** Open **Settings → Agents**, turn on **Agents can connect**, and choose what agents may do. Under **Connect an agent**, copy the snippet for your app (VS Code, Claude Desktop, or any MCP host) into its settings. Every change an agent makes is listed under **Recent agent changes**, with **Undo**.

**Applies to:** the desktop app on Windows. MCP (the Model Context Protocol) is a standard way for AI agents to use apps on your computer.

## Choose what agents can do {#permissions}

Open **Settings → Agents**. Under **What agents can do**:

| Switch | Lets agents |
| --- | --- |
| **Agents can connect** | Connect at all. The others need it on. |
| **Read public notes** | Read notes anyone can read on your site. |
| **Read private and shared notes** | Read the rest. Once an agent reads them, its app decides where they go: connect only agents you trust. |
| **Create and edit notes** | Make and change notes they can read, and move and rename them. |
| **Create public notes** | Make public notes. Otherwise agents make private notes only. |

Agents can never change who can see a note or touch your shares.

## Connect an agent {#connect}

1. Under **Connect an agent**, find your app: **VS Code (mcp.json)**, **Claude Desktop (claude_desktop_config.json)**, or **Any MCP host, or a test in PowerShell**.
2. Choose **Copy**.
3. Paste the snippet into that app's MCP settings file, and restart the app.

**Result:** the agent lists Focus Notes' tools to search, read, create and edit notes. It runs `focus-notes mcp` on this computer; nothing goes through a Focus Notes server.

## Review and undo an agent's changes {#review}

Each change an agent makes is saved as its own version, named after the agent. **Recent agent changes** lists them with the note and the time. Choose **Undo change to** a note to put it back. If you've edited the note since, it says so and leaves it.

## If something goes wrong

- **Couldn't read agent settings** or **Couldn't change agent settings:** try again; the previous settings stay.
- **Agent settings were changed outside Focus Notes, so the safe defaults apply:** turn on the switches you want again.
- **Another program is saving this project:** try the undo again in a moment.

## Related

- [Use the command-line tool](../use-the-command-line/)
- [Edit your notes with other tools](../edit-with-other-tools/)
- [What Focus Notes can and can't see](../what-focus-notes-can-see/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Connect%20an%20AI%20agent)
