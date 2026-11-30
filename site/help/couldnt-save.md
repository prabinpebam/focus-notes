---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# A note couldn't be saved

What to do when Focus Notes says it couldn't save your latest changes. What you typed stays on screen.

> **TL;DR.** Don't close the note. Your text is still on screen and Focus Notes keeps trying. The usual cause is the note's folder: it was moved, it's read-only, or the drive is full or disconnected. Fix the folder, and the next save goes through.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Couldn't save your latest changes. Your text is still here.* · *Couldn't save* | [The note's file couldn't be written](#cant-write) |
| *Couldn't save this local note. Choose another folder or try again.* | [A local note couldn't be saved](#local-note) |
| *Couldn't change where this note lives. Try again.* | [The note couldn't move](#held) |
| *Couldn't save … as a new note: … The draft is still here.* · *Couldn't copy the text of …* · *Couldn't discard …* | [Recovered words](#recovered) |
| *Sync didn't finish* · *This folder is as it was, and the hidden copy was removed.* | [Sync didn't finish](#sync-didnt-finish) |

![The Reading list note with the notification Couldn't save your latest changes. Your text is still here., and Retry.](media/help-problem-save-failed-light.png "Your words stay on screen while it can't save.")

## The note's file couldn't be written {#cant-write}

1. Keep the note open. Don't close Focus Notes.
2. Check the drive: is it full, unplugged, or a network or cloud folder that went offline?
3. Check that the folder still exists and isn't read-only (in File Explorer, right-click the folder, **Properties**).
4. Type a character: Focus Notes tries again on every change.

If you can't fix the folder, select all the text (`Ctrl+A`), copy it, and paste it into a new note in another project.

## A local note couldn't be saved {#local-note}

Local notes live in a folder on this computer. Choose another folder for it when asked, or free space on the drive, then try again.

## The note couldn't move {#held}

Making a note public or private moves its file. If that fails, the note stays where it was. Try again; if it keeps failing, see [A note or folder couldn't be moved, renamed or opened](../file-action-failed/).

## Recovered words {#recovered}

After a crash, Focus Notes offers the words it kept. If saving them as a note fails, the draft stays in **Recovered**. Copy its text by hand, or try again after fixing the folder.

## Sync didn't finish {#sync-didnt-finish}

A download or sync of this folder stopped part way. The folder is left as it was, so nothing of yours changed. Try again when you're online.

## Still stuck?

[Report a problem](../report-a-problem/). The report never includes your notes or their names.

## Related

- [How saving and backing up work](../how-saving-works/)
- [Couldn't back up to GitHub](../couldnt-back-up/)
- [A note or folder couldn't be moved, renamed or opened](../file-action-failed/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Couldn't%20save)
