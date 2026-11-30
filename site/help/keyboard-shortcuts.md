---
status: draft
section: reference
updated: 2026-11-30
---
# Keyboard shortcuts

The keys for writing, formatting and finding, how to look any of them up, and how to change them.

> **TL;DR.** Press `Ctrl+Shift+/` for **Keyboard shortcuts**, a list you can search by name or by keys. The essentials: `Ctrl+/` Actions, `Ctrl+N` new note, `Ctrl+F` find, `Ctrl+Shift+F` find in all notes, `Ctrl+Shift+D` focus mode, `Ctrl+Shift+L` light or dark, `Ctrl+,` Settings.

**Applies to:** the desktop app on Windows.

## Look up any shortcut {#look-up}

Press `Ctrl+Shift+/`, or type *keyboard shortcuts* in **Actions**. Search by name (*bold*) or by keys (*ctrl b*). **Layer** narrows the list from **Basic** to **Pro**; **Show keys for** switches between Windows and macOS keys. Every action in **Actions** also shows its shortcut.

## The essentials {#essentials}

| Keys | Does |
| --- | --- |
| `Ctrl+/` | Actions: find anything and run any action |
| `Ctrl+P` | Find a note by title or path |
| `Ctrl+N` / `Ctrl+Shift+N` | New note / New note in… |
| `Ctrl+Alt+O` | Open… |
| `Ctrl+S` | Save and back up now |
| `Ctrl+F` / `Ctrl+H` | Find / replace in this note |
| `Ctrl+Shift+F` | Find in all notes |
| `Ctrl+Shift+D` or `F8` | Focus mode |
| `Ctrl+Shift+L` | Switch light and dark |
| `Ctrl+=` / `Ctrl+-` / `Ctrl+0` | Bigger / smaller / usual text size |
| `Ctrl+.` or `F10` | Show the toolbar, like choosing the trigger at the top of the window |
| `Ctrl+,` | Settings |
| `Ctrl+Shift+E` | Show the current note in Files |
| `F6` | Move to a notification |

## Writing and formatting {#writing}

| Keys | Does |
| --- | --- |
| `Ctrl+B` / `Ctrl+I` / `Ctrl+U` | Bold / italic / underline |
| `Ctrl+Shift+X` / `Ctrl+E` | Strikethrough / inline code |
| `Ctrl+K` | Add a link |
| `Ctrl+Alt+1` to `3`, `Ctrl+Alt+0` | Heading 1 to 3, paragraph |
| `Ctrl+Shift+8` / `7` / `9` | Bulleted / numbered / task list |
| `Ctrl+Enter` | Tick or untick a task |
| `Ctrl+Shift+Up` / `Down` or `Alt+Up` / `Down` | Move the block up / down |
| `Ctrl+D` / `Ctrl+Shift+K` | Duplicate / delete the block |
| `Ctrl+Shift+V` | Paste as plain text |
| `Ctrl+Shift+R` | Rewrite with AI |
| `/` | Insert any block |

## Files {#files}

| Keys | Does |
| --- | --- |
| `F2` | Rename the file |
| `Ctrl+Shift+M` | Move to… |
| `Delete` | Delete |
| `Ctrl+Alt+N` | New folder |
| `Ctrl+Alt+P` | Dock Files |

## Change a shortcut {#custom}

Open **Settings → Keyboard**. **Custom keys** lists the keys you've changed, kept in a file called `keybindings.json`; open it from there to add or change one. Each entry names a command and a key.

## Keys that run more than one command {#conflicts}

If two commands share a key, **Settings → Keyboard** lists them under **Keys that run more than one command**. Change one of them so each key does one thing. An entry Focus Notes can't read says why, for example *no command has that name*, and the defaults apply for it.

## If something goes wrong

- **Couldn't open keybindings.json:** check the file isn't open and locked in another app, then try again.
- **The file isn't valid JSON, so the defaults apply:** fix the file's punctuation; your other keys come back when it reads.

## Related

- [Find anything and run any action with Actions](../use-actions/)
- [Format with Markdown shortcuts, the toolbar and /](../format-your-writing/)
- [Settings explained](../settings-explained/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Keyboard%20shortcuts)
