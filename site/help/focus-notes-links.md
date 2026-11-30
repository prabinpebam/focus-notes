---
status: draft
section: developers
updated: 2026-11-30
---
# Open notes with focus-notes:// links

Open a note, start a new one, or search, from another app or a web page, with a link.

> **TL;DR.** A `focus-notes://open?path=…` link opens a note in Focus Notes. `focus-notes://new?folder=…&title=…` opens a new, empty note, and `focus-notes://search?q=…` opens Actions with your search. Links only open things; they never change a note.

**Applies to:** the desktop app on Windows, installed.

## The links {#links}

| Link | Does |
| --- | --- |
| `focus-notes://open?path=<path>` | Opens the note at that path in the project |
| `focus-notes://new?folder=<folder>&title=<title>` | Opens a new, empty note; nothing is saved until you type |
| `focus-notes://search?q=<query>` | Opens Actions with that search |

Write paths and words in links the usual web way: spaces as `%20`.

## Use them {#use}

- Put a link in another app's note, a task, a calendar event or a bookmark.
- From a terminal, `focus-notes open <path>` does the same as an open link. See [Use the command-line tool](../use-the-command-line/).

## If something goes wrong

- **Nothing happens:** Focus Notes needs to be installed so Windows knows the link's app.
- **The note doesn't open:** check its path; the link opens notes by the path they have in Files.

## Related

- [Use the command-line tool](../use-the-command-line/)
- [Find anything and run any action with Actions](../use-actions/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20focus-notes%20links)
